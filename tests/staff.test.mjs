import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { validateStudent } from '../src/worker.mjs';
import { hash, now } from '../src/security.mjs';
import { D1Adapter } from './d1-adapter.mjs';
import { emptyStudent } from '../public/model.mjs';
import { staffPanel } from '../public/staff-panel.mjs';
import { checkStaffUpdate, acceptStaffInvite } from '../src/staff.mjs';
const origin = 'https://icap.test';
async function setup(role = 'district_admin') {
  const sql = new DatabaseSync(':memory:'); sql.exec('PRAGMA foreign_keys=ON');
  for (const migration of readdirSync(new URL('../drizzle/', import.meta.url)).filter((f) => f.endsWith('.sql')).sort()) sql.exec(readFileSync(new URL('../drizzle/' + migration, import.meta.url), 'utf8'));
  sql.exec("INSERT INTO tenants(id,name,edition) VALUES('a','District A','self_hosted'),('b','District B','self_hosted'); INSERT INTO schools(id,tenant_id,name) VALUES('a1','a','School A'),('a2','a','School A2'),('b1','b','School B');");
  sql.prepare('INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES(?,?,?,?,?,?)').run('admin', 'a', 'operator', 'Administrator', role, role === 'school_admin' ? 'a1' : null);
  const env = { DB: new D1Adapter(sql), ENABLE_BOOTSTRAP: 'true', BOOTSTRAP_TOKEN: 'a'.repeat(64), RESEND_API_KEY: 'test-key', REMINDER_FROM: 'access@school.example', APP_ORIGIN: origin, ACCESS_TEAM_DOMAIN: 'district.cloudflareaccess.com', ACCESS_AUD: 'icap' };
  const session = async (id, secret) => sql.prepare('INSERT INTO sessions(token_hash,membership_id,credential_hash,expires_at) VALUES(?,?,?,?)').run(await hash(secret), id, await hash(env.BOOTSTRAP_TOKEN), now() + 3600);
  await session('admin', 'b'.repeat(64));
  const call = (path, { method = 'GET', body, cookie = 'b'.repeat(64), headers = {} } = {}) => worker.fetch(new Request(origin + path, { method, headers: { Origin: origin, ...(cookie ? { Cookie: '__Host-icap=' + cookie } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined }), env);
  const seed = (id, tenant, school, owner, supports = []) => {
    const s = validateStudent({ ...emptyStudent({ id, name: 'Private Student', school, grade: 10, owner }), supports });
    const schoolId = { 'School A': 'a1', 'School A2': 'a2', 'School B': 'b1' }[school];
    sql.prepare('INSERT INTO students(id,tenant_id,school_id,payload,mutation_id) VALUES(?,?,?,?,?)').run(id, tenant, schoolId, JSON.stringify(s), 'seed');
    return { ...s, version: 1 };
  };
  const staff = async (name = 'Staff One', id = 'c') => {
    sql.prepare("INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES(?,'a',?,?,'school_admin','a1')").run(id, 'staff:' + id, name);
    sql.prepare("INSERT INTO staff_access(membership_id,tenant_id,school_id,owner_name,email,can_edit,can_reassign) VALUES(?,'a','a1',?,?,1,1)").run(id, name, id + '@school.example');
    await session(id, id.repeat(64));
    return (path, options = {}) => call(path, { ...options, cookie: id.repeat(64) });
  };
  return { sql, env, call, seed, staff };
}
const invitation = { ownerName: 'Staff One', email: 'staff@school.example', schoolId: 'a1', canEdit: true, canReassign: true };
const support = (id, owner) => ({ id, title: 'Private support', domain: 'P', tier: 2, owner, due: '2026-12-01', progress: '', status: 'Active' });
async function identity() {
  const keys = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const jwk = { ...await crypto.subtle.exportKey('jwk', keys.publicKey), kid: 'identity' };
  const encode = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
  const jwt = async (email = invitation.email, subject = 'staff-identity') => {
    const unsigned = encode({ alg: 'RS256', kid: jwk.kid }) + '.' + encode({ iss: 'https://district.cloudflareaccess.com', sub: subject, email, aud: 'icap', type: 'app', iat: now(), exp: now() + 3600 });
    const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keys.privateKey, new TextEncoder().encode(unsigned));
    return unsigned + '.' + Buffer.from(signature).toString('base64url');
  };
  return { jwk, jwt };
}

test('staff invitations create named accounts only for the invited verified identity, once, with audited permissions', async () => {
  const { sql, call } = await setup(), { jwk, jwt } = await identity();
  const outgoing = [], original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (String(url).endsWith('/certs')) return Response.json({ keys: [jwk] });
    assert.equal(url, 'https://api.resend.com/emails'); outgoing.push(JSON.parse(options.body)); return Response.json({ id: 'email' });
  };
  try {
    const sent = await call('/api/account/staff/invitations', { method: 'POST', body: invitation }); assert.equal(sent.status, 201, await sent.clone().text());
    const body = await sent.json(); assert.equal(body.account.staff.invitations.length, 1); assert.equal(body.account.staff.invitations[0].token_hash, undefined);
    assert.deepEqual(outgoing[0].to, [invitation.email]);
    const secret = outgoing[0].text.match(/\/join#([a-f0-9]{64})/)[1];
    const stored = sql.prepare('SELECT * FROM staff_invitations').get(); assert.equal(stored.token_hash, await hash(secret)); assert.ok(!JSON.stringify(body).includes(secret));
    assert.equal(sql.prepare('SELECT COUNT(*) n FROM staff_access').get().n, 0);
    assert.equal((await call('/auth/invitation', { method: 'POST', body: { token: secret }, cookie: '', headers: { 'Cf-Access-Authenticated-User-Email': invitation.email } })).status, 401);
    assert.equal((await call('/auth/invitation', { method: 'POST', body: { token: secret }, cookie: '', headers: { 'Cf-Access-Jwt-Assertion': await jwt('other@school.example') } })).status, 403);
    const headers = { 'Cf-Access-Jwt-Assertion': await jwt() };
    const accepted = await call('/auth/invitation', { method: 'POST', body: { token: secret }, cookie: '', headers }); assert.equal(accepted.status, 201, await accepted.clone().text());
    assert.equal((await call('/auth/invitation', { method: 'POST', body: { token: secret }, cookie: '', headers })).status, 403);
    const bootstrap = await (await call('/api/bootstrap', { cookie: '', headers })).json();
    assert.equal(bootstrap.session.role, 'staff'); assert.equal(bootstrap.session.canEdit, true); assert.equal(bootstrap.account.staff.canManage, false); assert.equal(bootstrap.account.reminders.recipients, undefined);
    const audit = sql.prepare("SELECT actor,actor_id,created_at,action FROM audit_events WHERE action LIKE 'Staff %'").all();
    assert.equal(audit.length, 3); assert.ok(audit.every((a) => a.actor && a.actor_id && a.created_at)); assert.match(audit[2].action, /account created/);
    sql.prepare('UPDATE memberships SET active=0 WHERE id=?').run(sql.prepare('SELECT membership_id FROM staff_access').get().membership_id);
    assert.equal((await call('/api/bootstrap', { cookie: '', headers })).status, 401);
  } finally { globalThis.fetch = original; }
});

test('invitation expiry, duplicates, revocation, failures, school scope and CSRF cannot grant access', async () => {
  const { sql, call, env } = await setup('school_admin'); const original = globalThis.fetch; const secrets = [];
  const claims = { iss: 'https://district.cloudflareaccess.com', sub: 'invited', email: invitation.email };
  globalThis.fetch = async (url, options) => { secrets.push(JSON.parse(options.body).text.match(/\/join#([a-f0-9]{64})/)[1]); return Response.json({ id: 'email' }); };
  try {
    const account = await (await call('/api/account')).json(); assert.deepEqual(account.staff.schools.map((s) => s.id), ['a1']);
    assert.equal((await call('/api/account/staff/invitations', { method: 'POST', body: { ...invitation, schoolId: 'b1' } })).status, 403);
    assert.equal((await call('/api/account/staff/invitations', { method: 'POST', body: { ...invitation, schoolId: 'a2' } })).status, 403);
    assert.equal((await call('/api/account/staff/invitations', { method: 'POST', body: invitation, headers: { Origin: 'https://evil.test' } })).status, 403);
    const send = (body = invitation) => call('/api/account/staff/invitations', { method: 'POST', body });
    assert.equal((await send()).status, 201); assert.equal((await send()).status, 409);
    const row = sql.prepare('SELECT * FROM staff_invitations').get();
    assert.equal((await call('/api/account/staff/invitations/' + row.id, { method: 'DELETE' })).status, 200);
    assert.equal((await call('/api/account/staff/invitations/' + row.id, { method: 'DELETE' })).status, 409);
    assert.equal(sql.prepare("SELECT COUNT(*) n FROM audit_events WHERE action LIKE 'Staff invitation revoked:%'").get().n, 1);
    await assert.rejects(() => acceptStaffInvite(env.DB, claims, secrets[0]), (error) => error.status === 403);
    assert.equal((await send()).status, 201);
    sql.exec("UPDATE staff_invitations SET expires_at=0 WHERE state='pending'");
    const view = await (await call('/api/account')).json(); assert.equal(view.staff.invitations.find((i) => i.id !== row.id).state, 'expired');
    await assert.rejects(() => acceptStaffInvite(env.DB, claims, secrets[1]), (error) => error.status === 403);
    globalThis.fetch = async () => new Response('', { status: 503 });
    assert.equal((await send()).status, 502); assert.equal(sql.prepare("SELECT COUNT(*) n FROM staff_invitations WHERE state='failed'").get().n, 1);
    assert.equal(sql.prepare('SELECT COUNT(*) n FROM staff_access').get().n, 0);
    delete env.ACCESS_AUD; assert.equal((await send()).status, 503);
  } finally { globalThis.fetch = original; }
});

test('assigned staff scope covers lists, known IDs, search, exports, history and evidence across schools and districts', async () => {
  const { sql, env, call, seed, staff } = await setup(); const staffCall = await staff();
  const mine = seed('same', 'a', 'School A', 'Staff One'); seed('same', 'b', 'School B', 'Staff One');
  seed('school-two', 'a', 'School A2', 'Staff One'); seed('unassigned', 'a', 'School A', 'Other Owner');
  seed('support-only', 'a', 'School A', 'Other Owner', [support('owned', 'Staff One'), support('other', 'Other Owner')]);
  const roster = await (await staffCall('/api/students')).json(); assert.deepEqual(roster.students.map((s) => s.id), ['same', 'support-only']);
  const recovery = await (await staffCall('/api/recovery')).json(); assert.deepEqual(recovery.students.map((s) => s.id), ['same', 'support-only']);
  const bytes = new TextEncoder().encode('%PDF-1.4 Private district B bytes');
  sql.prepare('INSERT INTO evidence_documents(id,tenant_id,student_id,academic_year,filename,content_type,byte_size,sha256,uploaded_by,uploader_name,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run('known-document', 'b', 'same', mine.year, 'private.pdf', 'application/pdf', bytes.length, 'digest', 'admin', 'Other administrator', new Date().toISOString());
  sql.prepare('INSERT INTO evidence_chunks(tenant_id,document_id,chunk_index,data) VALUES(?,?,?,?)').run('b', 'known-document', 0, bytes);
  assert.equal((await staffCall('/api/students/same/evidence/known-document/content')).status, 404);
  assert.equal((await staffCall('/api/students/unassigned/evidence/known-document/content')).status, 404);
  assert.equal((await staffCall('/api/students/unassigned/evidence')).status, 404);
  assert.equal((await staffCall('/api/students/school-two/evidence')).status, 404);
  assert.equal((await staffCall('/api/history/unassigned')).status, 404);
  assert.equal((await staffCall('/api/exports/unassigned', { method: 'POST', body: {} })).status, 404);
  assert.equal((await staffCall('/api/students/unassigned', { method: 'PUT', body: { student: { ...mine, id: 'unassigned' }, version: 1, action: 'Plan updated' } })).status, 404);
  assert.equal((await staffCall('/api/students', { method: 'POST', body: { student: mine } })).status, 403);
  assert.equal((await staffCall('/api/privacy', { method: 'POST', body: {} })).status, 403);
  assert.equal((await staffCall('/api/rollover/same', { method: 'POST', body: {} })).status, 403);
  assert.equal((await staffCall('/api/account/staff/invitations', { method: 'POST', body: invitation })).status, 403);
  for (const path of ['/api/account', '/api/account/reminders', '/api/account/logo']) assert.equal((await staffCall(path, { method: 'PUT', body: {} })).status, 403);
  const reports = await (await staffCall('/api/reports', { method: 'POST', body: {} })).json(); assert.deepEqual(reports.rows.map((r) => r[0]), ['same', 'support-only']);
  sql.exec("INSERT INTO account_settings(tenant_id,ai_mode,version,mutation_id,updated_by) VALUES('a','safe',1,'test','admin')");
  env.SAFE_AI_ISOLATION = 'no-egress-v1';
  env.SAFE_AI = { fetch: async (request) => {
    const context = await request.text();
    assert.ok(!context.includes('school-two')); assert.ok(!context.includes('unassigned'));
    return Response.json({ choices: [{ message: { content: 'Review assigned records.' } }] });
  } };
  const searchResponse = await staffCall('/api/ai/search', { method: 'POST', body: { query: 'Private Student', version: 1 } });
  assert.equal(searchResponse.status, 200, await searchResponse.clone().text()); const search = await searchResponse.json(); assert.ok(!JSON.stringify(search).includes('school-two')); assert.ok(search.matches.every((s) => ['same', 'support-only'].includes(s.id))); assert.equal(search.matches.length, 2);
  const audit = await (await staffCall('/api/bootstrap')).json(); assert.ok(audit.audit.every((a) => a.actor === 'Staff One'));
  assert.equal((await call('/api/students/same/evidence')).status, 200);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM students WHERE tenant_id='b'").get().n, 1);
});

test('staff can edit assigned plans and transfer ownership, with before/after audit and immediate loss of access', async () => {
  const { sql, seed, staff } = await setup(); const call = await staff();
  const s = seed('plan', 'a', 'School A', 'Staff One', [support('s1', 'Staff One')]);
  const update = (student, version = 1) => call('/api/students/plan', { method: 'PUT', body: { student, version, action: 'Plan updated' } });
  const saved = await update({ ...s, nextStep: 'Updated by assigned staff' }); assert.equal(saved.status, 200, await saved.clone().text());
  const latest = (await saved.json()).student;
  sql.exec("UPDATE staff_access SET can_reassign=0 WHERE membership_id='c'");
  assert.equal((await update({ ...latest, owner: 'Other Owner' }, 2)).status, 403);
  sql.exec("UPDATE staff_access SET can_reassign=1 WHERE membership_id='c'");
  const transferred = await update({ ...latest, owner: 'Other Owner', supports: [{ ...latest.supports[0], owner: 'Other Owner' }] }, 2);
  assert.equal(transferred.status, 200, await transferred.clone().text()); const result = await transferred.json(); assert.equal(result.student, null); assert.equal(result.removedId, 'plan');
  assert.equal((await call('/api/students/plan/evidence')).status, 404);
  assert.deepEqual((await (await call('/api/students')).json()).students, []);
  const event = sql.prepare("SELECT * FROM audit_events WHERE action LIKE '%Portfolio owner changed:%'").get(); assert.match(event.action, /Staff One → Other Owner/); assert.match(event.action, /Support owner changed \(s1\)/); assert.equal(event.actor_id, 'c');
});

test('support-only assignees can update and reassign their own item but cannot alter the plan or other items', async () => {
  const { seed, staff } = await setup(); const call = await staff();
  const s = seed('plan', 'a', 'School A', 'Other Owner', [support('mine', 'Staff One'), support('other', 'Other Owner')]);
  const update = (student, version = 1) => call('/api/students/plan', { method: 'PUT', body: { student, version, action: 'Support progress recorded' } });
  assert.equal((await update({ ...s, nextStep: 'Escalate plan access' })).status, 403);
  assert.equal((await update({ ...s, owner: 'Staff One' })).status, 403);
  assert.equal((await update({ ...s, supports: s.supports.map((p) => p.id === 'other' ? { ...p, progress: 'forged' } : p) })).status, 403);
  const good = await update({ ...s, supports: s.supports.map((p) => p.id === 'mine' ? { ...p, progress: 'Completed meeting' } : p) }); assert.equal(good.status, 200, await good.clone().text());
  const latest = (await good.json()).student;
  assert.equal((await call('/api/students/plan/evidence', { method: 'POST', body: {} })).status, 403);
  const handoff = await update({ ...latest, supports: latest.supports.map((p) => p.id === 'mine' ? { ...p, owner: 'Other Owner' } : p) }, 2); assert.equal(handoff.status, 200, await handoff.clone().text()); assert.equal((await handoff.json()).removedId, 'plan');
});

test('permission edits and account revocation enforce versions, tenant scope and transactional audits', async () => {
  const { sql, call, staff, seed } = await setup(); const staffCall = await staff(); seed('plan', 'a', 'School A', 'Staff One');
  const path = '/api/account/staff/c', edit = (body) => call(path, { method: 'PUT', body });
  const body = { active: true, canEdit: false, canReassign: false, version: 1 };
  assert.equal((await staffCall(path, { method: 'PUT', body })).status, 403);
  assert.equal((await edit(body)).status, 200); assert.equal((await edit(body)).status, 409);
  const record = (await (await staffCall('/api/students')).json()).students[0];
  assert.equal((await staffCall('/api/students/plan', { method: 'PUT', body: { student: { ...record, nextStep: 'forged' }, version: 1, action: 'Plan updated' } })).status, 403);
  assert.equal((await staffCall('/api/students/plan/evidence', { method: 'POST', body: {} })).status, 403);
  sql.exec("CREATE TRIGGER reject_access_audit BEFORE INSERT ON audit_events WHEN NEW.action LIKE 'Staff access changed:%' BEGIN SELECT RAISE(ABORT,'audit unavailable'); END");
  assert.equal((await edit({ ...body, version: 2, canEdit: true })).status, 500); assert.equal(sql.prepare("SELECT version,can_edit FROM staff_access WHERE membership_id='c'").get().can_edit, 0);
  sql.exec('DROP TRIGGER reject_access_audit');
  assert.equal((await edit({ ...body, version: 2, active: false })).status, 200); assert.equal((await staffCall('/api/bootstrap')).status, 401);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM audit_events WHERE action LIKE 'Staff access changed:%'").get().n, 2);
  sql.exec("UPDATE memberships SET tenant_id='b',role='school_admin',school_id='b1' WHERE id='admin'");
  assert.equal((await edit({ ...body, version: 3 })).status, 404);
});

test('staff UI escapes account data and audit events; nonadministrators never see management forms', () => {
  const staff = { canManage: true, configured: true, schools: [{ id: 'a', name: 'School' }], members: [{ id: 'c', ownerName: '<staff>', email: 'staff@example.org', schoolId: 'a', version: 1, active: 1, canEdit: 1, canReassign: 0 }], invitations: [] };
  const html = staffPanel(staff, [{ created_at: '2026-11-20 12:00:00', actor: '<admin>', action: '<settings>' }]);
  assert.ok(!html.includes('<staff>')); assert.ok(!html.includes('<admin>')); assert.match(html, /&lt;settings&gt;/); assert.match(html, /Edit assigned records/); assert.match(html, /Settings audit log/);
  assert.equal(staffPanel({ canManage: false }), '');
  const record = { owner: 'Other', supports: [support('a', 'Staff One')], version: 1 };
  assert.doesNotThrow(() => checkStaffUpdate({ role: 'staff', owner_name: 'Staff One', can_edit: 1, can_reassign: 1 }, record, { supports: [{ ...record.supports[0], progress: 'Done' }], owner: 'Other', version: 1 }));
});
