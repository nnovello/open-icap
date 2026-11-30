import { HttpError, fail, now } from './security.mjs';

// These are pacing limits, not a lifetime cap on district invitations.
const invitationPolicies = {
  account: { setting: 'INVITATION_ACCOUNT_LIMIT', limit: 30, seconds: 600 },
  ip: { setting: 'INVITATION_IP_LIMIT', limit: 100, seconds: 600 },
  district: { setting: 'INVITATION_DISTRICT_LIMIT', limit: 300, seconds: 3600 },
  recipient: { setting: 'INVITATION_RECIPIENT_LIMIT', limit: 3, seconds: 3600 },
};
async function invitationCounters(env, scopes) {
  const secret = env.INVITATION_RATE_LIMIT_SECRET || env.RESEND_API_KEY;
  if (!secret) fail(503, 'Invitation protection needs configuration before email can be sent.');
  const encoder = new TextEncoder();
  const signingKey = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return Promise.all(scopes.map(async ([kind, value]) => {
    const policy = invitationPolicies[kind], configured = env[policy.setting];
    const limit = configured === undefined ? policy.limit : Number(configured);
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 10000) fail(503, 'Invitation protection limits need configuration.');
    const signature = await crypto.subtle.sign('HMAC', signingKey, encoder.encode(JSON.stringify(['icap-invitations', kind, value])));
    const digest = Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join('');
    return { key: `invitation:${kind}:${digest}`, limit, seconds: policy.seconds };
  }));
}
async function consumeInvitationCounters(db, counters) {
  const timestamp = now();
  let result;
  try {
    result = await db.batch([
      db.prepare("DELETE FROM rate_limits WHERE key LIKE 'invitation:%' AND expires_at<=?").bind(timestamp),
      ...counters.map(({ key, limit, seconds }) => db.prepare(`INSERT INTO rate_limits(key,attempts,expires_at) VALUES(?,1,?)
        ON CONFLICT(key) DO UPDATE SET attempts=attempts+1 WHERE attempts<?`).bind(key, timestamp + seconds, limit)),
    ]);
  } catch { fail(503, 'Invitation protection is temporarily unavailable. Please try again later.'); }
  const denied = counters.filter((counter, index) => !result[index + 1].meta.changes);
  if (denied.length) {
    const expirations = await Promise.all(denied.map(({ key }) => db.prepare('SELECT expires_at FROM rate_limits WHERE key=?').bind(key).first()));
    const retryAfter = Math.max(1, ...expirations.map((row) => (row?.expires_at || timestamp + 60) - timestamp));
    const error = new HttpError(429, `Too many invitation requests. Please wait ${Math.ceil(retryAfter / 60)} minute(s) before trying again. No invitation was sent for this request.`);
    error.retryAfter = retryAfter;
    throw error;
  }
}
function invitationSenderIP(req) {
  // Trust only Cloudflare's ingress header, never X-Forwarded-For or request JSON.
  // Non-Cloudflare adapters must strip caller-supplied CF headers at their edge.
  // Missing or malformed addresses share a bucket rather than bypassing limits.
  const ip = req.headers.get('CF-Connecting-IP')?.trim();
  if (!ip || ip.length > 45) return 'unknown';
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(ip) && ip.split('.').every((part) => Number(part) <= 255)) return ip.split('.').map(Number).join('.');
  if (ip.includes(':') && /^[a-f0-9:]+$/i.test(ip)) {
    try { return new URL(`http://[${ip}]/`).hostname; } catch { /* shared unknown bucket */ }
  }
  return 'unknown';
}
export async function invitationRequestLimit(req, db, member, env) {
  // Account and IP attempts count even when the body or recipient is invalid.
  await consumeInvitationCounters(db, await invitationCounters(env, [
    ['account', [member.tenant_id, member.id]], ['ip', invitationSenderIP(req)],
  ]));
}
export async function invitationDeliveryLimit(db, member, env, email) {
  // The recipient bucket is shared across districts to resist inbox flooding.
  // Failed deliveries consume allowance too; a timeout may still have sent mail.
  await consumeInvitationCounters(db, await invitationCounters(env, [
    ['district', member.tenant_id], ['recipient', email.toLowerCase()],
  ]));
}
export async function pruneInvitationRateLimits(env) {
  if (!env.DB) return;
  const db = env.DB.withSession ? env.DB.withSession('first-primary') : env.DB;
  await db.prepare("DELETE FROM rate_limits WHERE key LIKE 'invitation:%' AND expires_at<=?").bind(now()).run();
}
