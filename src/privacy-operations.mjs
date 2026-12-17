import { fail, token, textField, validDate } from './security.mjs';
import { isAdmin } from './staff.mjs';
import { requirements } from '../public/model.mjs';
import { invalidateLearningReviews } from '../public/learning-policy.mjs';
import { tierReviewError, tierReviewChanged } from '../public/tier-policy.mjs';

const privacyQ = (db, sql, ...args) => db.prepare(sql).bind(...args);
const privacyRows = async (stmt) => (await stmt.all()).results || [];
export async function serviceLifecycle(db, tenantId) {
  return await privacyQ(db, 'SELECT * FROM service_lifecycle WHERE tenant_id=?', tenantId).first()
    || { state: 'active', version: 0, ended_at: '', retrieval_until: '', destruction_due: '', authority_reference: '' };
}
export async function requireActiveService(db, tenantId) {
  if ((await serviceLifecycle(db, tenantId)).state !== 'active') fail(403, 'This service is in retrieval and correction mode. Routine processing has ended.');
}
export async function saveServiceLifecycle(db, m, data) {
  if (m.role !== 'district_admin') fail(403, 'District administrator access is required.');
  if (!['active', 'retrieval'].includes(data.state) || !Number.isSafeInteger(data.version) || data.version < 0) fail(400, 'Choose a service state and current version.');
  const reference = textField(data.authorityReference, 'agreement or authority reference', 300, true);
  const ended = data.state === 'retrieval' ? validDate(data.endedAt, true) : '';
  const until = data.state === 'retrieval' ? validDate(data.retrievalUntil, true) : '';
  const due = data.state === 'retrieval' ? validDate(data.destructionDue, true) : '';
  if (ended && (until < ended || due < until)) fail(400, 'Retrieval and destruction dates must follow the agreement end date in order.');
  const current = await serviceLifecycle(db, m.tenant_id);
  if (current.version !== data.version) fail(409, 'Service settings changed. Refresh before saving.');
  const result = await db.batch([
    privacyQ(db, 'INSERT INTO service_lifecycle(tenant_id,state,ended_at,retrieval_until,destruction_due,authority_reference,version,updated_by) VALUES(?,?,?,?,?,?,1,?) ON CONFLICT(tenant_id) DO UPDATE SET state=excluded.state,ended_at=excluded.ended_at,retrieval_until=excluded.retrieval_until,destruction_due=excluded.destruction_due,authority_reference=excluded.authority_reference,version=service_lifecycle.version+1,updated_by=excluded.updated_by,updated_at=CURRENT_TIMESTAMP WHERE service_lifecycle.version=?', m.tenant_id, data.state, ended, until, due, reference, m.id, data.version),
    privacyQ(db, "INSERT INTO audit_events(id,tenant_id,actor_id,actor,action) SELECT ?,?,?,?,? WHERE changes()=1", token(), m.tenant_id, m.id, m.name, 'Service state changed: ' + data.state),
  ]);
  if (!result[0].meta.changes) fail(409, 'Service settings changed. Refresh before saving.');
  return serviceLifecycle(db, m.tenant_id);
}

