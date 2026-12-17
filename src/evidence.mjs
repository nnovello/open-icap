import { fail, token, textField } from "./security.mjs";
import { requirements } from "../public/model.mjs";
import { EVIDENCE_MAX_BYTES, checkEvidenceFile, evidenceFileType, evidenceSignature } from "../public/evidence-policy.mjs";
import { invalidateLearningReviews, validateLearningActivities } from "../public/learning-policy.mjs";

const evidenceQ = (db, sql, ...args) => db.prepare(sql).bind(...args);
const evidenceColumns = "id,student_id,requirement_id,academic_year,filename,content_type,byte_size,sha256,note,uploaded_by,uploader_name,created_at";
export async function listEvidence(db, tenantId, studentId, after = "") {
  const result = await evidenceQ(db, `SELECT ${evidenceColumns} FROM evidence_documents WHERE tenant_id=? AND student_id=? AND (?='' OR id>?) ORDER BY id LIMIT 101`, tenantId, studentId, after, after).all();
  const documents = result.results || [];
  return { documents: documents.slice(0, 100), cursor: documents.length > 100 ? documents[99].id : null };
}
async function evidenceForm(req) {
  if (!req.headers.get("Content-Type")?.startsWith("multipart/form-data;")) fail(415, "Upload evidence using a file form.");
  const limit = EVIDENCE_MAX_BYTES + 64 * 1024;
  if (Number(req.headers.get("Content-Length")) > limit) fail(413, "Evidence files must be no larger than 10 MB.");
  const reader = req.body?.getReader();
  if (!reader) fail(400, "Choose an evidence file.");
  let length = 0;
  const chunks = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) { await reader.cancel(); fail(413, "Evidence files must be no larger than 10 MB."); }
    chunks.push(value);
  }
  try { return await new Response(new Blob(chunks), { headers: { "Content-Type": req.headers.get("Content-Type") } }).formData(); }
  catch { fail(400, "The evidence upload form is invalid."); }
}
export async function uploadEvidence(req, db, m, row, { correction = false } = {}) {
  const form = await evidenceForm(req);
  let requestId = '', correctedDocument = null, correctionNote = '';
  if (correction) {
    requestId = textField(form.get('request_id'), 'verified correction request', 80, true);
    if (Number(form.get('version')) !== row.version) fail(409, 'The record changed. Reload before adding a corrected copy.');
    if (!await evidenceQ(db, "SELECT id FROM privacy_requests WHERE tenant_id=? AND student_id=? AND id=? AND type='Correction' AND status='Verified · in progress'", m.tenant_id, row.id, requestId).first()) fail(409, 'Select a verified correction request in progress for this student.');
    correctedDocument = await evidenceQ(db, 'SELECT id,requirement_id FROM evidence_documents WHERE tenant_id=? AND student_id=? AND id=?', m.tenant_id, row.id, textField(form.get('replacement_for'), 'original evidence identifier', 80, true)).first();
    if (!correctedDocument) fail(404, 'Original evidence not found in this student portfolio.');
    correctionNote = textField(form.get('correction_note'), 'correction decision and authority', 1000, true);
  }

  const file = form.get("file");
  if (!file || typeof file.arrayBuffer !== "function" || form.getAll("file").length !== 1) fail(400, "Choose one evidence file per upload.");
  try { checkEvidenceFile(file); } catch (error) { fail(file.size > EVIDENCE_MAX_BYTES ? 413 : 400, error.message); }
  const filename = textField(file.name, "filename", 240, true).replace(/[\x00-\x1f\x7f/\\]/g, "_");
  const requirementId = correction ? correctedDocument.requirement_id || "" : textField(form.get("requirement_id") || "", "requirement", 80);
  if (requirementId && !requirements.some((r) => r.id === requirementId)) fail(400, "Choose a valid requirement.");
  const student = JSON.parse(row.payload);
  const activityId = correction ? "" : textField(form.get("activity_id") || "", "worksheet record", 80);
  const activity = activityId ? (student.learningActivities || []).find((item) => item.id === activityId) : null;
  if (activityId && !activity) fail(400, "Choose a worksheet recorded in this student portfolio.");
  if (activity && activity.documentIds.length >= 20) fail(400, "This worksheet already has 20 evidence files.");
  if (form.get("academic_year") !== student.year) fail(409, "The portfolio year changed. Reload before uploading.");
  const note = textField(form.get("note") || "", "evidence note", 2000);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = evidenceFileType(file.name);
  if (!evidenceSignature(bytes, contentType)) fail(400, "The file contents do not match its PDF or image extension.");
  const digest = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const id = token();
  const createdAt = new Date().toISOString();
  const correctionGuard = correction ? " AND EXISTS(SELECT 1 FROM privacy_requests WHERE tenant_id=? AND student_id=? AND id=? AND type='Correction' AND status='Verified · in progress')" : '';
  const statements = [evidenceQ(db, "INSERT INTO evidence_documents(id,tenant_id,student_id,requirement_id,academic_year,filename,content_type,byte_size,sha256,note,uploaded_by,uploader_name,created_at) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,? FROM students WHERE tenant_id=? AND id=? AND school_id=? AND version=?" + correctionGuard, id, m.tenant_id, row.id, requirementId || null, student.year, filename, contentType, bytes.length, digest, note, m.id, m.name, createdAt, m.tenant_id, row.id, row.school_id, row.version, ...(correction ? [m.tenant_id, row.id, requestId] : []))];

  // Keep every BLOB below D1's row limit and the transaction below 50 queries.
  for (let offset = 0, index = 0; offset < bytes.length; offset += 524288, index++) {
    statements.push(evidenceQ(db, "INSERT INTO evidence_chunks(tenant_id,document_id,chunk_index,data) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM evidence_documents WHERE tenant_id=? AND id=?)", m.tenant_id, id, index, bytes.slice(offset, offset + 524288).buffer, m.tenant_id, id));
  }
  if (requirementId) {
    const review = student.reviews[requirementId];
    review.revision++;
    review.status = "pending";
    review.reviewedRevision = 0;
    review.reviewer = "";
    if (!review.reference) review.reference = "Uploaded evidence in this portfolio";
    if (!review.custodian) review.custodian = m.name;
    if (!review.date) review.date = createdAt.slice(0, 10);
  }
  if (activity) {
    activity.documentIds.push(id);
    invalidateLearningReviews(activity);
    try { student.learningActivities = validateLearningActivities(student.learningActivities); }
    catch (error) { fail(400, error.message); }
  }
  if (requirementId || activity || correction) {
    student.version = row.version + 1;
    statements.push(evidenceQ(db, "UPDATE students SET payload=?,version=?,mutation_id=?,updated_at=CURRENT_TIMESTAMP WHERE tenant_id=? AND id=? AND version=? AND EXISTS(SELECT 1 FROM evidence_documents WHERE tenant_id=? AND id=?)", JSON.stringify(student), student.version, id, m.tenant_id, row.id, row.version, m.tenant_id, id));
    statements.push(evidenceQ(db, "INSERT INTO student_versions(tenant_id,student_id,version,payload) SELECT tenant_id,id,version,payload FROM students WHERE tenant_id=? AND id=? AND mutation_id=?", m.tenant_id, row.id, id));
  }
  statements.push(evidenceQ(db, "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM evidence_documents WHERE tenant_id=? AND id=?)", id, m.tenant_id, row.school_id, m.id, m.name, requirementId ? "Evidence uploaded: " + requirementId : "Student evidence uploaded", row.id, m.tenant_id, id));
  if (correction) statements.push(evidenceQ(db, 'INSERT INTO record_amendments(id,tenant_id,student_id,request_id,kind,note,actor_id,actor) SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM evidence_documents WHERE tenant_id=? AND student_id=? AND id=?)', token(), m.tenant_id, row.id, requestId, 'evidence:corrected-copy', correctionNote + ' Original artifact reference: ' + correctedDocument.id + '; corrected copy: ' + id, m.id, m.name, m.tenant_id, row.id, id));
  const results = await db.batch(statements);
  if (!results[0].meta.changes) fail(409, "The student record changed. Reload before uploading again.");
  return { document: { id, student_id: row.id, requirement_id: requirementId || null, academic_year: student.year, filename, content_type: contentType, byte_size: bytes.length, sha256: digest, note, uploaded_by: m.id, uploader_name: m.name, created_at: createdAt }, student: { ...student, version: student.version || row.version } };
}
export async function evidenceContent(db, tenantId, studentId, documentId) {
  const document = await evidenceQ(db, `SELECT ${evidenceColumns} FROM evidence_documents WHERE tenant_id=? AND student_id=? AND id=?`, tenantId, studentId, documentId).first();
  if (!document) fail(404, "Evidence document not found in this portfolio.");
  const rows = (await evidenceQ(db, "SELECT chunk_index,data FROM evidence_chunks WHERE tenant_id=? AND document_id=? ORDER BY chunk_index", tenantId, documentId).all()).results || [];
  const bytes = new Uint8Array(document.byte_size);
  let offset = 0;
  for (let i = 0; i < rows.length; i++) {
    const chunk = new Uint8Array(rows[i].data);
    if (rows[i].chunk_index !== i || offset + chunk.length > bytes.length) fail(500, "Evidence data is incomplete.");
    bytes.set(chunk, offset); offset += chunk.length;
  }
  if (offset !== bytes.length) fail(500, "Evidence data is incomplete.");
  return { document, bytes };
}
