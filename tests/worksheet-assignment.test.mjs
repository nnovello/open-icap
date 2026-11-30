import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.mjs";
import { hash, now } from "../src/security.mjs";
import { fixtures } from "../public/model.mjs";
import { findResource } from "../public/resource-catalog.mjs";
import { plannedWorksheetRecord } from "../public/learning-policy.mjs";
import { worksheetProgressModel } from "../public/worksheet-progress.mjs";
import { D1Adapter } from "./d1-adapter.mjs";

async function fixture(staff = false) {
  const sql = new DatabaseSync(":memory:");
  sql.exec("PRAGMA foreign_keys=ON");
  for (const file of readdirSync(new URL("../drizzle/", import.meta.url)).filter((file) => file.endsWith(".sql")).sort()) sql.exec(readFileSync(new URL("../drizzle/" + file, import.meta.url), "utf8"));
  sql.exec("INSERT INTO tenants(id,name,edition) VALUES('a','Fictional A','self_hosted'),('b','Fictional B','self_hosted'); INSERT INTO schools(id,tenant_id,name) VALUES('a1','a','First school'),('a2','a','Second school'),('b1','b','Other district school'); INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES('member','a','fixture','Test staff','school_admin','a1');");
  if (staff) sql.exec("INSERT INTO staff_access(membership_id,tenant_id,school_id,owner_name,email,can_edit,can_reassign,role) VALUES('member','a','a1','Test owner','fixture@example.test',0,0,'staff');");
  const session = "c".repeat(64), credential = "a".repeat(64);
  sql.prepare("INSERT INTO sessions(token_hash,membership_id,credential_hash,expires_at) VALUES(?,?,?,?)").run(await hash(session), "member", await hash(credential), now() + 600);
  const env = { DB: new D1Adapter(sql), ENABLE_BOOTSTRAP: "true", BOOTSTRAP_TOKEN: credential };
  const origin = "https://icap.test";
  const save = (student) => worker.fetch(new Request(origin + "/api/students/" + student.id, { method: "PUT", headers: { Origin: origin, Cookie: "__Host-icap=" + session, "Content-Type": "application/json" }, body: JSON.stringify({ student, version: student.version, action: "Learning activity saved" }) }), env);
  const insert = (tenant, school, id) => {
    const student = { ...fixtures()[0], id, school: school === "a1" ? "First school" : school === "a2" ? "Second school" : "Other district school", owner: "Test owner" };
    sql.prepare("INSERT INTO students(id,tenant_id,school_id,payload,mutation_id) VALUES(?,?,?,?,?)").run(id,tenant,school,JSON.stringify(student),"seed");
    return student;
  };
  const stored = (tenant, id) => JSON.parse(sql.prepare("SELECT payload FROM students WHERE tenant_id=? AND id=?").get(tenant,id).payload);
  const list = () => worker.fetch(new Request(origin + "/api/students", { headers: { Cookie: "__Host-icap=" + session } }), env);
  return { sql, save, insert, stored, list };
}

test("bulk worksheet writes use server school and district scope even with shared known student identifiers", async () => {
  const f=await fixture(),resource=findResource("sample-budget");
  const own=f.insert("a","a1","shared"), otherSchool=f.insert("a","a2","other-school"), otherDistrict=f.insert("b","b1","other-district");
  f.insert("b","b1","shared");
  for(const [student,status] of [[own,200],[otherSchool,404],[otherDistrict,404]]) {
    const response=await f.save(plannedWorksheetRecord(student,resource,{id:"assignment-"+student.id,date:"2026-11-30"}));
    assert.equal(response.status,status,await response.text());
  }
  assert.equal(f.stored("a","shared").learningActivities[0].status,"Planned");
  assert.ok(!f.stored("b","shared").learningActivities?.length);
  assert.ok(!f.stored("a","other-school").learningActivities?.length);
  assert.ok(!f.stored("b","other-district").learningActivities?.length);
  f.sql.close();
});

test("bulk-created worksheet payloads cannot bypass read-only staff permissions or optimistic record versions", async () => {
  const f=await fixture(true),student=f.insert("a","a1","readonly"),resource=findResource("sample-budget");
  const planned=plannedWorksheetRecord(student,resource,{id:"blocked-assignment",date:"2026-11-30"});
  assert.equal((await f.save(planned)).status,403);
  assert.ok(!f.stored("a","readonly").learningActivities?.length);
  f.sql.exec("UPDATE staff_access SET can_edit=1 WHERE membership_id='member'; UPDATE students SET version=2 WHERE tenant_id='a' AND id='readonly';");
  assert.equal((await f.save(planned)).status,409);
  assert.ok(!f.stored("a","readonly").learningActivities?.length);
  f.sql.close();
});

test("progress uses only authenticated roster rows and assignment identity keeps the server author and time", async () => {
  const f=await fixture(),resource=findResource("sample-budget");
  const own=f.insert("a","a1","shared"),second=f.insert("a","a1","second");
  f.insert("a","a2","outside-school");f.insert("b","b1","shared");f.insert("b","b1","outside-district");
  const assignment={id:"class-assignment",assignedAt:"2000-01-01T00:00:00.000Z",assignedBy:"Forged author"};
  for(const student of [own,second]){
    const next=plannedWorksheetRecord(student,resource,{id:"copy-"+student.id,date:"2026-11-30",assignment});
    if(student.id===own.id){next.learningActivities[0].status="Recorded";next.learningActivities[0].responses[findResource("sample-budget").questions[0].id]="A completed response";}
    const response=await f.save(next);assert.equal(response.status,200,await response.clone().text());
  }
  const response=await f.list();assert.equal(response.status,200);assert.match(response.headers.get("cache-control"),/no-store/);
  const roster=(await response.json()).students;assert.equal(roster.length,2);
  const progress=worksheetProgressModel(roster,{status:"all"});assert.equal(progress.cohort.length,2);assert.equal(progress.completed,1);assert.equal(progress.pending,1);
  const saved=roster.find(student=>student.id==="shared");assert.equal(saved.learningActivities[0].assignment.assignedBy,"Test staff");
  assert.notEqual(saved.learningActivities[0].assignment.assignedAt,assignment.assignedAt);
  saved.learningActivities[0].assignment.id="forged-reassignment";assert.equal((await f.save(saved)).status,400);
  assert.equal(f.stored("a","shared").learningActivities[0].assignment.id,"class-assignment");
  assert.ok(!f.stored("b","shared").learningActivities?.length);f.sql.close();
});
