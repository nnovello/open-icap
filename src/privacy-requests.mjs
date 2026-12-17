import { fail, token, textField, validDate, scopeFor } from './security.mjs';
import { isAdmin } from './staff.mjs';
import { advancePrivacyRequest, privacyCaseDate } from '../public/privacy-workflow.mjs';
const requestQ = (db, sql, ...args) => db.prepare(sql).bind(...args);
const requestRows = async (stmt) => (await stmt.all()).results || [];
async function scopedPrivacyRequest(db, m, id) {
  if (!isAdmin(m)) fail(403, 'Administrators manage privacy requests.');
  const scope = scopeFor(m, 's');
  const row = await requestQ(db, `SELECT p.*,s.school_id,s.version AS record_version FROM privacy_requests p JOIN students s ON s.tenant_id=p.tenant_id AND s.id=p.student_id WHERE ${scope.sql} AND p.id=?`, ...scope.args, id).first();
  if (!row) fail(404, 'Request not found in your authorized scope.');
  return row;
}
export async function privacyAssignees(db, m, schoolId) {
  return requestRows(requestQ(db, `SELECT m.id,m.name FROM memberships m LEFT JOIN staff_access a ON a.membership_id=m.id AND a.tenant_id=m.tenant_id AND a.school_id=m.school_id WHERE m.tenant_id=? AND m.active=1 AND (m.role='district_admin' OR (m.role='school_admin' AND m.school_id=? AND COALESCE(a.role,'school_admin')='school_admin')) ORDER BY m.name,m.id`, m.tenant_id, schoolId));
}
export async function privacyRequestDetail(db, m, id, before = '') {
  const request = await scopedPrivacyRequest(db, m, id);
  if (before && (!/^\d{1,10}$/.test(before) || Number(before) < 1)) fail(400, 'Invalid activity cursor.');
  const events = await requestRows(requestQ(db, `SELECT * FROM privacy_request_events WHERE tenant_id=? AND request_id=? AND request_version<? ORDER BY request_version DESC LIMIT 51`, m.tenant_id, id, before ? Number(before) : 2147483647));
  const amendments = await requestRows(requestQ(db, 'SELECT * FROM record_amendments WHERE tenant_id=? AND student_id=? AND request_id=? ORDER BY created_at DESC,id DESC LIMIT 201', m.tenant_id, request.student_id, id));
  return { request, assignees: await privacyAssignees(db, m, request.school_id),
    holds: await requestRows(requestQ(db, 'SELECT id,reason,created_at FROM retention_holds WHERE tenant_id=? AND student_id=? AND released_at IS NULL ORDER BY created_at', m.tenant_id, request.student_id)),
    events: events.slice(0,50), cursor: events.length > 50 ? String(events[49].request_version) : null,
    amendments: amendments.slice(0,200), moreAmendments: amendments.length > 200 };
}
export async function updatePrivacyRequest(db, m, id, data) {
  const current = await scopedPrivacyRequest(db, m, id);
  if (!Number.isSafeInteger(data.version) || data.version !== current.version) fail(409, 'This request changed. Refresh the request before saving; your changes have not been applied.');
  const input = { ...(data.data || {}) };
  if (data.action === 'assign') {
    input.ownerId = textField(input.ownerId || '', 'request owner', 80);
    const owner = input.ownerId ? (await privacyAssignees(db, m, current.school_id)).find((member) => member.id === input.ownerId) : null;
    if (input.ownerId && !owner) fail(400, 'Choose an active administrator authorized for this school.');
    input.ownerName = owner?.name || '';
  }
  if (data.action === 'prepare') input.recordVersion = current.record_version;
  if (data.action === 'deliver') {
    const workflow = JSON.parse(current.workflow);
    if (workflow.response && workflow.response.recordVersion !== current.record_version) fail(409, 'The student record changed after response review. Review and prepare the response again before recording delivery.');
  }
  let next;
  const timestamp = new Date().toISOString();
  try { next = advancePrivacyRequest(current, data.action, input, m, timestamp); }
  catch (error) { fail(400, error.message); }
  const eventId = token();
  const result = await db.batch([
    requestQ(db, 'UPDATE privacy_requests SET status=?,note=?,workflow=?,version=version+1 WHERE tenant_id=? AND id=? AND version=? AND EXISTS(SELECT 1 FROM students s WHERE s.tenant_id=? AND s.id=? AND s.school_id=? AND s.version=?)', next.status, next.note, JSON.stringify(next.workflow), m.tenant_id, id, data.version, m.tenant_id, current.student_id, current.school_id, current.record_version),
    requestQ(db, 'INSERT INTO privacy_request_events(id,tenant_id,request_id,student_id,request_version,kind,actor_id,actor,detail,created_at) SELECT ?,?,?,?,?,?,?,?,?,? WHERE changes()=1', eventId, m.tenant_id, id, current.student_id, next.version, data.action, m.id, m.name, JSON.stringify({ status: next.status, note: next.note, workflow: next.workflow }), timestamp),
    requestQ(db, 'INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM privacy_request_events WHERE id=?)', token(), m.tenant_id, current.school_id, m.id, m.name, 'Privacy request workflow: ' + data.action, current.student_id, eventId),
  ]);
  if (!result[0].meta.changes) fail(409, 'This request changed. Refresh the request before saving; your changes have not been applied.');
  return privacyRequestDetail(db, m, id);
}
export async function createPrivacyRequest(db, m, student, raw) {
  if (!isAdmin(m)) fail(403, 'Administrators manage privacy requests.');
  if (!raw || !['Access','Correction'].includes(raw.type) || raw.status !== 'Identity review') fail(400, 'New requests start in identity review. Use the request workflow to verify, respond and close.');
  const id = textField(raw.id, 'request ID', 80, true);
  if (!/^[A-Za-z0-9_-]+$/.test(id)) fail(400, 'Invalid request ID.');
  const received = validDate(raw.received, true), date = new Date(received + 'T12:00:00Z');
  if (received > privacyCaseDate()) fail(400, 'The received date cannot be in the future.');
  date.setUTCDate(date.getUTCDate() + 45);
  if (await requestQ(db, 'SELECT id FROM privacy_requests WHERE tenant_id=? AND id=?', m.tenant_id, id).first()) fail(409, 'This request already exists. Open its detail to update the current version.');
  const note = textField(raw.note || '', 'process note', 2000), requester = textField(raw.requester, 'requester', 100, true), timestamp = new Date().toISOString();
  // Concurrent retries cannot replace a prior request or its workflow.
  const eventId = token();
  const results = await db.batch([
    requestQ(db, "INSERT INTO privacy_requests(id,tenant_id,student_id,type,received,due,requester,status,note) VALUES(?,?,?,?,?,?,?,'Identity review',?) ON CONFLICT(tenant_id,id) DO NOTHING", id, m.tenant_id, student.id, raw.type, received, date.toISOString().slice(0,10), requester, note),
    requestQ(db, "INSERT INTO privacy_request_events(id,tenant_id,request_id,student_id,request_version,kind,actor_id,actor,detail,created_at) SELECT ?,?,?,?,1,'created',?,?,?,? WHERE changes()=1", eventId, m.tenant_id, id, student.id, m.id, m.name, JSON.stringify({ status: 'Identity review', note, workflow: {} }), timestamp),
    requestQ(db, 'INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM privacy_request_events WHERE id=?)', token(), m.tenant_id, student.school_id, m.id, m.name, 'Privacy request recorded', student.id, eventId),
  ]);
  if (!results[0].meta.changes) fail(409, 'This request already exists. Open its detail to update the current version.');
  return id;
}
