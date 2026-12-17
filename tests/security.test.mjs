import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker, { route, validateStudent, entitled } from "../src/worker.mjs";
import {
  verifyAccessJWT,
  hash,
  now,
  scopeFor,
} from "../src/security.mjs";
import {
  fixtures,
  emptyStudent,
  coverage,
  exportStudent,
  applicableRequirements,
  schools,
} from "../public/model.mjs";
import { D1Adapter } from "./d1-adapter.mjs";
import { defaultReminders } from "../public/reminder-policy.mjs";
import { findResource } from "../public/resource-catalog.mjs";
import { customWorksheetResource } from "../public/school-worksheet-policy.mjs";
import { newLearningActivity } from "../public/learning-policy.mjs";
const origin = "https://icap.test";
async function setup(role = "district_admin") {
  const sql = new DatabaseSync(":memory:");
  sql.exec("PRAGMA foreign_keys=ON");
  for (const migration of readdirSync(new URL('../drizzle/', import.meta.url)).filter((file) => file.endsWith('.sql')).sort()) {
    sql.exec(readFileSync(new URL('../drizzle/' + migration, import.meta.url), 'utf8'));
  }
  sql.exec(
    "INSERT INTO tenants(id,name,edition) VALUES('a','District A','self_hosted'),('b','District B','self_hosted'); INSERT INTO schools(id,tenant_id,name) VALUES('a1','a','TEST-SCHOOL-1'),('a2','a','TEST-SCHOOL-2'),('b1','b','Other District High');",
  );
  sql.prepare("UPDATE schools SET name=? WHERE id='a1'").run(schools[0]);
  sql.prepare("UPDATE schools SET name=? WHERE id='a2'").run(schools[1]);
  sql
    .prepare(
      "INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES(?,?,?,?,?,?)",
    )
    .run(
      "admin",
      "a",
      "bootstrap:admin",
      "Administrator",
      role,
      role === "school_admin" ? "a1" : null,
    );
  const env = {
    DB: new D1Adapter(sql),
    ENABLE_BOOTSTRAP: "true",
    BOOTSTRAP_TOKEN: "a".repeat(64),
    BOOTSTRAP_MEMBERSHIP_ID: "admin",
  };
  const sid = "c".repeat(64);
  sql
    .prepare(
      "INSERT INTO sessions(token_hash,membership_id,credential_hash,expires_at) VALUES(?,?,?,?)",
    )
    .run(
      await hash(sid),
      "admin",
      await hash(env.BOOTSTRAP_TOKEN),
      now() + 3600,
    );
  const call = async (path, { method = "GET", body, headers = {} } = {}) =>
    worker.fetch(
      new Request(origin + path, {
        method,
        headers: {
          Origin: origin,
          Cookie: "__Host-icap=" + sid,
          ...(body && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
          ...headers,
        },
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
      }),
      env,
    );
  return { sql, env, call, sid };
}
function insert(sql, tenant, school, s) {
  sql
    .prepare(
      "INSERT INTO students(id,tenant_id,school_id,payload,mutation_id) VALUES(?,?,?,?,?)",
    )
    .run(s.id, tenant, school, JSON.stringify(s), "seed-" + s.id);
}
async function verifiedCorrection(call, studentId, id = "verified-correction") {
  const res = await call('/api/privacy', { method: 'POST', body: { request: { id, student_id: studentId, type: 'Correction', received: '2026-11-30', requester: 'Parent / guardian', status: 'Identity review', note: 'Identity and correction authority reviewed by records officer.' } } });
  assert.equal(res.status, 200, await res.clone().text());
  const verified = await call('/api/privacy/requests/' + id, { method: 'PUT', body: { version: 1, action: 'verify', data: { method: 'school_record', rightsHolder: 'Parent / guardian', reference: 'Restricted verification register reference', confirmed: true } } });
  assert.equal(verified.status, 200, await verified.clone().text());
  return id;
}
test('verified corrections survive expired billing and missing license without enabling ordinary writes', async () => {
  const { sql, call, env } = await setup();
  const student = fixtures()[0]; insert(sql, 'a', 'a1', student);
  const requestId = await verifiedCorrection(call, student.id);
  sql.exec("UPDATE tenants SET edition='hosted',billing_status='canceled',paid_until=0 WHERE id='a'");
  env.DISTRICT_LICENSE_MODE = 'required';
  const body = { requestId, kind: 'fields', version: 1, patch: { name: 'Corrected student', grade: 11 }, note: 'Verified spelling and grade correction' };
  let r = await call('/api/corrections/' + student.id, { method: 'POST', body });
  assert.equal(r.status, 200, await r.clone().text());
  assert.equal((await r.json()).student.name, 'Corrected student');
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM record_amendments').get().n, 1);
  assert.equal((await call('/api/corrections/' + student.id, { method: 'POST', body })).status, 409);
  assert.equal((await call('/api/students/' + student.id, { method: 'PUT', body: { student, version: 2, action: 'Plan updated' } })).status, 403);
  assert.equal((await call('/api/corrections/' + student.id, { method: 'POST', body: { ...body, version: 2, patch: { school: schools[1] } } })).status, 400);
});
test('corrections require verified bound requests, admin scope and current versions even for shared identifiers', async () => {
  const { sql, call } = await setup('school_admin');
  const own = fixtures()[0], other = fixtures()[1];
  insert(sql, 'a', 'a1', own); insert(sql, 'a', 'a2', other); insert(sql, 'b', 'b1', { ...structuredClone(own), name: 'OTHER DISTRICT SECRET' });
  const body = { requestId: 'verified-correction', kind: 'fields', version: 1, patch: { name: 'Corrected own name' }, note: 'Verified correction' };
  assert.equal((await call('/api/corrections/' + own.id, { method: 'POST', body })).status, 409);
  await verifiedCorrection(call, own.id);
  assert.equal((await call('/api/corrections/' + other.id, { method: 'POST', body })).status, 404);
  assert.equal((await call('/api/corrections/' + own.id, { method: 'POST', body, headers: { Origin: 'https://evil.test' } })).status, 403);
  assert.equal((await call('/api/corrections/' + own.id, { method: 'POST', body })).status, 200);
  assert.equal(JSON.parse(sql.prepare("SELECT payload FROM students WHERE tenant_id='b'").get().payload).name, 'OTHER DISTRICT SECRET');
  sql.exec("UPDATE privacy_requests SET status='Closed'");
  assert.equal((await call('/api/corrections/' + own.id, { method: 'POST', body: { ...body, version: 2 } })).status, 409);
});
test('targeted evidence corrections honor student scope, explicit holds and other open requests', async () => {
  const { sql, call } = await setup(); const student = fixtures()[0]; insert(sql,'a','a1',student);
  const upload = await (await call(`/api/students/${student.id}/evidence`, { method: 'POST', body: evidenceFormFor(student, { requirement: '' }) })).json();
  const requestId = await verifiedCorrection(call, student.id);
  const body = { requestId, version: 1, kind: 'evidence', documentId: upload.document.id, operation: 'metadata', patch: { filename: 'corrected.pdf', note: 'Corrected reference note' }, note: 'Verified file correction' };
  let r = await call('/api/corrections/' + student.id, { method: 'POST', body });
  assert.equal(r.status, 200, await r.clone().text());
  assert.equal(sql.prepare('SELECT filename FROM evidence_documents').get().filename,'corrected.pdf');
  assert.equal((await call('/api/corrections/' + student.id, { method: 'POST', body: { ...body, version: 2, documentId: 'known-other-district-document' } })).status,404);
  const remove = { ...body, version: 2, operation: 'remove', confirm: true };
  await call('/api/holds/' + student.id, { method:'POST',body:{action:'place',reason:'Preserve pending review'} });
  assert.equal((await call('/api/corrections/' + student.id, {method:'POST',body:remove})).status,409);
  await call('/api/holds/' + student.id, { method:'POST',body:{action:'release',reason:'Preservation resolved'} });
  await call('/api/privacy',{method:'POST',body:{request:{id:'access',student_id:student.id,type:'Access',received:'2026-11-30',requester:'Parent',status:'Identity review'}}});
  assert.equal((await call('/api/corrections/' + student.id, {method:'POST',body:remove})).status,409);
  sql.exec("UPDATE privacy_requests SET status='Closed' WHERE id='access'");
  assert.equal((await call('/api/corrections/' + student.id, {method:'POST',body:remove})).status,200);
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM evidence_chunks').get().n,0);
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM evidence_documents').get().n,0);
});
test('corrected evidence copies are request-bound and available after billing or licensing ends', async () => {
  const {sql,call,env}=await setup();const student=fixtures()[0];insert(sql,'a','a1',student);
  const original=await (await call(`/api/students/${student.id}/evidence`,{method:'POST',body:evidenceFormFor(student,{requirement:''})})).json();
  await verifiedCorrection(call,student.id);
  sql.exec("UPDATE tenants SET edition='hosted',billing_status='canceled',paid_until=0 WHERE id='a'");env.DISTRICT_LICENSE_MODE='required';
  const form=()=>{const f=evidenceFormFor(student,{requirement:''});f.append('request_id','verified-correction');f.append('version','1');f.append('replacement_for',original.document.id);f.append('correction_note','Verified factual correction supplied in a revised original');return f;};
  const wrong=form();wrong.set('replacement_for','known-other-student-file');
  assert.equal((await call(`/api/corrections/${student.id}/evidence`,{method:'POST',body:wrong})).status,404);
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM evidence_documents').get().n,1);
  const result=await call(`/api/corrections/${student.id}/evidence`,{method:'POST',body:form()});assert.equal(result.status,201,await result.clone().text());
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM evidence_documents').get().n,2);
  assert.equal(sql.prepare('SELECT kind FROM record_amendments').get().kind,'evidence:corrected-copy');
  assert.equal((await call(`/api/corrections/${student.id}/evidence`,{method:'POST',body:form()})).status,409);
  assert.equal((await call(`/api/students/${student.id}/evidence`,{method:'POST',body:evidenceFormFor(student)})).status,403);
});
test('verified worksheet removal clears obsolete content from stored history and records the decision', async () => {
  const { sql, call } = await setup(); const student = fixtures()[0];
  const activity = newLearningActivity(findResource('career-conversation'),{id:'mistaken-worksheet',date:'2026-11-30',owner:student.owner});
  activity.responses[Object.keys(activity.responses)[0]]='MISTAKEN SENSITIVE RESPONSE';
  student.learningActivities=[activity]; insert(sql,'a','a1',student);
  sql.prepare('INSERT INTO student_versions(tenant_id,student_id,version,payload) VALUES(?,?,?,?)').run('a',student.id,1,JSON.stringify(student));
  await verifiedCorrection(call,student.id);
  const res=await call('/api/corrections/'+student.id,{method:'POST',body:{requestId:'verified-correction',kind:'worksheet',activityId:activity.id,operation:'remove',confirm:true,version:1,note:'Wrong worksheet recorded; removal approved'}});
  assert.equal(res.status,200,await res.clone().text());
  for(const row of sql.prepare('SELECT payload FROM student_versions').all()) assert.ok(!row.payload.includes('MISTAKEN SENSITIVE RESPONSE'));
  assert.equal(sql.prepare('SELECT kind FROM record_amendments').get().kind,'worksheet:remove');
});
test('approved deletion minimizes active audit/tombstone data, prevents reuse and needs a stable production key',async()=>{
  const {sql,call,env}=await setup(); const student=fixtures()[0];insert(sql,'a','a1',student);
  await call('/api/students');
  const body={reason:'Approved destruction for '+student.name,confirm:true,confirmName:student.name};
  env.DISTRICT_LICENSE_MODE='required';
  assert.equal((await call('/api/records/'+student.id,{method:'DELETE',body})).status,503);
  env.DELETION_HMAC_KEY='stable-deletion-secret-for-test-'.repeat(3);
  const deleted=await call('/api/records/'+student.id,{method:'DELETE',body}); assert.equal(deleted.status,200);
  const tombstone=sql.prepare('SELECT * FROM deletion_tombstones').get();assert.match(tombstone.student_id,/^hmac:[a-f0-9]{64}$/);assert.equal(tombstone.reason,'approved-district-destruction');
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM audit_events WHERE student_id IS NOT NULL').get().n,0);
  env.DISTRICT_LICENSE_MODE='evaluation';
  assert.equal((await call('/api/students',{method:'POST',body:{student:emptyStudent(student)}})).status,409);
  sql.prepare('INSERT INTO deletion_tombstones(id,tenant_id,student_id,actor_id,reason) VALUES(?,?,?,?,?)').run('legacy','a','old-student-id','admin','Old sensitive reason');
  const minimized=await call('/api/privacy/minimize-deletions',{method:'POST',body:{}});assert.equal(minimized.status,200);
  assert.ok(!JSON.stringify(sql.prepare('SELECT * FROM deletion_tombstones').all()).includes('Old sensitive reason'));
});
test('service retrieval mode blocks ordinary processing while keeping corrections and scoped retrieval',async()=>{
  const {sql,call}=await setup();const student=fixtures()[0];insert(sql,'a','a1',student);await verifiedCorrection(call,student.id);
  const result=await call('/api/account/lifecycle',{method:'PUT',body:{state:'retrieval',version:0,endedAt:'2026-11-30',retrievalUntil:'2026-12-30',destructionDue:'2027-01-29',authorityReference:'Fictional signed district agreement'}});assert.equal(result.status,200,await result.clone().text());
  assert.equal((await call('/api/students')).status,403);assert.equal((await call('/api/recovery')).status,200);
  assert.equal((await call('/api/corrections/'+student.id,{method:'POST',body:{kind:'fields',requestId:'verified-correction',version:1,patch:{name:'Corrected after termination'},note:'Verified correction'}})).status,200);
  const bootstrap=await (await call('/api/bootstrap')).json();assert.equal(bootstrap.entitled,false);
});
test('logout returns only a fixed Access logout destination when school SSO is configured',async()=>{
  const {call,env}=await setup();
  assert.equal((await (await call('/auth/logout',{method:'POST',body:{}})).json()).logoutUrl,'/login');
  env.ACCESS_TEAM_DOMAIN='test.cloudflareaccess.com';env.ACCESS_AUD='audience';
  const result=await call('/auth/logout',{method:'POST',body:{returnTo:'https://evil.test'}});
  assert.equal(result.status,200);assert.equal((await result.json()).logoutUrl,'/cdn-cgi/access/logout?returnTo='+encodeURIComponent(origin+'/login'));
});
test("worksheet edits, handwritten uploads and shared artifacts stay scoped to the student, year and district", async () => {
  const { sql, call } = await setup();
  const student = fixtures()[0], resource = findResource("career-conversation");
  insert(sql, "a", "a1", student);
  insert(sql, "b", "b1", { ...structuredClone(student), name: "OTHER-DISTRICT", school: "Other District High" });
  const activity = newLearningActivity(resource, { id: "worksheet-1", date: "2026-11-30", owner: student.owner });
  activity.responses[findResource(activity.resourceId,activity.resourceVersion).questions[0].id] = "The student described a practical interest in repairing equipment.";
  activity.status = "Recorded"; activity.reference = "Worksheet responses in this portfolio"; activity.evidenceDate = activity.date;
  student.learningActivities = [activity];
  const save = async (value, version, action = "Learning activity saved") => call(`/api/students/${student.id}`, { method: "PUT", body: { student: value, version, action } });
  let response = await save(student, 1);
  assert.equal(response.status, 200, await response.clone().text());
  let saved = (await response.json()).student;
  assert.equal(saved.learningActivities[0].resourceVersion, resource.version);
  assert.ok(!JSON.parse(sql.prepare("SELECT payload FROM students WHERE tenant_id='b'").get().payload).learningActivities);
  saved.learningActivities[0].reviews.SA1.status = "Supports this element";
  saved.learningActivities[0].reviews.SA1.reason = "The reflection names an interest and explains a reason for exploring it.";
  saved.learningActivities[0].reviews.SA1.reviewer = "FORGED";
  response = await save(saved, 2, "Learning evidence reviewed");
  assert.equal(response.status, 200, await response.clone().text());
  saved = (await response.json()).student;
  assert.equal(saved.learningActivities[0].reviews.SA1.reviewer, "Administrator");
  assert.equal(saved.learningActivities[0].reviews.PA1.status, "Needs review");
  const uploadForm = evidenceFormFor(saved, { requirement: "" }); uploadForm.append("activity_id", "worksheet-1");
  response = await call(`/api/students/${student.id}/evidence`, { method: "POST", body: uploadForm });
  assert.equal(response.status, 201, await response.clone().text());
  const upload = await response.json(); saved = upload.student;
  assert.ok(saved.learningActivities[0].documentIds.includes(upload.document.id));
  assert.equal(saved.learningActivities[0].reviews.SA1.status, "Needs review");
  assert.equal(saved.learningActivities[0].revision, 2);
  // A second claim can reuse the same immutable upload without copying it.
  const another = newLearningActivity(findResource("employability-practice"), { id: "worksheet-2", date: activity.date, owner: student.owner });
  another.documentIds = [upload.document.id]; saved.learningActivities.push(another);
  response = await save(saved, saved.version);
  assert.equal(response.status, 200, await response.clone().text());
  saved = (await response.json()).student;
  const bad = structuredClone(saved); bad.learningActivities[1].documentIds = ["known-document-in-another-district"];
  sql.prepare("INSERT INTO evidence_documents(id,tenant_id,student_id,requirement_id,academic_year,filename,content_type,byte_size,sha256,note,uploaded_by,uploader_name,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)").run("known-document-in-another-district", "b", student.id, null, student.year, "PRIVATE.pdf", "application/pdf", 5, "hash", "", "other", "Other", "2026-11-30");
  response = await save(bad, saved.version);
  assert.equal(response.status, 400);
  assert.ok(!(await response.text()).includes("PRIVATE.pdf"));
  const otherSchool = { ...fixtures()[1], school: schools[1] }; insert(sql, "a", "a2", otherSchool);
  sql.exec("UPDATE memberships SET role='school_admin',school_id='a1' WHERE id='admin'");
  assert.equal((await call(`/api/students/${otherSchool.id}`, { method: "PUT", body: { student: { ...otherSchool, learningActivities: [another] }, version: 1, action: "Learning activity saved" } })).status, 404);
  const wrongActivity = evidenceFormFor(saved, { requirement: "" }); wrongActivity.append("activity_id", "another-students-worksheet");
  assert.equal((await call(`/api/students/${student.id}/evidence`, { method: "POST", body: wrongActivity })).status, 400);
  const stale = structuredClone(saved); stale.learningActivities[0].documentIds = [upload.document.id];
  sql.prepare("UPDATE evidence_documents SET academic_year='2025–26' WHERE tenant_id='a' AND id=?").run(upload.document.id);
  assert.equal((await save(stale, saved.version)).status, 400);
  assert.ok(sql.prepare("SELECT COUNT(*) n FROM student_versions WHERE tenant_id='a'").get().n >= 4);
});

test("worksheet exports require the current student's selected record and staff-approved student responses", async () => {
  const { sql, call } = await setup();
  const student = fixtures()[0], resource = findResource("self-advocacy");
  const activity = newLearningActivity(resource, { id: "private-worksheet", date: "2026-11-30", owner: student.owner });
  activity.responses[findResource(activity.resourceId,activity.resourceVersion).questions[0].id] = "PRIVATE-WORKSHEET-RESPONSE";
  student.learningActivities = [activity]; insert(sql, "a", "a1", student);
  const body = { audience: "student", documentType: "resource", mode: "completed", resourceId: resource.id, resourceVersion: resource.version, activityId: activity.id, recipient: "Verified student", purpose: "Planning meeting", basis: "parent_eligible", verified: true };
  assert.equal((await call(`/api/exports/${student.id}`, { method: "POST", body })).status, 400);
  const blank = await call(`/api/exports/${student.id}`, { method: "POST", body: { ...body, mode: "blank" } });
  assert.equal(blank.status, 200); assert.ok(!(await blank.text()).includes("PRIVATE-WORKSHEET-RESPONSE"));
  student.learningActivities[0].shareResponses = true;
  sql.prepare("UPDATE students SET payload=? WHERE tenant_id='a' AND id=?").run(JSON.stringify(student), student.id);
  const output = await call(`/api/exports/${student.id}`, { method: "POST", body });
  assert.equal(output.status, 200); assert.match((await output.json()).html, /PRIVATE-WORKSHEET-RESPONSE/);
  assert.equal((await call(`/api/exports/${student.id}`, { method: "POST", body: { ...body, activityId: "unknown" } })).status, 400);
});
test("only district administrators can save reminder policy; versions, schools and audits are district scoped", async () => {
  const { sql, call } = await setup();
  const initial = await (await call("/api/account")).json();
  assert.equal(initial.reminders.everyWeeks, 0);
  assert.deepEqual(initial.reminders.criticalDays, []);
  assert.equal(initial.reminders.configured, false);
  const body = { ...defaultReminders(), everyWeeks: 1, criticalDays: [7, 1],
    recipients: [{ name: "Assigned counselor", email: "staff@school.example", schoolId: "a1" }] };
  const save = (value) => call("/api/account/reminders", { method: "PUT", body: value });
  assert.equal((await save({ ...body, version: 7 })).status, 409);
  for (const invalid of [
    { ...body, everyWeeks: 3 }, { ...body, timeZone: "Unknown/Zone" }, { ...body, criticalDays: [2] },
    { ...body, tenantId: "b" }, { ...body, recipients: [] },
    { ...body, recipients: [{ ...body.recipients[0], schoolId: "b1" }] },
    { ...body, recipients: [{ ...body.recipients[0], email: "a@example.org\r\nBcc: other@example.org" }] },
    { ...body, recipients: [...body.recipients, ...body.recipients] },
  ]) assert.equal((await save(invalid)).status, 400, JSON.stringify(invalid));
  const saved = await save(body);
  assert.equal(saved.status, 200);
  const account = await saved.json();
  assert.equal(account.ai.mode, "none");
  assert.equal(account.reminders.version, 1);
  assert.deepEqual(account.reminders.recipients, body.recipients);
  assert.equal((await save(body)).status, 409);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM reminder_settings WHERE tenant_id='b'").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM audit_events WHERE action='Assigned staff reminder settings changed'").get().n, 1);
  assert.equal((await (await call("/api/bootstrap")).json()).account.reminders.everyWeeks, 1);
  assert.equal((await save({ ...body, version: 1 })).status, 200);
  const foreignOrigin = await call("/api/account/reminders", { method: "PUT", body: { ...body, version: 2 }, headers: { Origin: "https://evil.test" } });
  assert.equal(foreignOrigin.status, 403);
  sql.prepare("UPDATE memberships SET role='school_admin',school_id='a1' WHERE id='admin'").run();
  const view = await (await call("/api/account")).json();
  assert.equal(view.canManage, false);
  assert.equal(view.reminders.everyWeeks, 1);
  assert.equal(view.reminders.recipients, undefined);
  assert.equal(view.reminders.schools, undefined);
  assert.equal((await save({ ...body, version: 2 })).status, 403);
  assert.equal((await call("/api/account/reminders", { method: "PUT", body, headers: { Cookie: "" } })).status, 401);
});
test("unauthenticated requests, forged headers, CSRF and malformed bodies fail closed", async () => {
  const { call } = await setup();
  assert.equal(
    (
      await call("/api/students", {
        headers: {
          Cookie: "",
          "Cf-Access-Authenticated-User-Email": "admin@example.org",
        },
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await call("/api/students", {
        method: "POST",
        body: {},
        headers: { Origin: "https://evil.test" },
      })
    ).status,
    403,
  );
  assert.equal(
    (await call("/api/students", { method: "POST", body: {} })).status,
    400,
  );
});
test("district isolation applies to reads, writes, exports and privacy requests", async () => {
  const { sql, call } = await setup();
  const a = fixtures()[0],
    b = { ...fixtures()[1], school: "Other District High" };
  insert(sql, "a", "a1", a);
  insert(sql, "b", "b1", b);
  const r = await (await call("/api/students")).json();
  assert.deepEqual(
    r.students.map((s) => s.id),
    [a.id],
  );
  assert.equal(
    (
      await call("/api/students/" + b.id, {
        method: "PUT",
        body: { student: b, version: 1, action: "Plan updated" },
      })
    ).status,
    404,
  );
  assert.equal(
    (await call("/api/exports/" + b.id, { method: "POST", body: {} })).status,
    404,
  );
  assert.equal(
    (
      await call("/api/privacy", {
        method: "POST",
        body: {
          request: {
            id: "r",
            student_id: b.id,
            type: "Access",
            status: "Identity review",
          },
        },
      })
    ).status,
    404,
  );
});
test("school administrator cannot access or move records across schools", async () => {
  const { sql, call } = await setup("school_admin");
  const a = fixtures()[0],
    b = fixtures()[1];
  insert(sql, "a", "a1", a);
  insert(sql, "a", "a2", b);
  assert.equal((await (await call("/api/students")).json()).students.length, 1);
  assert.equal(
    (
      await call("/api/students/" + b.id, {
        method: "PUT",
        body: { student: b, version: 1, action: "Plan updated" },
      })
    ).status,
    404,
  );
  const moved = { ...a, school: schools[1] };
  assert.equal(
    (
      await call("/api/students/" + a.id, {
        method: "PUT",
        body: { student: moved, version: 1, action: "Plan updated" },
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await call("/api/billing/checkout", {
        method: "POST",
        body: { quantity: 1 },
      })
    ).status,
    403,
  );
});
test("optimistic writes preserve prior versions and audit only successful updates", async () => {
  const { sql, call } = await setup();
  const s = fixtures()[0];
  insert(sql, "a", "a1", s);
  const next = { ...s, goal: "A revised plan" };
  let r = await call("/api/students/" + s.id, {
    method: "PUT",
    body: { student: next, version: 1, action: "Plan updated" },
  });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).student.reviews.career.status, "pending");
  assert.equal(
    sql.prepare("SELECT COUNT(*) AS n FROM student_versions").get().n,
    1,
  );
  assert.equal(
    (
      await call("/api/students/" + s.id, {
        method: "PUT",
        body: { student: next, version: 1, action: "Plan updated" },
      })
    ).status,
    409,
  );
  assert.equal(
    sql
      .prepare(
        "SELECT COUNT(*) AS n FROM audit_events WHERE action='Plan updated'",
      )
      .get().n,
    1,
  );
});
test("tier reviews require explicit approval, capture authenticated provenance and retain successful decisions only", async () => {
  const { sql, call } = await setup();
  const s = fixtures()[0];
  insert(sql, "a", "a1", s);
  const decision = { ...s, tier: 2, tierReason: "Additional pathway advising requested", tierStudentInput: "Student requested a small-group check-in", tierReview: "2026-12-15", tierReviewedBy: "Forged reviewer", tierReviewedAt: "2000-01-01T00:00:00Z" };
  const save = (student, action = "Support tier reviewed", version = 1) => call("/api/students/" + s.id, { method: "PUT", body: { student, action, version } });
  assert.equal((await save(decision, "Plan updated")).status, 400);
  for (const key of ["tierReason", "tierStudentInput", "tierReview"])
    assert.equal((await save({ ...decision, [key]: " " })).status, 400, key);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM audit_events").get().n, 0);
  const response = await save(decision);
  assert.equal(response.status, 200, await response.clone().text());
  const saved = (await response.json()).student;
  assert.equal(saved.tierReviewedBy, "Administrator");
  assert.ok(Date.now() - Date.parse(saved.tierReviewedAt) < 10000);
  assert.equal(saved.tierStudentInput, decision.tierStudentInput);
  const event = sql.prepare("SELECT * FROM audit_events").get();
  assert.equal(event.action, "Support tier reviewed: Tier 1 → Tier 2");
  assert.equal(event.actor_id, "admin");
  assert.equal(event.tenant_id, "a");
  assert.equal(event.student_id, s.id);
  assert.equal((await save(decision)).status, 409);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM audit_events").get().n, 1);
  const retained = await save(saved, "Support tier reviewed", 2);
  assert.equal(retained.status, 200);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM audit_events WHERE action='Support tier reviewed: Tier 2 retained'").get().n, 1);
  const latest = (await retained.json()).student;
  const unrelated = await save({ ...latest, nextStep: "Continue advising", tierReviewedBy: "Forged", tierReviewedAt: "2000-01-01" }, "Plan updated", 3);
  assert.equal(unrelated.status, 200);
  const unchanged = (await unrelated.json()).student;
  assert.equal(unchanged.tierReviewedBy, latest.tierReviewedBy);
  assert.equal(unchanged.tierReviewedAt, latest.tierReviewedAt);
  const history = sql.prepare("SELECT payload FROM student_versions WHERE student_id=? AND version=2").get(s.id);
  assert.equal(JSON.parse(history.payload).tierStudentInput, decision.tierStudentInput);
});

test("tier review updates remain school and district scoped, including shared student IDs", async () => {
  const { sql, call } = await setup("school_admin");
  const s = fixtures()[0];
  insert(sql, "a", "a1", s);
  insert(sql, "b", "b1", { ...s, school: "Other District High", tier: 3 });
  const otherSchool = { ...fixtures()[1], school: schools[1] };
  insert(sql, "a", "a2", otherSchool);
  const decision = { ...s, tier: 2, tierReason: "Advising requested", tierStudentInput: "Input pending; counselor will meet with student next week", tierReview: "2026-12-15" };
  const update = (id, student) => call("/api/students/" + id, { method: "PUT", body: { student, action: "Support tier reviewed", version: 1 } });
  assert.equal((await update(otherSchool.id, { ...decision, id: otherSchool.id })).status, 404);
  assert.equal((await update(s.id, decision)).status, 200);
  assert.equal(JSON.parse(sql.prepare("SELECT payload FROM students WHERE tenant_id='b' AND id=?").get(s.id).payload).tier, 3);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM audit_events WHERE tenant_id='b'").get().n, 0);
});

test("new targeted portfolios require a staff decision and cannot forge review provenance", async () => {
  const { call } = await setup();
  const student = { ...emptyStudent({ id: "new-tier", name: "Student", school: schools[0], grade: 10, owner: "Administrator" }), tier: 2 };
  const create = (s) => call("/api/students", { method: "POST", body: { student: s } });
  assert.equal((await create(student)).status, 400);
  const response = await create({ ...student, tierStudentInput: "Student requested advising", tierReview: "2026-12-15", tierReviewedBy: "Forged" });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).student.tierReviewedBy, "Administrator");
});

