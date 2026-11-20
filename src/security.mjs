export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const fail = (status, message) => {
  throw new HttpError(status, message);
};
export const now = () => Math.floor(Date.now() / 1000);
const enc = new TextEncoder();
export const hash = async (value) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(value))),
  )
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
export const token = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
export function secureEqual(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
function decode64(v) {
  if (typeof v !== "string" || !/^[A-Za-z0-9_-]+$/.test(v))
    fail(401, "Invalid identity token.");
  return Uint8Array.from(atob(v.replace(/-/g, "+").replace(/_/g, "/")), (c) =>
    c.charCodeAt(0),
  );
}
export async function verifyAccessJWT(jwt, env, fetcher = fetch) {
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD)
    fail(503, "School identity is not configured.");
  const domain = env.ACCESS_TEAM_DOMAIN;
  if (!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(domain))
    fail(503, "Invalid identity configuration.");
  if (typeof jwt !== "string" || jwt.length > 16000)
    fail(401, "Sign in with your school account.");
  const parts = jwt.split(".");
  if (parts.length !== 3) fail(401, "Invalid identity token.");
  let h, p;
  try {
    h = JSON.parse(new TextDecoder().decode(decode64(parts[0])));
    p = JSON.parse(new TextDecoder().decode(decode64(parts[1])));
  } catch {
    fail(401, "Invalid identity token.");
  }
  if (h.alg !== "RS256" || !h.kid) fail(401, "Unsupported identity signature.");
  const aud = Array.isArray(p.aud) ? p.aud : [p.aud];
  if (
    p.iss !== `https://${domain}` ||
    !aud.includes(env.ACCESS_AUD) ||
    !Number.isFinite(p.exp) ||
    p.exp <= now() ||
    !Number.isFinite(p.iat) ||
    p.iat > now() + 30 ||
    (p.nbf && p.nbf > now() + 30) ||
    p.type !== "app" ||
    !p.sub ||
    !p.email
  )
    fail(401, "Expired or invalid school identity.");
  const r = await fetcher(`https://${domain}/cdn-cgi/access/certs`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) fail(503, "Identity verification is unavailable.");
  const jwks = await r.json();
  const jwk = jwks.keys?.find((k) => k.kid === h.kid && k.kty === "RSA");
  if (!jwk) fail(401, "Unknown identity key.");
  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  if (
    !(await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      decode64(parts[2]),
      enc.encode(parts[0] + "." + parts[1]),
    ))
  )
    fail(401, "Invalid school identity signature.");
  return p;
}
export function sameOrigin(req) {
  const u = new URL(req.url);
  if (req.headers.get("Origin") !== u.origin)
    fail(403, "A same-origin request is required.");
  const site = req.headers.get("Sec-Fetch-Site");
  if (site && site !== "same-origin" && site !== "none")
    fail(403, "Cross-site request blocked.");
}
export async function limitedText(req, max = 100000) {
  if (Number(req.headers.get("Content-Length")) > max)
    fail(413, "Request is too large.");
  if (!req.body) return "";
  const reader = req.body.getReader();
  let size = 0;
  const chunks = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      fail(413, "Request is too large.");
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let off = 0;
  for (const x of chunks) {
    all.set(x, off);
    off += x.length;
  }
  return new TextDecoder().decode(all);
}
export async function bodyJson(req) {
  if (!req.headers.get("Content-Type")?.startsWith("application/json"))
    fail(415, "Use application/json.");
  try {
    const body = JSON.parse(await limitedText(req));
    if (!body || typeof body !== "object" || Array.isArray(body))
      fail(400, "Use a JSON object.");
    return body;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    fail(400, "Invalid JSON.");
  }
}
export function textField(x, name, max = 2000, required = false) {
  if (
    typeof x !== "string" ||
    x.length > max ||
    x.includes("\0") ||
    (required && !x.trim())
  )
    fail(400, `Invalid ${name}.`);
  return x.trim();
}
export function validDate(d, required = false) {
  if (!d && !required) return "";
  if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d))
    fail(400, "Invalid date.");
  const date = new Date(d + "T12:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== d)
    fail(400, "Invalid date.");
  return d;
}
export function scopeFor(member, alias = "s") {
  if (member.role === "district_admin") return { sql: `${alias}.tenant_id=?`, args: [member.tenant_id] };
  const base = { sql: `${alias}.tenant_id=? AND ${alias}.school_id=?`, args: [member.tenant_id, member.school_id] };
  if (member.role === "staff") {
    base.sql += ` AND (json_extract(${alias}.payload,'$.owner')=? OR EXISTS(SELECT 1 FROM json_each(${alias}.payload,'$.supports') assigned_support WHERE json_extract(assigned_support.value,'$.owner')=?))`;
    base.args.push(member.owner_name, member.owner_name);
  } else if (member.role !== "school_admin") fail(403, "Unknown account role.");
  return base;
}
