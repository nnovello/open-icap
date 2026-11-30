import { fail, now, secureEqual } from './security.mjs';
const demoIdentityEncoder = new TextEncoder();
const demoGroupLifetime = 7 * 86400;
const demoGroupCookieName = '__Host-icap-demo-group';
async function demoIdentityHMAC(secret, text) {
  if (!secret) fail(503, 'Try It sharing needs server configuration.');
  const key = await crypto.subtle.importKey('raw', demoIdentityEncoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, demoIdentityEncoder.encode(text))), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
const demoGroupSigningSecret = (env) => env.INVITATION_RATE_LIMIT_SECRET || env.DEMO_AI_RATE_LIMIT_SECRET || env.FULL_AI_API_KEY || env.RESEND_API_KEY;
export async function demoNetworkKey(req, env) {
  // Preserve the existing per-network budget, including use before inviting.
  const secret = env.DEMO_AI_RATE_LIMIT_SECRET || env.FULL_AI_API_KEY || env.INVITATION_RATE_LIMIT_SECRET || env.RESEND_API_KEY;
  return demoIdentityHMAC(secret, req.headers.get('CF-Connecting-IP') || 'unknown');
}
async function verifyDemoGroupToken(value, env) {
  if (typeof value !== 'string' || value.length > 600 || !/^[A-Za-z0-9_-]+\.[a-f0-9]{64}$/.test(value)) return null;
  const [encoded, signature] = value.split('.');
  if (!secureEqual(signature, await demoIdentityHMAC(demoGroupSigningSecret(env), encoded))) return null;
  try {
    const data = JSON.parse(atob(encoded.replace(/-/g, '+').replace(/_/g, '/')));
    if (Object.keys(data).sort().join(',') !== 'expires,group,purpose' || data.purpose !== 'try-it-group-v1' ||
        !/^[a-f0-9]{64}$/.test(data.group) || !Number.isSafeInteger(data.expires) || data.expires <= now() || data.expires > now() + demoGroupLifetime + 60) return null;
    return data;
  } catch { return null; }
}
export async function demoGroupIdentity(req, env) {
  const network = await demoNetworkKey(req, env);
  const cookie = req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-icap-demo-group=([^;]+)/)?.[1];
  const joined = cookie ? await verifyDemoGroupToken(cookie, env) : null;
  return { network, group: joined?.group || network, shared: Boolean(joined) };
}
export async function createDemoGroupInvitation(req, env) {
  const { group } = await demoGroupIdentity(req, env), expires = now() + demoGroupLifetime;
  const encoded = btoa(JSON.stringify({ purpose: 'try-it-group-v1', group, expires })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return { token: encoded + '.' + await demoIdentityHMAC(demoGroupSigningSecret(env), encoded), group, expires };
}
export async function acceptDemoGroupInvitation(value, env) {
  const group = await verifyDemoGroupToken(value, env);
  if (!group) fail(403, 'This Try It invitation is invalid or expired. Ask for a new invitation.');
  return { cookie: demoGroupCookie(value, group.expires), expires: group.expires };
}
export function demoGroupCookie(value, expires) {
  return `${demoGroupCookieName}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${Math.max(0, expires - now())}`;
}