test("requirement completion dates persist only within authorized student scope", async () => {
  const { sql, call } = await setup("school_admin");
  const s = fixtures()[0];
  const other = structuredClone(s);
  other.school = "Other District High";
  other.reviews.career.due = "2027-01-01";
  insert(sql, "a", "a1", s);
  insert(sql, "b", "b1", other); // Same student ID in a separate district.
  s.reviews.career.due = "2026-11-30";
  s.reviews.career.reason = "Staff checked the recorded exploration, written goal and yearly benchmark.";
  const response = await call("/api/students/" + s.id, {
    method: "PUT", body: { student: s, version: 1, action: "Evidence decision: career" },
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).student.reviews.career.due, "2026-11-30");
  const roster = await (await call("/api/students")).json();
  assert.equal(roster.students.length, 1);
  assert.equal(roster.students[0].reviews.career.due, "2026-11-30");
  assert.equal(JSON.parse(sql.prepare("SELECT payload FROM students WHERE tenant_id='b' AND id=?").get(s.id).payload).reviews.career.due, "2027-01-01");
  s.reviews.career.due = "not-a-date";
  assert.throws(() => validateStudent(s), /date/i);
  delete s.reviews.career.due;
  assert.equal(validateStudent(s).reviews.career.due, "");
});
test("review decisions require evidence and reasoned conditional exclusions", () => {
  const s = fixtures()[0];
  s.reviews.arts.status = "not_applicable";
  s.reviews.arts.reason = "Not offered at school";
  assert.throws(() => validateStudent(s), /applicability/);
  s.reviews.arts.status = "reviewed";
  s.reviews.arts.reference = "";
  assert.throws(() => validateStudent(s), /location/);
  const a = emptyStudent({
    id: "x",
    name: "Name",
    school: "School",
    owner: "Owner",
    grade: 9,
  });
  assert.equal(coverage(a).done, 0);
  a.reviews.wbl.status = "not_applicable";
  a.reviews.wbl.reason = "Not a funded WBL course";
  assert.equal(coverage(a).total, 15);
});
test("student-facing summaries escape text and omit restricted fields", () => {
  const s = fixtures()[0];
  s.name = "<script>alert(1)</script>";
  s.tierReason = "PRIVATE-TIER-RATIONALE";
  s.tierStudentInput = "PRIVATE-TIER-PARTICIPATION";
  s.reviews.career.reason = "PRIVATE-REVIEW-NOTE";
  s.supports = [{ progress: "PRIVATE-SUPPORT-NOTE" }];
  const doc = exportStudent(s).html;
  assert.ok(doc.includes("&lt;script&gt;"));
  assert.ok(!doc.includes("<script>"));
  assert.ok(!doc.includes("PRIVATE-"));
  assert.ok(!doc.includes("Evidence location index"));
  assert.ok(
    exportStudent(s, { audience: "transfer" }).html.includes(
      "Evidence location index",
    ),
  );
});
test("exports are recorded and remain available after a subscription lapses", async () => {
  const { sql, call } = await setup();
  const s = fixtures()[0];
  insert(sql, "a", "a1", s);
  sql.exec(
    "UPDATE tenants SET edition='hosted',billing_status='canceled' WHERE id='a'",
  );
  assert.equal((await call("/api/students")).status, 402);
  assert.equal((await call("/api/recovery")).status, 200);
  const r = await call("/api/exports/" + s.id, {
    method: "POST",
    body: {
      audience: "student",
      recipient: "Verified parent",
      purpose: "Access request",
      basis: "parent_eligible",
      verified: true,
    },
  });
  assert.equal(r.status, 200);
  assert.equal(
    sql.prepare("SELECT COUNT(*) AS n FROM disclosure_records").get().n,
    1,
  );
  assert.equal(
    (
      await call("/api/exports/" + s.id, {
        method: "POST",
        body: { audience: "student" },
      })
    ).status,
    400,
  );
});
test("operator access is explicitly enabled, rate limited and revoked on key rotation", async () => {
  const { env, call, sid, sql } = await setup();
  assert.equal(
    (
      await call("/auth/bootstrap", {
        method: "POST",
        body: { token: env.BOOTSTRAP_TOKEN },
      })
    ).status,
    200,
  );
  env.BOOTSTRAP_TOKEN = "b".repeat(64);
  assert.equal((await call("/api/bootstrap")).status, 401);
  env.ENABLE_BOOTSTRAP = "false";
  assert.equal(
    (
      await call("/auth/bootstrap", {
        method: "POST",
        body: { token: env.BOOTSTRAP_TOKEN },
      })
    ).status,
    503,
  );
  env.ENABLE_BOOTSTRAP = "true";
  for (let i = 0; i < 8; i++)
    await call("/auth/bootstrap", { method: "POST", body: { token: "wrong" } });
  assert.equal(
    (
      await call("/auth/bootstrap", {
        method: "POST",
        body: { token: env.BOOTSTRAP_TOKEN },
      })
    ).status,
    429,
  );
  assert.ok(
    !JSON.stringify(sql.prepare("SELECT * FROM sessions").all()).includes(sid),
  );
});
test("privacy access deadlines are server-calculated and scoped", async () => {
  const { sql, call } = await setup();
  const s = fixtures()[0];
  insert(sql, "a", "a1", s);
  const r = await call("/api/privacy", {
    method: "POST",
    body: {
      request: {
        id: "req1",
        student_id: s.id,
        type: "Access",
        received: "2026-11-18",
        due: "2099-01-01",
        requester: "Eligible student",
        status: "Identity review",
        note: "Verify ID.",
      },
    },
  });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).requests[0].due, "2027-01-02");
});
test("seat capacity is enforced on record creation, self-hosted edition bypasses billing", async () => {
  const { sql, call } = await setup();
  sql.exec(
    `UPDATE tenants SET edition='hosted',billing_status='active',licensed_students=1,paid_until=${now() + 10000} WHERE id='a'`,
  );
  const make = (id) =>
    emptyStudent({
      id,
      name: id,
      school: schools[0],
      owner: "Owner",
      grade: 9,
    });
  assert.equal(
    (
      await call("/api/students", {
        method: "POST",
        body: { student: make("new1") },
      })
    ).status,
    201,
  );
  assert.equal(
    (
      await call("/api/students", {
        method: "POST",
        body: { student: make("new2") },
      })
    ).status,
    402,
  );
  assert.ok(entitled({ edition: "self_hosted" }));
});