// Stable deployment secret: keep it with recovery material, independently of
// identity credentials. These fingerprints remain protected suppression data.
export async function deletionFingerprint(env, tenantId, studentId) {
  let secret = env.DELETION_HMAC_KEY;
  if (typeof secret !== 'string' || secret.length < 48) {
    if (env.DISTRICT_LICENSE_MODE === 'required') fail(503, 'Configure and securely back up DELETION_HMAC_KEY before approved destruction.');
    secret = 'fictional-evaluation-only-deletion-key-do-not-use-in-production';
  }
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(JSON.stringify([tenantId, studentId]))));
  return 'hmac:' + Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
}
export async function recordWasDeleted(db, env, tenantId, studentId) {
  // The legacy lookup works even before the new stable secret is configured.
  if (await privacyQ(db, 'SELECT id FROM deletion_tombstones WHERE tenant_id=? AND student_id=?', tenantId, studentId).first()) return true;
  if (!env.DELETION_HMAC_KEY && env.DISTRICT_LICENSE_MODE === 'required') {
    // Without the key we cannot safely determine whether an ID was suppressed.
    if (await privacyQ(db, "SELECT id FROM deletion_tombstones WHERE tenant_id=? AND student_id LIKE 'hmac:%' LIMIT 1", tenantId).first()) fail(503, 'The stable deletion key is required to check suppressed record identifiers.');
    return false;
  }
  const key = await deletionFingerprint(env, tenantId, studentId);
  return Boolean(await privacyQ(db, 'SELECT id FROM deletion_tombstones WHERE tenant_id=? AND student_id=?', tenantId, key).first());
}
export async function minimizeLegacyDeletions(db, env, m) {
  if (m.role !== 'district_admin') fail(403, 'District administrator access is required.');
  const rows = await privacyRows(privacyQ(db, "SELECT id,student_id FROM deletion_tombstones WHERE tenant_id=? AND student_id NOT LIKE 'hmac:%' ORDER BY id LIMIT 100", m.tenant_id));
  for (const row of rows) {
    if (await privacyQ(db, 'SELECT id FROM students WHERE tenant_id=? AND id=?', m.tenant_id, row.student_id).first()) fail(409, 'A suppressed identifier exists in active data. Resolve the restore conflict before minimization.');
    const fingerprint = await deletionFingerprint(env, m.tenant_id, row.student_id);
    await db.batch([
      privacyQ(db, 'DELETE FROM audit_events WHERE tenant_id=? AND student_id=?', m.tenant_id, row.student_id),
      privacyQ(db, 'UPDATE deletion_tombstones SET student_id=?,reason=? WHERE tenant_id=? AND id=? AND student_id=?', fingerprint, 'approved-district-destruction', m.tenant_id, row.id, row.student_id),
    ]);
  }
  return { minimized: rows.length, more: Boolean(await privacyQ(db, "SELECT id FROM deletion_tombstones WHERE tenant_id=? AND student_id NOT LIKE 'hmac:%' LIMIT 1", m.tenant_id).first()) };
}

