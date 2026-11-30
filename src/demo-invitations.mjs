import { fail, token, textField } from './security.mjs';
import { createDemoGroupInvitation, demoGroupCookie } from './demo-identity.mjs';
import { invitationRequestLimit, invitationDeliveryLimit } from './invitation-security.mjs';

export function demoInvitationsConfigured(env) {
  try {
    const origin = new URL(env.APP_ORIGIN);
    return env.DEMO_INVITES_ENABLED === 'true' && Boolean(env.INVITATION_RATE_LIMIT_SECRET &&
      origin.protocol === 'https:' && origin.origin === env.APP_ORIGIN && env.DB);
  } catch { return false; }
}
export async function createDemoInvitation(req, env, data) {
  if (!demoInvitationsConfigured(env)) fail(503, 'Try It invitations are not available on this installation.');
  if (!data || typeof data !== 'object' || Array.isArray(data) || Object.keys(data).some((key) => !['email', 'ownerName'].includes(key))) fail(400, 'Enter the recipient name and email only.');
  const email = textField(data.email, 'recipient email', 254, true).toLowerCase();
  const ownerName = textField(data.ownerName, 'recipient name', 150, true);
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email)) fail(400, 'Enter a valid recipient email.');
  const db = env.DB.withSession ? env.DB.withSession('first-primary') : env.DB;
  const invite = await createDemoGroupInvitation(req, env);
  // Public invitations never use production membership or student tables.
  // The server chooses the group, and preparing a link does not add AI capacity.
  const sender = { id: invite.group, tenant_id: 'public-demo' };
  await invitationRequestLimit(req, db, sender, env);
  await invitationDeliveryLimit(db, sender, env, email);
  return { invitation: { id: token(), ownerName, email, role: 'demo', state: 'ready', expiresAt: invite.expires,
    url: `${env.APP_ORIGIN}/demo-join#${invite.token}` }, cookie: demoGroupCookie(invite.token, invite.expires) };
}