test("Access JWT verifies signature, audience, expiry and application token type", async () => {
  const keys = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"],
  );
  const jwk = await crypto.subtle.exportKey("jwk", keys.publicKey);
  jwk.kid = "test";
  const env = {
    ACCESS_TEAM_DOMAIN: "school.cloudflareaccess.com",
    ACCESS_AUD: "audience",
  };
  const b64 = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
  const make = async (overrides) => {
    const first =
      b64({ alg: "RS256", kid: "test" }) +
      "." +
      b64({
        iss: "https://school.cloudflareaccess.com",
        aud: ["audience"],
        exp: now() + 60,
        iat: now(),
        type: "app",
        sub: "user-1",
        email: "a@example.test",
        ...overrides,
      });
    return (
      first +
      "." +
      Buffer.from(
        await crypto.subtle.sign(
          "RSASSA-PKCS1-v1_5",
          keys.privateKey,
          new TextEncoder().encode(first),
        ),
      ).toString("base64url")
    );
  };
  const fetcher = async () => new Response(JSON.stringify({ keys: [jwk] }));
  assert.equal(
    (await verifyAccessJWT(await make({}), env, fetcher)).sub,
    "user-1",
  );
  for (const changes of [
    { aud: ["other"] },
    { exp: now() - 1 },
    { type: "org" },
    { iss: "https://evil.test" },
  ])
    await assert.rejects(() =>
      make(changes).then((jwt) => verifyAccessJWT(jwt, env, fetcher)),
    );
  const good = await make({});
  await assert.rejects(() =>
    verifyAccessJWT(good.slice(0, -5) + "aaaaa", env, fetcher),
  );
});
test("assets include security headers and cannot serve arbitrary repository files", async () => {
  const r = await route(
    new Request(origin + "/"),
    {},
    { "/index.html": { body: "Home", type: "text/html" } },
  );
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("Cache-Control"), "private, no-store");
  assert.ok(
    r.headers.get("Content-Security-Policy").includes("frame-ancestors 'none'"),
  );
  assert.equal(
    (await route(new Request(origin + "/.dev.vars"), {}, {})).status,
    404,
  );
});
test("future financial-aid practice applies only to graduating students from 2027–28", () => {
  const s = fixtures()[3];
  assert.ok(!applicableRequirements(s).some((r) => r.id === "aidPractice"));
  s.year = "2027–28";
  assert.ok(applicableRequirements(s).some((r) => r.id === "aidPractice"));
  s.grade = 11;
  assert.ok(!applicableRequirements(s).some((r) => r.id === "aidPractice"));
});
test("record deletion respects holds and requests, removes history, and prevents ID reuse", async () => {
  const { sql, call } = await setup();
  const s = fixtures()[0];
  insert(sql, "a", "a1", s);
  const purge = () =>
    call("/api/records/" + s.id, {
      method: "DELETE",
      body: {
        reason: "Approved test retention schedule",
        confirmName: s.name,
        confirm: true,
      },
    });
  assert.equal(
    (
      await call("/api/holds/" + s.id, {
        method: "POST",
        body: { action: "place", reason: "Records hold for review" },
      })
    ).status,
    200,
  );
  assert.equal((await purge()).status, 409);
  await call("/api/holds/" + s.id, {
    method: "POST",
    body: { action: "release", reason: "Review finished" },
  });
  await call("/api/privacy", {
    method: "POST",
    body: {
      request: {
        id: "holdreq",
        student_id: s.id,
        type: "Access",
        received: "2026-11-18",
        requester: "Parent",
        status: "Identity review",
      },
    },
  });
  assert.equal((await purge()).status, 409);
  sql.exec("UPDATE privacy_requests SET status='Closed'");
  assert.equal((await purge()).status, 200);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM students").get().n, 0);
  assert.equal(
    sql.prepare("SELECT COUNT(*) AS n FROM deletion_tombstones").get().n,
    1,
  );
  assert.equal(
    (await call("/api/students", { method: "POST", body: { student: emptyStudent(s) } }))
      .status,
    409,
  );
});
test("full record retrieval includes version history without leaking another student", async () => {
  const { sql, call } = await setup();
  const s = fixtures()[0];
  s.reviews.career.reason = "A staff review note";
  insert(sql, "a", "a1", s);
  const r = await call("/api/exports/" + s.id, {
    method: "POST",
    body: {
      audience: "record",
      recipient: "School records officer",
      purpose: "Review access request",
      basis: "school_official",
      verified: true,
    },
  });
  assert.equal(r.status, 200);
  const out = await r.json();
  assert.equal(out.format, "json");
  const packet = JSON.parse(out.html);
  assert.equal(packet.student.reviews.career.reason, "A staff review note");
  assert.equal(packet.student.id, s.id);
  assert.ok(Array.isArray(packet.versions));
});
test("initial setup is opt-in and requires the operator secret", async () => {
  const { env, call, sql } = await setup();
  env.BOOTSTRAP_MEMBERSHIP_ID = "new-admin";
  assert.equal(
    (
      await call("/auth/bootstrap", {
        method: "POST",
        body: { token: env.BOOTSTRAP_TOKEN },
      })
    ).status,
    403,
  );
  env.ALLOW_INITIAL_SETUP = "true";
  env.INITIAL_DISTRICT_NAME = "New district";
  env.INITIAL_SCHOOL_NAME = "New school";
  assert.equal(
    (
      await call("/auth/bootstrap", {
        method: "POST",
        body: { token: "wrong" },
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await call("/auth/bootstrap", {
        method: "POST",
        body: { token: env.BOOTSTRAP_TOKEN },
      })
    ).status,
    200,
  );
  assert.equal(
    sql.prepare("SELECT edition FROM tenants WHERE id='initial-district'").get()
      .edition,
    "self_hosted",
  );
});

test("year rollover retains history and requires a fresh review without accepting stale writes", async () => {
  const { sql, call } = await setup();
  const s = fixtures()[0];
  insert(sql, "a", "a1", s);
  sql
    .prepare(
      "INSERT INTO student_versions(tenant_id,student_id,version,payload) VALUES(?,?,?,?)",
    )
    .run("a", s.id, 1, JSON.stringify(s));
  const result = await call("/api/rollover/" + s.id, {
    method: "POST",
    body: { year: "2027–28", version: 1, confirm: true },
  });
  assert.equal(result.status, 200);
  const next = (await result.json()).student;
  assert.equal(next.year, "2027–28");
  assert.equal(next.annualDate, "");
  assert.equal(next.wbl, null);
  assert.ok(Object.values(next.reviews).every((v) => v.status !== "reviewed"));
  const old = await (await call("/api/history/" + s.id + "?version=1")).json();
  assert.equal(old.student.year, "2026–27");
  assert.equal(
    (
      await call("/api/rollover/" + s.id, {
        method: "POST",
        body: { year: "2028–29", version: 1, confirm: true },
      })
    ).status,
    409,
  );
  assert.equal(
    sql.prepare("SELECT COUNT(*) AS n FROM student_versions").get().n,
    2,
  );
});


test("account defaults to No AI; mode updates are district scoped, versioned and audited", async () => {
  const { sql, call } = await setup();
  const initial = await (await call("/api/account")).json();
  assert.equal(initial.ai.mode, "none");
  assert.equal(initial.ai.version, 0);
  assert.equal(initial.canManage, true);
  assert.equal((await call("/api/ai/questions", { method: "POST", body: { field: "goal", version: 0 } })).status, 403);
  const save = (body) => call("/api/account", { method: "PUT", body });
  assert.equal((await save({ mode: "full", version: 0 })).status, 400);
  assert.equal((await save({ mode: "invented", version: 0 })).status, 400);
  assert.equal((await save({ mode: "safe", version: 7 })).status, 409);
  let result = await save({ mode: "safe", version: 0 });
  assert.equal(result.status, 200);
  assert.equal((await result.json()).ai.version, 1);
  assert.equal((await save({ mode: "full", version: 0, externalConsent: true })).status, 409);
  result = await save({ mode: "none", version: 1 });
  assert.equal(result.status, 200);
  assert.equal((await result.json()).ai.version, 2);
  assert.equal((await (await call("/api/bootstrap")).json()).account.ai.mode, "none");
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM account_settings WHERE tenant_id='b'").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM audit_events WHERE action LIKE 'AI mode changed:%'").get().n, 2);
  assert.equal(sql.prepare("SELECT external_consent FROM account_settings WHERE tenant_id='a'").get().external_consent, 0);
});

