import { fail, token, hash, now, textField } from './security.mjs';
import { invitationDeliveryLimit } from './invitation-security.mjs';
const staffQ = (db, sql, ...args) => db.prepare(sql).bind(...args);
const staffRows = async (stmt) => (await stmt.all()).results || [];
export const isAdmin = (m) => ['district_admin', 'school_admin'].includes(m.role);
const staffAdmin = (m) => { if (!isAdmin(m)) fail(403, 'Administrator access is required to manage staff.'); };
const staffSchoolScope = (m, alias) => ({ sql: `${alias}.tenant_id=?${m.role === 'district_admin' ? '' : ` AND ${alias}.school_id=?`}`, args: m.role === 'district_admin' ? [m.tenant_id] : [m.tenant_id, m.school_id] });
const accessRole = (role) => {
  if (!['staff', 'school_admin'].includes(role)) fail(400, 'Choose School Admin or Educator access.');
  return role;
};
const manageRole = (m, role) => {
  if (role === 'school_admin' && m.role !== 'district_admin') fail(403, 'Only District Admins can manage School Admin rights.');
};
const staffEvent = (db, m, action, school) => staffQ(db, 'INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action) VALUES(?,?,?,?,?,?)', token(), m.tenant_id, school, m.id, m.name, action);
export function staffEmailConfigured(env) {
  try {
    const origin = new URL(env.APP_ORIGIN);
    return Boolean(env.RESEND_API_KEY && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(env.REMINDER_FROM || '') && origin.protocol === 'https:' && origin.origin === env.APP_ORIGIN && /^[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.ACCESS_TEAM_DOMAIN || '') && env.ACCESS_AUD);
  } catch { return false; }
}
export async function staffSummary(db, m, env) {
  if (!isAdmin(m)) return { canManage: false };
  const scope = staffSchoolScope(m, 'm'), invitations = staffSchoolScope(m, 'i');
  return { canManage: true, canInviteAdmins: true, canManageAdmins: m.role === 'district_admin', configured: staffEmailConfigured(env),
    schools: await staffRows(staffQ(db, `SELECT m.id,m.name FROM schools m WHERE ${scope.sql.replaceAll('m.school_id', 'm.id')} ORDER BY m.name`, ...scope.args)),
    members: await staffRows(staffQ(db, `SELECT m.id,m.name,m.school_id AS schoolId,m.active,COALESCE(a.owner_name,m.name) AS ownerName,a.email,COALESCE(a.can_edit,1) AS canEdit,COALESCE(a.can_reassign,1) AS canReassign,m.access_version AS version,COALESCE(a.role,'school_admin') AS role FROM memberships m LEFT JOIN staff_access a ON a.membership_id=m.id AND a.tenant_id=m.tenant_id AND a.school_id=m.school_id WHERE ${scope.sql} AND m.role='school_admin' ORDER BY m.name`, ...scope.args)),
    invitations: await staffRows(staffQ(db, `SELECT i.id,i.role,CASE WHEN i.role='staff' OR ?='district_admin' OR i.created_by=? THEN 1 ELSE 0 END AS canRevoke,i.owner_name AS ownerName,i.email,i.school_id AS schoolId,i.can_edit AS canEdit,i.can_reassign AS canReassign,CASE WHEN i.state='pending' AND i.expires_at<=? THEN 'expired' ELSE i.state END AS state,i.expires_at AS expiresAt FROM staff_invitations i WHERE ${invitations.sql} ORDER BY i.created_at DESC,i.id DESC`, m.role, m.id, now(), ...invitations.args)) };
}
export async function inviteStaff(db, m, env, d, fetcher = fetch) {
  staffAdmin(m);
  const role = accessRole(d.role ?? 'staff');
  if (!staffEmailConfigured(env)) fail(503, 'Configure school sign-in and invitation email delivery before sending access.');
  const owner = textField(d.ownerName, 'assigned staff owner name', 150, true);
  const email = textField(d.email, 'staff email', 254, true).toLowerCase();
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email)) fail(400, 'Enter a valid staff email.');
  if (typeof d.canEdit !== 'boolean' || typeof d.canReassign !== 'boolean') fail(400, 'Choose staff permissions.');
  const school = await staffQ(db, 'SELECT id FROM schools WHERE tenant_id=? AND id=?', m.tenant_id, textField(d.schoolId, 'school', 80, true)).first();
  if (!school || (m.role !== 'district_admin' && school.id !== m.school_id)) fail(403, 'This school is outside your authorized scope.');
  if (await staffQ(db, 'SELECT membership_id FROM staff_access WHERE tenant_id=? AND ((school_id=? AND owner_name=?) OR email=?)', m.tenant_id, school.id, owner, email).first()) fail(409, 'This staff owner or email already has an account. Update their access below.');
  if (await staffQ(db, "SELECT id FROM staff_invitations WHERE tenant_id=? AND state='pending' AND expires_at>? AND ((school_id=? AND owner_name=?) OR email=?)", m.tenant_id, now(), school.id, owner, email).first()) fail(409, 'An invitation already exists for this staff owner or email. Revoke it before sending another.');
  await invitationDeliveryLimit(db, m, env, email);
  const id = token(), secret = token();
  try {
    await db.batch([
      staffQ(db, "UPDATE staff_invitations SET state='expired' WHERE tenant_id=? AND state='pending' AND expires_at<=?", m.tenant_id, now()),
      staffQ(db, 'INSERT INTO staff_invitations(id,tenant_id,school_id,owner_name,email,token_hash,can_edit,can_reassign,expires_at,created_by,role) VALUES(?,?,?,?,?,?,?,?,?,?,?)', id, m.tenant_id, school.id, owner, email, await hash(secret), Number(d.canEdit), Number(d.canReassign), now() + 7 * 86400, m.id, role),
      staffEvent(db, m, `Staff invited: ${owner}; role=${role}; edit assigned records=${d.canEdit}; change assigned owners=${d.canReassign}`, school.id),
    ]);
  } catch (err) {
    if (/UNIQUE constraint/.test(err.message)) fail(409, 'An invitation already exists for this staff owner or email. Revoke it before sending another.');
    throw err;
  }
  try {
    const sent = await fetcher('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `staff-invite-${id}` }, signal: AbortSignal.timeout(10000), body: JSON.stringify({ from: env.REMINDER_FROM, to: [email], subject: 'Your Open ICAP invitation', text: `You have been invited to Open ICAP as ${role === 'school_admin' ? 'a School Admin' : 'an Educator'}. Open ${env.APP_ORIGIN}/join#${secret} and continue with the school account for ${email} to create your account. This single-use invitation expires in 7 days. Contact your school administrator if you did not expect it.` }) });
    if (!sent.ok) throw Error('Delivery failed');
  } catch {
    await db.batch([staffQ(db, "UPDATE staff_invitations SET state='failed' WHERE id=? AND state='pending'", id), staffEvent(db, m, `Staff invitation delivery failed: ${owner}; access not granted`, school.id)]);
    fail(502, 'Invitation delivery failed. No account was created. Send a new invitation to retry.');
  }
  await staffEvent(db, m, `Staff invitation email sent: ${owner}`, school.id).run();
  return { ok: true };
}
export async function changeStaff(db, m, id, d) {
  staffAdmin(m);
  const scope = staffSchoolScope(m, 'm');
  const old = await staffQ(db, `SELECT m.*,a.membership_id AS grant_id,a.owner_name,a.email,a.can_edit,a.can_reassign,COALESCE(a.role,'school_admin') AS access_role FROM memberships m LEFT JOIN staff_access a ON a.membership_id=m.id AND a.tenant_id=m.tenant_id AND a.school_id=m.school_id WHERE m.id=? AND ${scope.sql} AND m.role='school_admin'`, id, ...scope.args).first();
  if (!old) fail(404, 'Account not found in your authorized scope.');
  const role = accessRole(d.role ?? old.access_role);
  manageRole(m, old.access_role);
  manageRole(m, role);
  if (typeof d.active !== 'boolean' || typeof d.canEdit !== 'boolean' || typeof d.canReassign !== 'boolean' || !Number.isInteger(d.version)) fail(400, 'Invalid staff access settings.');
  if (old.access_version !== d.version) fail(409, 'Staff access changed. Refresh before saving.');
  const statements = [staffQ(db, 'UPDATE memberships SET active=?,access_version=access_version+1 WHERE id=? AND access_version=?', Number(d.active), id, d.version)];
  if (old.grant_id) {
    statements.push(staffQ(db, 'UPDATE staff_access SET role=?,can_edit=?,can_reassign=?,version=? WHERE membership_id=? AND changes()=1', role, Number(d.canEdit), Number(d.canReassign), d.version + 1, id));
  } else if (role === 'staff') {
    const owner = textField(d.ownerName, 'assigned staff owner name', 150, true);
    const email = textField(d.email, 'school email', 254, true).toLowerCase();
    if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email)) fail(400, 'Enter a valid school email.');
    statements.push(staffQ(db, 'INSERT INTO staff_access(membership_id,tenant_id,school_id,owner_name,email,can_edit,can_reassign,version,role) SELECT ?,?,?,?,?,?,?,?,? WHERE changes()=1', id, old.tenant_id, old.school_id, owner, email, Number(d.canEdit), Number(d.canReassign), d.version + 1, role));
  }
  statements.push(staffQ(db, 'INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action) SELECT ?,?,?,?,?,? WHERE changes()=1', token(), m.tenant_id, old.school_id, m.id, m.name, `Staff access changed: ${old.name}; role ${old.access_role} → ${role}; active ${Boolean(old.active)} → ${d.active}; edit assigned records ${Boolean(old.can_edit)} → ${d.canEdit}; change assigned owners ${Boolean(old.can_reassign)} → ${d.canReassign}`));
  let result;
  try { result = await db.batch(statements); }
  catch (err) {
    if (/UNIQUE constraint/.test(err.message)) fail(409, 'This staff owner or email already has an account.');
    throw err;
  }
  if (!result[0].meta.changes) fail(409, 'Staff access changed. Refresh before saving.');
  return { ok: true };
}
export async function revokeStaffInvite(db, m, id) {
  staffAdmin(m);
  const scope = staffSchoolScope(m, 'i');
  const invitation = await staffQ(db, `SELECT i.* FROM staff_invitations i WHERE i.id=? AND ${scope.sql}`, id, ...scope.args).first();
  if (!invitation) fail(404, 'Invitation not found in your authorized scope.');
  if (invitation.role === 'school_admin' && m.role !== 'district_admin' && invitation.created_by !== m.id) fail(403, 'Only the inviting administrator or a District Admin can revoke this School Admin invitation.');
  const result = await db.batch([
    staffQ(db, "UPDATE staff_invitations SET state='revoked' WHERE id=? AND state='pending'", id),
    staffQ(db, 'INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action) SELECT ?,?,?,?,?,? WHERE changes()=1', token(), m.tenant_id, invitation.school_id, m.id, m.name, `Staff invitation revoked: ${invitation.owner_name}`),
  ]);
  if (!result[0].meta.changes) fail(409, 'This invitation is no longer pending.');
  return { ok: true };
}
export async function acceptStaffInvite(db, claims, secret) {
  if (typeof secret !== 'string' || !/^[a-f0-9]{64}$/.test(secret)) fail(400, 'Invalid invitation.');
  const invitation = await staffQ(db, "SELECT * FROM staff_invitations WHERE token_hash=? AND state='pending' AND expires_at>?", await hash(secret), now()).first();
  if (!invitation || invitation.email !== claims.email.toLowerCase()) fail(403, 'Use the invited school account and a current invitation.');
  const subject = claims.iss + '|' + claims.sub;
  if (await staffQ(db, 'SELECT id FROM memberships WHERE subject=?', subject).first()) fail(409, 'This school account already has a membership. Contact your administrator.');
  const id = token();
  const result = await db.batch([
    staffQ(db, "INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) SELECT ?,tenant_id,?,owner_name,'school_admin',school_id FROM staff_invitations WHERE id=? AND state='pending' AND expires_at>?", id, subject, invitation.id, now()),
    staffQ(db, 'INSERT INTO staff_access(membership_id,tenant_id,school_id,owner_name,email,can_edit,can_reassign,role) SELECT ?,i.tenant_id,i.school_id,i.owner_name,i.email,i.can_edit,i.can_reassign,i.role FROM staff_invitations i JOIN memberships m ON m.id=? WHERE i.id=?', id, id, invitation.id),
    staffQ(db, "UPDATE staff_invitations SET state='accepted',membership_id=? WHERE id=? AND EXISTS(SELECT 1 FROM staff_access WHERE membership_id=?)", id, invitation.id, id),
    staffQ(db, 'INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action) SELECT ?,tenant_id,school_id,?,owner_name,? FROM staff_invitations WHERE id=? AND membership_id=?', token(), id, `Staff invitation accepted; account created; role=${invitation.role}; edit assigned records=${Boolean(invitation.can_edit)}; change assigned owners=${Boolean(invitation.can_reassign)}`, invitation.id, id),
  ]);
  if (!result[0].meta.changes) fail(409, 'This invitation is no longer available.');
  return { ok: true };
}
export function requirePortfolioEdit(m, student) {
  if (m.role === 'staff' && (!m.can_edit || student.owner !== m.owner_name)) fail(403, 'You can edit only portfolios assigned to you with editing enabled.');
}
const staffCanonical = (value) => JSON.stringify(value, function(key, item) {
  return item && typeof item === 'object' && !Array.isArray(item) ? Object.fromEntries(Object.keys(item).sort().map((k) => [k, item[k]])) : item;
});
export function checkStaffUpdate(m, old, updated) {
  if (m.role !== 'staff') return;
  if (!m.can_edit) fail(403, 'Editing assigned records is disabled for this account.');
  if (old.owner !== m.owner_name) {
    const strip = (s) => Object.fromEntries(Object.entries(s).filter(([key]) => !['supports', 'version'].includes(key)));
    if (staffCanonical(strip(old)) !== staffCanonical(strip(updated)) || old.supports.length !== updated.supports.length) fail(403, 'You can edit only support items assigned to you.');
    for (const [index, p] of old.supports.entries()) {
      const next = updated.supports[index];
      if (next.id !== p.id || (p.owner !== m.owner_name && staffCanonical(p) !== staffCanonical(next))) fail(403, 'This support item is not assigned to you.');
    }
  }
  const ownerChanged = old.owner !== updated.owner || old.supports.some((p) => { const next = updated.supports.find((x) => x.id === p.id); return next && next.owner !== p.owner; });
  if (ownerChanged && !m.can_reassign) fail(403, 'Changing assigned owners is disabled for this account.');
}
export function ownershipChanges(old, updated) {
  const changes = [];
  if (old.owner !== updated.owner) changes.push(`Portfolio owner changed: ${old.owner} → ${updated.owner}`);
  for (const p of old.supports) {
    const next = updated.supports.find((x) => x.id === p.id);
    if (next && p.owner !== next.owner) changes.push(`Support owner changed (${p.id}): ${p.owner} → ${next.owner}`);
  }
  return changes;
}