const correctionFields = new Set(['name','grade','goal','benchmark','studentVoice','nextStep','annualDate','annualChanges','tier','tierReason','tierReview','tierStudentInput','supports','readiness','reviews','wbl']);
export async function correctRecord(db, m, row, data, validateStudent) {
  if (!isAdmin(m)) fail(403, 'Administrators manage verified corrections.');
  const requestId = textField(data.requestId, 'verified correction request', 80, true);
  const request = await privacyQ(db, "SELECT id FROM privacy_requests WHERE tenant_id=? AND student_id=? AND id=? AND type='Correction' AND status='Verified · in progress'", m.tenant_id, row.id, requestId).first();
  if (!request) fail(409, 'Select a verified correction request in progress for this student.');
  if (data.version !== row.version) fail(409, 'The record changed. Reload before correcting it.');
  const note = textField(data.note, 'correction decision and authority', 1000, true);
  const old = JSON.parse(row.payload);
  let student = structuredClone(old), document = null;
  let destructive = false;
  const id = token();
  const extra = [];
  if (data.kind === 'fields') {
    if (!data.patch || Array.isArray(data.patch) || typeof data.patch !== 'object' || !Object.keys(data.patch).length || Object.keys(data.patch).some((key) => !correctionFields.has(key))) fail(400, 'Choose supported factual fields; identifiers, school, year, ownership and worksheets use their separate workflows.');
    student = validateStudent({ ...old, ...data.patch });
    // Correcting facts cannot silently certify old evidence or learning claims.
    for (const requirement of requirements) {
      if (data.patch.reviews && JSON.stringify(student.reviews[requirement.id]) !== JSON.stringify(old.reviews[requirement.id])) {
        const review = student.reviews[requirement.id];
        review.status = 'pending'; review.revision = old.reviews[requirement.id].revision + 1; review.reviewedRevision = 0; review.reviewer = '';
      }
    }
    if (data.patch.goal !== undefined || data.patch.benchmark !== undefined) {
      Object.assign(student.reviews.career, { status: 'pending', revision: old.reviews.career.revision + 1, reviewedRevision: 0, reviewer: '' });
    }
    if (tierReviewChanged(old, student)) {
      const error = tierReviewError(student); if (error) fail(400, error);
      student.tierReviewedAt = new Date().toISOString(); student.tierReviewedBy = m.name;
    }
  } else if (data.kind === 'worksheet') {
    const activity = student.learningActivities?.find((item) => item.id === data.activityId);
    if (!activity) fail(404, 'Worksheet not found in this portfolio.');
    if (data.operation === 'remove' && data.confirm === true) {
      destructive = true;
      student.learningActivities = student.learningActivities.filter((item) => item.id !== data.activityId);
    } else fail(400, 'Confirm removal of the mistaken worksheet. Use its editor for response corrections.');
  } else if (data.kind === 'evidence') {
    document = await privacyQ(db, 'SELECT * FROM evidence_documents WHERE tenant_id=? AND student_id=? AND id=?', m.tenant_id, row.id, textField(data.documentId, 'evidence identifier', 80, true)).first();
    if (!document) fail(404, 'Evidence not found in this student portfolio.');
    if (data.operation === 'metadata') {
      const patch = data.patch;
      if (!patch || typeof patch !== 'object' || Array.isArray(patch) || !Object.keys(patch).length || Object.keys(patch).some((key) => !['filename','note'].includes(key))) fail(400, 'Only filename and evidence note can be corrected. Remove a misassigned file under a verified request, then upload it to the correct authorized record.');
      const filename = textField(patch.filename ?? document.filename, 'filename', 240, true).replace(/[\x00-\x1f\x7f/\\]/g, '_');
      // A metadata correction must not change the decoder/media type.
      if (filename.split('.').at(-1).toLowerCase() !== document.filename.split('.').at(-1).toLowerCase()) fail(400, 'Keep the original file extension.');
      extra.push(privacyQ(db, 'UPDATE evidence_documents SET filename=?,note=? WHERE tenant_id=? AND student_id=? AND id=? AND EXISTS(SELECT 1 FROM students WHERE tenant_id=? AND id=? AND mutation_id=?)', filename, textField(patch.note ?? document.note, 'evidence note', 2000), m.tenant_id, row.id, document.id, m.tenant_id, row.id, id));
    } else if (data.operation === 'remove' && data.confirm === true) {
      destructive = true;
      extra.push(privacyQ(db, 'DELETE FROM evidence_documents WHERE tenant_id=? AND student_id=? AND id=? AND EXISTS(SELECT 1 FROM students WHERE tenant_id=? AND id=? AND mutation_id=?)', m.tenant_id, row.id, document.id, m.tenant_id, row.id, id));
      for (const activity of student.learningActivities || []) if (activity.documentIds.includes(document.id)) { activity.documentIds = activity.documentIds.filter((value) => value !== document.id); invalidateLearningReviews(activity); }
    } else fail(400, 'Choose metadata correction or confirmed file removal.');
    if (document.requirement_id) {
      const review = student.reviews[document.requirement_id];
      Object.assign(review, { status: 'pending', revision: review.revision + 1, reviewedRevision: 0, reviewer: '' });
    }
  } else fail(400, 'Choose fields, evidence or worksheet correction.');
  if (destructive) {
    // The current verified correction authorizes this targeted removal. Other
    // open requests and all explicit holds still prevent destruction.
    if (await privacyQ(db, "SELECT id FROM privacy_requests WHERE tenant_id=? AND student_id=? AND id<>? AND status IN ('Identity review','Verified · in progress') LIMIT 1", m.tenant_id, row.id, requestId).first() || await privacyQ(db, 'SELECT id FROM retention_holds WHERE tenant_id=? AND student_id=? AND released_at IS NULL LIMIT 1', m.tenant_id, row.id).first()) fail(409, 'Another open request or retention hold prevents targeted removal.');
  }
  student.version = row.version + 1;
  const statements = [privacyQ(db, "UPDATE students SET payload=?,version=?,mutation_id=?,updated_at=CURRENT_TIMESTAMP WHERE tenant_id=? AND id=? AND school_id=? AND version=? AND EXISTS(SELECT 1 FROM privacy_requests WHERE tenant_id=? AND student_id=? AND id=? AND type='Correction' AND status='Verified · in progress')" + (destructive ? " AND NOT EXISTS(SELECT 1 FROM privacy_requests WHERE tenant_id=? AND student_id=? AND id<>? AND status IN ('Identity review','Verified · in progress')) AND NOT EXISTS(SELECT 1 FROM retention_holds WHERE tenant_id=? AND student_id=? AND released_at IS NULL)" : ''), JSON.stringify(student), student.version, id, m.tenant_id, row.id, row.school_id, row.version, m.tenant_id, row.id, requestId, ...(destructive ? [m.tenant_id, row.id, requestId, m.tenant_id, row.id] : []))];
  statements.push(...extra);
  if (destructive) {
    // Remove obsolete references/content from every historical snapshot too.
    const snapshots = await privacyRows(privacyQ(db, 'SELECT version,payload FROM student_versions WHERE tenant_id=? AND student_id=? ORDER BY version LIMIT 201', m.tenant_id, row.id));
    if (snapshots.length > 200) fail(413, 'This record needs an operator-assisted targeted removal across its full history. No changes have been committed.');
    for (const version of snapshots) {
      const historical = JSON.parse(version.payload);
      if (data.kind === 'worksheet') historical.learningActivities = (historical.learningActivities || []).filter((item) => item.id !== data.activityId);
      else for (const activity of historical.learningActivities || []) if (activity.documentIds.includes(document.id)) { activity.documentIds = activity.documentIds.filter((value) => value !== document.id); invalidateLearningReviews(activity); }
      statements.push(privacyQ(db, 'UPDATE student_versions SET payload=? WHERE tenant_id=? AND student_id=? AND version=? AND EXISTS(SELECT 1 FROM students WHERE tenant_id=? AND id=? AND mutation_id=?)', JSON.stringify(historical), m.tenant_id, row.id, version.version, m.tenant_id, row.id, id));
    }
  }
  statements.push(
    privacyQ(db, 'INSERT INTO student_versions(tenant_id,student_id,version,payload) SELECT tenant_id,id,version,payload FROM students WHERE tenant_id=? AND id=? AND mutation_id=?', m.tenant_id, row.id, id),
    privacyQ(db, 'INSERT INTO record_amendments(id,tenant_id,student_id,request_id,kind,note,actor_id,actor) SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM students WHERE tenant_id=? AND id=? AND mutation_id=?)', id, m.tenant_id, row.id, requestId, data.kind + (data.operation ? ':' + data.operation : ''), note, m.id, m.name, m.tenant_id, row.id, id),
    privacyQ(db, 'INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM students WHERE tenant_id=? AND id=? AND mutation_id=?)', token(), m.tenant_id, row.school_id, m.id, m.name, 'Verified factual correction: ' + data.kind, row.id, m.tenant_id, row.id, id),
  );
  const result = await db.batch(statements);
  if (!result[0].meta.changes) fail(409, 'The record, request or retention authority changed. Reload before correcting.');
  return { student, amendmentId: id, historicalNotice: 'Historical snapshots may contain superseded factual information. Consult the correction history. Targeted removals are applied to stored snapshots; external copies and backups require separate handling.' };
}