test("school administrators can read policy but cannot view district billing or change policy", async () => {
  const { call } = await setup("school_admin");
  const account = await (await call("/api/account")).json();
  assert.equal(account.canManage, false);
  assert.equal(account.billing, null);
  assert.equal(account.ai.mode, "none");
  assert.equal((await call("/api/account", { method: "PUT", body: { mode: "safe", version: 0 } })).status, 403);
  assert.equal((await call("/api/billing/portal", { method: "POST", body: {} })).status, 403);
  assert.equal((await call("/api/account", { method: "PUT", body: { mode: "none", version: 0 }, headers: { Origin: "https://evil.test" } })).status, 403);
});

test("account and policy controls survive lapsed billing; inference still requires entitlement", async () => {
  const { sql, call } = await setup();
  sql.exec("UPDATE tenants SET edition='hosted', billing_status='canceled', licensed_students=175 WHERE id='a'");
  const account = await (await call("/api/account")).json();
  assert.equal(account.billing.status, "canceled");
  assert.equal(account.billing.licensedStudents, 175);
  assert.equal(account.billing.monthlyUnitCents * 175, 4375);
  assert.equal((await call("/api/account", { method: "PUT", body: { mode: "none", version: 0 } })).status, 200);
  assert.equal((await call("/api/ai/questions", { method: "POST", body: { field: "goal", version: 1 } })).status, 402);
  assert.equal((await call("/api/recovery")).status, 200);
});

test("Full AI sends only static feature metadata and rejects every narrative or identifier field", async () => {
  const { call, env } = await setup();
  env.FULL_AI_API_KEY = "provider-secret"; env.FULL_AI_MODEL = "configured-model";
  const original = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    return Response.json({ choices: [{ message: { content: "What would you like to explore?" } }] });
  };
  try {
    assert.equal((await call("/api/account", { method: "PUT", body: { mode: "full", version: 0, externalConsent: true } })).status, 200);
    for (const extra of ["student", "name", "studentId", "tenantId", "prompt", "messages", "answers", "url", "metadata"])
      assert.equal((await call("/api/ai/questions", { method: "POST", body: { field: "goal", version: 1, [extra]: "private student data" } })).status, 400, extra);
    for (const field of ["studentVoice", "__proto__", "constructor", "a student name", null])
      assert.equal((await call("/api/ai/questions", { method: "POST", body: { field, version: 1 } })).status, 400);
    assert.equal(requests.length, 0);
    const response = await call("/api/ai/questions", { method: "POST", body: { field: "goal", version: 1 } });
    assert.equal(response.status, 200);
    assert.match((await response.json()).suggestion, /explore/);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, "https://api.openai.com/v1/chat/completions");
    assert.deepEqual(Object.keys(requests[0].options.headers).sort(), ["Authorization", "Content-Type"]);
    assert.equal(requests[0].options.redirect, "manual");
    const body = JSON.parse(requests[0].options.body);
    assert.equal(body.store, false);
    assert.equal(body.model, "configured-model");
    assert.deepEqual(Object.keys(body).sort(), ["max_completion_tokens", "messages", "model", "store"]);
    assert.equal(body.messages[1].content, "Topic: exploring goals after high school. Return only the questions.");
    for (const secret of ["Administrator", "District A", "private student data", "__Host-icap", "provider-secret"])
      assert.ok(!requests[0].options.body.includes(secret));
  } finally { globalThis.fetch = original; }
});

test("Safe AI uses the private service only and never falls back externally, including on errors", async () => {
  const { call, env } = await setup();
  env.FULL_AI_API_KEY = "external-key"; env.FULL_AI_MODEL = "external-model";
  const original = globalThis.fetch;
  let external = 0, privateCalls = 0;
  globalThis.fetch = async () => { external++; throw Error("External calls forbidden"); };
  env.SAFE_AI = { fetch: async (request) => {
    privateCalls++;
    assert.equal(request.url, "https://safe-ai.internal/questions");
    assert.equal(request.headers.get("Cookie"), null);
    assert.equal(request.headers.get("Authorization"), null);
    const body = await request.json();
    assert.deepEqual(Object.keys(body).sort(), ["max_tokens", "messages"]);
    return Response.json({ choices: [{ message: { content: "What could be a next step?" } }] });
  } };
  try {
    await call("/api/account", { method: "PUT", body: { mode: "safe", version: 0 } });
    const invoke = () => call("/api/ai/questions", { method: "POST", body: { field: "nextStep", version: 1 } });
    assert.equal((await invoke()).status, 503, "binding alone does not declare verified isolation");
    assert.equal(privateCalls, 0);
    env.SAFE_AI_ISOLATION = "no-egress-v1";
    assert.equal((await invoke()).status, 200);
    assert.equal(privateCalls, 1);
    env.SAFE_AI.fetch = async () => { privateCalls++; throw Error("private failure"); };
    assert.equal((await invoke()).status, 503);
    assert.equal(external, 0);
  } finally { globalThis.fetch = original; }
});

test("turning off AI rejects stale requests and discards already running model results", async () => {
  const { call, env } = await setup();
  env.SAFE_AI_ISOLATION = "no-egress-v1";
  let finish, entered;
  const pending = new Promise((resolve) => { entered = resolve; });
  let calls = 0;
  env.SAFE_AI = { fetch: async () => {
    calls++; entered();
    return new Promise((resolve) => { finish = resolve; });
  } };
  await call("/api/account", { method: "PUT", body: { mode: "safe", version: 0 } });
  assert.equal((await call("/api/ai/questions", { method: "POST", body: { field: "goal", version: 0 } })).status, 409);
  const running = call("/api/ai/questions", { method: "POST", body: { field: "goal", version: 1 } });
  await pending;
  assert.equal((await call("/api/account", { method: "PUT", body: { mode: "none", version: 1 } })).status, 200);
  finish(Response.json({ choices: [{ message: { content: "Stale output" } }] }));
  assert.equal((await running).status, 403);
  assert.equal((await call("/api/ai/questions", { method: "POST", body: { field: "goal", version: 1 } })).status, 403);
  assert.equal(calls, 1);
  assert.equal((await call("/api/students")).status, 200);
});

test("AI requests are rate limited and malformed provider responses fail without touching records", async () => {
  const { call, env, sql } = await setup();
  env.SAFE_AI_ISOLATION = "no-egress-v1";
  let calls = 0;
  env.SAFE_AI = { fetch: async () => { calls++; return Response.json({ choices: [{ message: { content: "" } }] }); } };
  await call("/api/account", { method: "PUT", body: { mode: "safe", version: 0 } });
  const invoke = () => call("/api/ai/questions", { method: "POST", body: { field: "goal", version: 1 } });
  assert.equal((await invoke()).status, 502);
  sql.prepare("UPDATE rate_limits SET attempts=10 WHERE key LIKE 'ai:%'").run();
  assert.equal((await invoke()).status, 429);
  assert.equal(calls, 1);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM students").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM student_versions").get().n, 0);
});

test("Full AI search strips PII before provider egress and reconstructs aggregates on the server", async () => {
  const { call, env, sql } = await setup();
  const student = { ...fixtures()[0], name: "Jane Doe", id: "private_jane", goal: "Private health and family notes", tier: 3 };
  insert(sql, "a", "a1", student);
  insert(sql, "b", "b1", { ...fixtures()[1], name: "Other District Student", tier: 3 });
  env.FULL_AI_API_KEY = "provider-secret"; env.FULL_AI_MODEL = "configured-model";
  const original = globalThis.fetch;
  const outbound = [];
  globalThis.fetch = async (url, options) => { outbound.push({ url, options }); return Response.json({ choices: [{ message: { content: "Review the portfolio and recorded next steps." } }] }); };
  try {
    await call("/api/account", { method: "PUT", body: { mode: "full", version: 0, externalConsent: true } });
    const search = (query, extra = {}) => call("/api/ai/search", { method: "POST", body: { query, version: 1, ...extra } });
    assert.equal((await search("Tell me everything about Jane Doe", { context: "injected" })).status, 400);
    const response = await search("Tell me everything about Jane Doe. Contact jane@example.test or 303-555-0123.");
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.match(result.facts, /Jane Doe/);
    assert.match(result.facts, /Private health/);
    assert.equal(result.matches[0].id, student.id);
    assert.deepEqual(result.aliases, [{ label: "Student 001", id: student.id }]);
    assert.equal(JSON.parse(JSON.parse(outbound[0].options.body).messages[1].content).records[0].student, "Student 001");
    for (const secret of ["Jane", "Doe", "jane@example", "303-555", "Private health", "private_jane", "Other District", "Administrator", "Aspen Ridge", "__Host-icap"])
      assert.ok(!outbound[0].options.body.includes(secret), secret);
    assert.deepEqual(Object.keys(outbound[0].options.headers).sort(), ["Authorization", "Content-Type"]);
    assert.equal(JSON.parse(outbound[0].options.body).store, false);
    assert.equal(outbound[0].options.redirect, "manual");
    assert.equal((await search("How many students are tier 3?")).status, 200);
    const prompt = JSON.parse(JSON.parse(outbound[1].options.body).messages[1].content);
    assert.equal(prompt.aggregates.students, 1, "other district must not enter aggregates");
    assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM audit_events WHERE action LIKE '%Jane%' OR action LIKE '%everything%'").get().n, 0);
    assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM student_versions").get().n, 0);
    sql.prepare("UPDATE rate_limits SET attempts=10 WHERE key LIKE 'ai:%'").run();
    assert.equal((await search("ICAP requirements")).status, 429);
    assert.equal(outbound.length, 2);
  } finally { globalThis.fetch = original; }
});

test("Safe AI search receives only authorized school records with no external fallback", async () => {
  const { call, env, sql } = await setup("school_admin");
  const jane = { ...fixtures()[0], name: "Jane Doe", goal: "Private medical and family notes", benchmark: "private@example.test", nextStep: "303-555-0123" };
  insert(sql, "a", "a1", jane);
  insert(sql, "a", "a2", { ...fixtures()[1], name: "Out of Scope Student" });
  insert(sql, "b", "b1", { ...jane, name: "Other District Same ID", reviews: { ...jane.reviews, career: { status: "pending" } } });
  sql.exec("INSERT INTO account_settings(tenant_id,ai_mode,version,mutation_id,updated_by) VALUES('a','safe',1,'test-policy','admin')");
  env.SAFE_AI_ISOLATION = "no-egress-v1";
  let calls = 0;
  env.SAFE_AI = { fetch: async (request) => {
    calls++;
    assert.equal(request.url, "https://safe-ai.internal/search");
    assert.equal(request.headers.get("Authorization"), null);
    assert.equal(request.headers.get("Cookie"), null);
    const body = await request.json();
    assert.equal(body.max_tokens, 600);
    assert.match(body.messages[1].content, /Student 001/);
    assert.ok(!JSON.stringify(body).includes("Jane Doe"));
    assert.ok(JSON.parse(body.messages[1].content).records[0].requirements.length > 0);
    for (const secret of ["Jane Doe", jane.id, jane.school, jane.owner, "Private medical", "private@example", "303-555", "Out of Scope Student", "Other District Same ID"])
      assert.ok(!JSON.stringify(body).includes(secret), secret);
    return Response.json({ choices: [{ message: { content: "Check the recorded goal." } }] });
  } };
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw Error("External egress forbidden"); };
  try {
    const invoke = (version = 1) => call("/api/ai/search", { method: "POST", body: { query: "Tell me about Jane Doe", version } });
    assert.equal((await invoke(0)).status, 409);
    const result = await (await invoke()).json();
    assert.equal(result.matches.length, 1);
    assert.deepEqual(result.aliases, [{ label: "Student 001", id: jane.id }]);
    assert.equal(calls, 1);
    env.SAFE_AI.fetch = async () => { throw Error("private provider failed"); };
    assert.equal((await invoke()).status, 503);
    sql.exec("UPDATE account_settings SET ai_mode='none', version=2 WHERE tenant_id='a'");
    assert.equal((await invoke()).status, 403);
  } finally { globalThis.fetch = original; }
});

test("search discards in-flight responses after policy revocation and enforces subscription", async () => {
  const { call, env, sql } = await setup();
  env.SAFE_AI_ISOLATION = "no-egress-v1";
  let finish, entered;
  const ready = new Promise((resolve) => { entered = resolve; });
  env.SAFE_AI = { fetch: async () => { entered(); return new Promise((resolve) => { finish = resolve; }); } };
  await call("/api/account", { method: "PUT", body: { mode: "safe", version: 0 } });
  const invoke = () => call("/api/ai/search", { method: "POST", body: { query: "What are ICAP requirements?", version: 1 } });
  const pending = invoke();
  await ready;
  await call("/api/account", { method: "PUT", body: { mode: "none", version: 1 } });
  finish(Response.json({ choices: [{ message: { content: "Must be discarded" } }] }));
  assert.equal((await pending).status, 403);
  sql.exec("UPDATE tenants SET edition='hosted',billing_status='inactive' WHERE id='a'");
  assert.equal((await invoke()).status, 402);
  assert.equal((await call("/api/ai/search", { method: "POST", body: { query: "ICAP", version: 1 }, headers: { Cookie: "" } })).status, 401);
});

function evidenceFormFor(student, { name = "proof.pdf", bytes = new TextEncoder().encode("%PDF-1.4\nEvidence test\n%%EOF"), requirement = "career", year = student.year } = {}) {
  const form = new FormData();
  form.append("file", new Blob([bytes], { type: "application/octet-stream" }), name);
  form.append("requirement_id", requirement);
  form.append("academic_year", year);
  form.append("note", "Supporting milestone evidence");
  return form;
}
test("evidence stores original bytes in bounded D1 chunks, metadata, history and a fresh review", async () => {
  const { sql, call } = await setup();
  const student = fixtures()[0]; insert(sql, "a", "a1", student);
  const bytes = new Uint8Array(1300000).fill(82); bytes.set(new TextEncoder().encode("%PDF-1.4\n"));
  const upload = await call(`/api/students/${student.id}/evidence`, { method: "POST", body: evidenceFormFor(student, { bytes }) });
  assert.equal(upload.status, 201, await upload.clone().text());
  const result = await upload.json();
  assert.equal(result.document.student_id, student.id);
  assert.equal(result.document.requirement_id, "career");
  assert.equal(result.document.academic_year, student.year);
  assert.equal(result.document.uploaded_by, "admin");
  assert.match(result.document.created_at, /^20\d\d-/);
  assert.match(result.document.sha256, /^[a-f0-9]{64}$/);
  assert.equal(result.student.version, 2);
  assert.equal(result.student.reviews.career.status, "pending");
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_chunks").get().n, 3);
  assert.equal(sql.prepare("SELECT MAX(length(data)) AS n FROM evidence_chunks").get().n, 524288);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM student_versions").get().n, 1);
  const list = await (await call(`/api/students/${student.id}/evidence`)).json();
  assert.equal(list.documents.length, 1);
  const path = `/api/students/${student.id}/evidence/${result.document.id}/content`;
  for (const suffix of ["", "?download=1"]) {
    const content = await call(path + suffix);
    assert.equal(content.status, 200);
    assert.equal(content.headers.get("Content-Type"), "application/pdf");
    assert.equal(content.headers.get("Cache-Control"), "private, no-store");
    assert.match(content.headers.get("Content-Disposition"), /^attachment;/);
    assert.deepEqual(new Uint8Array(await content.arrayBuffer()), bytes);
  }
});
test("district evidence silos hold even when student IDs match and document IDs are known", async () => {
  const { sql, call } = await setup();
  const student = fixtures()[0];
  insert(sql, "a", "a1", student);
  insert(sql, "b", "b1", { ...student, school: "Other District High" });
  const first = await (await call(`/api/students/${student.id}/evidence`, { method: "POST", body: evidenceFormFor(student, { name: "district-a.pdf" }) })).json();
  sql.prepare("UPDATE memberships SET tenant_id='b' WHERE id='admin'").run();
  const second = await (await call(`/api/students/${student.id}/evidence`, { method: "POST", body: evidenceFormFor(student, { name: "district-b.pdf" }) })).json();
  assert.ok(second.document, JSON.stringify(second));
  const listB = await (await call(`/api/students/${student.id}/evidence`)).json();
  assert.deepEqual(listB.documents.map((d) => d.filename), ["district-b.pdf"]);
  assert.equal((await call(`/api/students/${student.id}/evidence/${first.document.id}/content`)).status, 404);
  assert.equal((await call(`/api/students/${student.id}/evidence/${first.document.id}/content?download=1`)).status, 404);
  sql.prepare("UPDATE memberships SET tenant_id='a' WHERE id='admin'").run();
  assert.equal((await call(`/api/students/${student.id}/evidence/${second.document.id}/content`)).status, 404);
  const listA = await (await call(`/api/students/${student.id}/evidence`)).json();
  assert.deepEqual(listA.documents.map((d) => d.filename), ["district-a.pdf"]);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_documents WHERE tenant_id='a'").get().n, 1);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_documents WHERE tenant_id='b'").get().n, 1);
});
test("evidence enforces school, student, authentication and CSRF boundaries", async () => {
  const { sql, call } = await setup("school_admin");
  const own = fixtures()[0], other = fixtures()[1];
  insert(sql, "a", "a1", own); insert(sql, "a", "a2", other);
  const upload = await (await call(`/api/students/${own.id}/evidence`, { method: "POST", body: evidenceFormFor(own) })).json();
  assert.ok(upload.document);
  assert.equal((await call(`/api/students/${other.id}/evidence`)).status, 404);
  assert.equal((await call(`/api/students/${other.id}/evidence`, { method: "POST", body: evidenceFormFor(other) })).status, 404);
  assert.equal((await call(`/api/students/${other.id}/evidence/${upload.document.id}/content`)).status, 404);
  assert.equal((await call(`/api/students/${own.id}/evidence/${upload.document.id}/content`, { headers: { Cookie: "" } })).status, 401);
  assert.equal((await call(`/api/students/${own.id}/evidence`, { method: "POST", body: evidenceFormFor(own), headers: { Origin: "https://evil.test" } })).status, 403);
});
test("invalid evidence, stale years and oversized files cannot persist partial metadata or chunks", async () => {
  const { sql, call } = await setup();
  const student = fixtures()[0]; insert(sql, "a", "a1", student);
  for (const [options, status] of [
    [{ name: "script.svg" }, 400], [{ bytes: new TextEncoder().encode("<html>fake</html>") }, 400],
    [{ requirement: "invented" }, 400], [{ year: "2020–21" }, 409], [{ bytes: new Uint8Array(10485761) }, 413],
  ]) assert.equal((await call(`/api/students/${student.id}/evidence`, { method: "POST", body: evidenceFormFor(student, options) })).status, status);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_documents").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_chunks").get().n, 0);
});
test("evidence remains retrievable after billing lapses and cascades through held student deletion", async () => {
  const { sql, call } = await setup();
  const student = fixtures()[0]; insert(sql, "a", "a1", student);
  const result = await (await call(`/api/students/${student.id}/evidence`, { method: "POST", body: evidenceFormFor(student, { requirement: "" }) })).json();
  sql.exec("UPDATE tenants SET edition='hosted',billing_status='inactive' WHERE id='a'");
  assert.equal((await call(`/api/students/${student.id}/evidence`)).status, 200);
  assert.equal((await call(`/api/students/${student.id}/evidence/${result.document.id}/content?download=1`)).status, 200);
  assert.equal((await call(`/api/students/${student.id}/evidence`, { method: "POST", body: evidenceFormFor(student) })).status, 402);
  await call(`/api/holds/${student.id}`, { method: "POST", body: { action: "place", reason: "Keep evidence" } });
  const deletion = { reason: "Approved retention expiry", confirmName: student.name, confirm: true };
  assert.equal((await call(`/api/records/${student.id}`, { method: "DELETE", body: deletion })).status, 409);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_chunks").get().n, 1);
  await call(`/api/holds/${student.id}`, { method: "POST", body: { action: "release", reason: "Hold resolved" } });
  assert.equal((await call(`/api/records/${student.id}`, { method: "DELETE", body: deletion })).status, 200);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_documents").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_chunks").get().n, 0);
});

test("a concurrent student change rejects evidence atomically without orphaned files or review history", async () => {
  const { sql, env } = await setup();
  const student = fixtures()[0]; insert(sql, "a", "a1", student);
  const row = sql.prepare("SELECT * FROM students WHERE tenant_id='a' AND id=?").get(student.id);
  sql.prepare("UPDATE students SET version=version+1 WHERE tenant_id='a' AND id=?").run(student.id);
  const { uploadEvidence } = await import("../src/evidence.mjs");
  await assert.rejects(() => uploadEvidence(new Request(origin + `/api/students/${student.id}/evidence`, { method: "POST", body: evidenceFormFor(student) }), env.DB, { id: "admin", name: "Administrator", tenant_id: "a" }, row), (error) => error.status === 409);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_documents").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM evidence_chunks").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM student_versions").get().n, 0);
});
test("full record evidence indexes cannot include another district's documents with the same student ID", async () => {
  const { sql, call } = await setup();
  const student = fixtures()[0]; insert(sql, "a", "a1", student); insert(sql, "b", "b1", student);
  await call(`/api/students/${student.id}/evidence`, { method: "POST", body: evidenceFormFor(student, { name: "private-a.pdf" }) });
  sql.exec("UPDATE memberships SET tenant_id='b' WHERE id='admin'");
  await call(`/api/students/${student.id}/evidence`, { method: "POST", body: evidenceFormFor(student, { name: "private-b.pdf" }) });
  sql.exec("UPDATE memberships SET tenant_id='a' WHERE id='admin'");
  const result = await call(`/api/exports/${student.id}`, { method: "POST", body: { audience: "record", basis: "parent_eligible", verified: true, recipient: "Verified rights-holder", purpose: "Full access review" } });
  assert.equal(result.status, 200);
  const packet = JSON.parse((await result.json()).html);
  assert.deepEqual(packet.evidence.map((d) => d.filename), ["private-a.pdf"]);
  assert.ok(!JSON.stringify(packet).includes("private-b.pdf"));
});

test("district logos persist, replace and delete within authenticated membership only", async () => {
  const { sql, env, call, sid } = await setup();
  const png = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII=", "base64"));
  const raw = (method, body, { cookie = sid, path = "/api/account/logo", ...headers } = {}) => worker.fetch(new Request(origin + path, {
    method, headers: { Origin: origin, Cookie: "__Host-icap=" + cookie, "Content-Type": "image/png", ...headers }, body,
  }), env);
  assert.equal((await call("/api/account")).status, 200);
  assert.equal((await call("/api/account/logo")).status, 404);
  const saved = await raw("PUT", png);
  assert.equal(saved.status, 200);
  const version = (await saved.json()).logo.version;
  assert.ok(version);
  assert.equal((await (await call("/api/bootstrap")).json()).account.logo.version, version);
  const content = await call("/api/account/logo?tenant_id=b&v=known-other-logo");
  assert.equal(content.status, 200);
  assert.equal(content.headers.get("Content-Type"), "image/png");
  assert.equal(content.headers.get("Cache-Control"), "private, no-store");
  assert.deepEqual(new Uint8Array(await content.arrayBuffer()), png);
  assert.equal((await raw("PUT", png, { Origin: "https://elsewhere.test" })).status, 403);
  assert.equal((await raw("GET", undefined, { cookie: "0".repeat(64) })).status, 401);
  for (const [body, headers, expected] of [
    [png, { "Content-Type": "image/svg+xml" }, 400],
    [new TextEncoder().encode("<html>bad</html>"), {}, 400],
    [new Uint8Array(), {}, 400],
    [new Uint8Array(524289), {}, 413],
    [png, { "Content-Length": "524289" }, 413],
  ]) assert.equal((await raw("PUT", body, headers)).status, expected);
  assert.equal((await (await call("/api/account")).json()).logo.version, version);
  sql.exec("INSERT INTO memberships(id,tenant_id,subject,name,role) VALUES('other-admin','b','other','Other admin','district_admin')");
  const otherSid = "d".repeat(64);
  sql.prepare("INSERT INTO sessions(token_hash,membership_id,credential_hash,expires_at) VALUES(?,?,?,?)").run(await hash(otherSid), "other-admin", await hash(env.BOOTSTRAP_TOKEN), now() + 3600);
  assert.equal((await raw("GET", undefined, { cookie: otherSid, path: `/api/account/logo?tenant_id=a&v=${version}` })).status, 404);
  assert.equal((await raw("PUT", png, { cookie: otherSid })).status, 200);
  const before = sql.prepare("SELECT version FROM district_branding WHERE tenant_id='b'").get().version;
  assert.equal((await raw("PUT", png)).status, 200);
  assert.notEqual((await (await call("/api/account")).json()).logo.version, version);
  assert.equal((await raw("DELETE")).status, 200);
  assert.equal((await call("/api/account/logo")).status, 404);
  assert.equal((await (await call("/api/account")).json()).logo, null);
  assert.equal(sql.prepare("SELECT version FROM district_branding WHERE tenant_id='b'").get().version, before);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM audit_events WHERE tenant_id='a' AND action LIKE 'District logo %'").get().n, 3);
  sql.close();
});

test("school administrators can read their district logo but cannot change it", async () => {
  const { sql, env, call, sid } = await setup("school_admin");
  const bytes = Uint8Array.from([255, 216, 255, 217]);
  sql.prepare("INSERT INTO district_branding(tenant_id,content_type,data,version,updated_by) VALUES('a','image/jpeg',?,'logo-one','admin')").run(bytes);
  const read = await call("/api/account/logo");
  assert.deepEqual(new Uint8Array(await read.arrayBuffer()), bytes);
  for (const method of ["PUT", "DELETE"]) {
    const result = await worker.fetch(new Request(origin + "/api/account/logo?tenant_id=b", {
      method, headers: { Origin: origin, Cookie: "__Host-icap=" + sid, "Content-Type": "image/jpeg" }, body: method === "PUT" ? bytes : undefined,
    }), env);
    assert.equal(result.status, 403);
  }
  assert.equal((await (await call("/api/account")).json()).logo.version, "logo-one");
  sql.close();
});


test("print documents retain school and district scope for shared IDs and audit only valid output", async () => {
  const { sql, call } = await setup("school_admin");
  const student = fixtures()[0];
  insert(sql, "a", "a1", student);
  insert(sql, "b", "b1", { ...student, name: "OTHER-DISTRICT-SECRET", annualChanges: "OTHER-DISTRICT-SECRET" });
  const otherSchool = { ...fixtures()[1], annualChanges: "OTHER-SCHOOL-SECRET" };
  insert(sql, "a", "a2", otherSchool);
  const body = { audience: "student", recipient: "Verified student", purpose: "Planning conversation", basis: "parent_eligible", verified: true };
  for (const documentType of ["plan", "annual", "resource", "packet"]) {
    const result = await call(`/api/exports/${student.id}`, { method: "POST", body: { ...body, documentType } });
    assert.equal(result.status, 200);
    const { html } = await result.json();
    assert.match(html, /For Review With Students/);
    assert.ok(!html.includes("OTHER-"));
    assert.equal((await call(`/api/exports/${otherSchool.id}`, { method: "POST", body: { ...body, documentType } })).status, 404);
  }
  for (const invalid of [
    { documentType: "unknown" }, { mode: "unknown" },
    { documentType: "resource", resourceId: "review-preparation" },
    { documentType: "packet", resourceId: "review-preparation" },
    { audience: "transfer", documentType: "annual" },
    { audience: "record", mode: "blank" },
  ]) assert.equal((await call(`/api/exports/${student.id}`, { method: "POST", body: { ...body, ...invalid } })).status, 400);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM disclosure_records").get().n, 4);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM audit_events WHERE action LIKE 'Document prepared:%'").get().n, 4);
  const record = await (await call(`/api/exports/${student.id}`, { method: "POST", body: { ...body, audience: "record" } })).json();
  assert.equal(JSON.parse(record.html).audienceLabel, "School Staff Use Only — Do NOT Show to Students");
  const report = await (await call("/api/reports", { method: "POST", body: {} })).json();
  assert.equal(report.rows.length, 1);
  assert.equal(report.rows[0].at(-1), "School Staff Use Only — Do NOT Show to Students");
});

test("school worksheet API requires a valid session, same origin and school membership", async () => {
  const { sql, call } = await setup("school_admin");
  try {
    const uri = "/api/school-worksheets";
    const body = { action: "save", schoolId: "a1", title: "Workshop visit", questions: [{q:"What changed?"}] };
    assert.equal((await call(uri, {headers: {Cookie: ""}})).status, 401);
    assert.equal((await call(uri + "?schoolId=a2")).status, 403);
    assert.equal((await call(uri, {method:"POST",body,headers:{Origin:"https://other.test"}})).status, 403);
    const created = await call(uri, {method:"POST", body});
    assert.equal(created.status, 200);
    const saved = await created.json();
    assert.equal(saved.versions[0].title, body.title);
    const result = await call(uri + "?schoolId=a1");
    assert.match(result.headers.get("cache-control"), /no-store/);
    assert.equal((await result.json()).versions[0].id, saved.id);
  } finally { sql.close(); }
});

const localWorksheet = { action: "save", schoolId: "a1", scope: "school", title: "Explore a trade",
  questions: [{ q: "Which trade would you try?", hint: "Pick one.", opts: ["Plumbing", "Electrical"] }] };
async function writeLibrary(call, data) {
  const result = await call("/api/school-worksheets", { method: "POST", body: data });
  assert.equal(result.status, 200, await result.clone().text());
  return result.json();
}
function putLearning(call, student, activities, version = 1) {
  return call("/api/students/" + student.id, { method: "PUT", body: {
    student: { ...student, learningActivities: activities }, version, action: "Learning activity saved" } });
}
const customActivity = (template, id = "custom-work") => newLearningActivity(customWorksheetResource(template),
  { id, date: "2026-12-17", owner: "Advisor" });

test("portfolio checks the original worksheet, school and district, then keeps the approved record through later edits", async () => {
  const { sql, call } = await setup();
  const [student, other] = fixtures();
  insert(sql, "a", "a1", student);
  insert(sql, "a", "a2", other);
  insert(sql, "b", "b1", { ...student, school: "Other District High" });
  const { versions: [record] } = await writeLibrary(call, localWorksheet);
  const activity = customActivity(record);
  const altered = structuredClone(activity);
  altered.template.questions[0].q = "A forged question";
  assert.equal((await putLearning(call, student, [altered])).status, 400);
  assert.equal((await putLearning(call, other, [activity])).status, 404);
  const forged = { ...activity, template: { ...activity.template, scope: "district" } };
  assert.equal((await putLearning(call, student, [forged])).status, 400);
  const first = await putLearning(call, student, [activity]);
  assert.equal(first.status, 200, await first.clone().text());
  let saved = (await first.json()).student;
  await writeLibrary(call, { ...localWorksheet, title: "Revised trade choices", id: record.id, version: 1 });
  await writeLibrary(call, { ...localWorksheet, action: "hide", id: record.id, version: 2 });
  assert.equal((await putLearning(call, saved, [altered], 2)).status, 400);
  assert.equal((await putLearning(call, saved, [activity, customActivity(record, "second")], 2)).status, 409);
  const form = evidenceFormFor(saved, { requirement: "" });
  form.append("activity_id", activity.id);
  const upload = await call("/api/students/" + student.id + "/evidence", { method: "POST", body: form });
  assert.equal(upload.status, 201, await upload.clone().text());
  saved = (await upload.json()).student;
  const copy = saved.learningActivities[0];
  assert.equal(copy.template.title, record.title);
  assert.equal(copy.documentIds.length, 1);
  copy.responses["step-1"] = "I would try plumbing";
  copy.shareResponses = true;
  copy.status = "Recorded";
  const revised = await putLearning(call, saved, [copy], saved.version);
  assert.equal(revised.status, 200, await revised.clone().text());
  const print = await call("/api/exports/" + student.id, { method: "POST", body: {
    audience: "student", documentType: "resource", mode: "completed", resourceId: copy.resourceId,
    resourceVersion: "1", activityId: copy.id, recipient: "Verified student", purpose: "Planning meeting",
    basis: "parent_eligible", verified: true } });
  assert.equal(print.status, 200, await print.clone().text());
  const { html } = await print.json();
  assert.match(html, /Which trade would you try/);
  assert.match(html, /I would try plumbing/);
  assert.doesNotMatch(html, /Revised trade choices/);
  assert.equal(JSON.parse(sql.prepare("SELECT payload FROM students WHERE tenant_id='b'").get().payload).learningActivities, undefined);
});

test("educator permissions apply to assignments, individual activities, revocation and read-only membership", async () => {
  const { sql, call } = await setup("school_admin");
  const student = fixtures()[0];
  insert(sql, "a", "a1", student);
  await writeLibrary(call, { action: "permissions", version: 0,
    settings: { educatorsCanCustomize: true, educatorsCanAssign: false } });
  sql.prepare("INSERT INTO staff_access(membership_id,tenant_id,school_id,owner_name,email,can_edit,can_reassign) VALUES('admin','a','a1',?,'teacher@school.example',1,0)").run(student.owner);
  const { versions: [personal] } = await writeLibrary(call, { ...localWorksheet, scope: "personal" });
  const activity = customActivity(personal);
  const builtIn = newLearningActivity(findResource("career-conversation"), { id: "builtin", date: "2026-12-17", owner: student.owner });
  for (const record of [activity, builtIn]) {
    assert.equal((await putLearning(call, student, [{ ...record, status: "Planned" }])).status, 403);
    assert.equal((await putLearning(call, student, [{ ...record, assignment: {
      id: "batch", assignedAt: new Date().toISOString(), assignedBy: "Forged" } }])).status, 403);
  }
  const first = await putLearning(call, student, [activity]);
  assert.equal(first.status, 200, await first.clone().text());
  const saved = (await first.json()).student;
  assert.equal((await putLearning(call, saved, [{ ...activity, status: "Planned" }], 2)).status, 403);
  sql.exec("UPDATE school_worksheet_settings SET educators_can_customize=0,educators_can_assign=1,version=2");
  assert.equal((await putLearning(call, saved, [activity, customActivity(personal, "new-copy")], 2)).status, 404);
  activity.responses["step-1"] = "Still available in this portfolio";
  const edit = await putLearning(call, saved, [activity, { ...builtIn, status: "Planned" }], 2);
  assert.equal(edit.status, 200, await edit.clone().text());
  sql.exec("UPDATE staff_access SET can_edit=0");
  const before = (await edit.json()).student;
  before.learningActivities[0].responses["step-1"] = "Must not save";
  assert.equal((await putLearning(call, before, before.learningActivities, 3)).status, 403);
});
