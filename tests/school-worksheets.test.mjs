import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { D1Adapter } from "./d1-adapter.mjs";
import { resourceCatalog } from "../public/resource-catalog.mjs";
import { validateSchoolWorksheet } from "../public/school-worksheet-policy.mjs";
import { listSchoolWorksheets as list, writeSchoolWorksheet as write } from "../src/school-worksheets.mjs";

const admin = { id: "a", name: "School admin", role: "school_admin", tenant_id: "one", school_id: "same" };
const district = { ...admin, id: "d", role: "district_admin", school_id: null };
const staff = { ...admin, id: "s", role: "staff", can_edit: true };
const sibling = { ...admin, id: "b", school_id: "second" };
const foreign = { ...admin, id: "c", tenant_id: "two" };
const starter = resourceCatalog.find(r => r.audience === "student");
const staffOnly = resourceCatalog.find(r => r.audience === "staff");
const blank = { action: "save", title: "How do I get there?", intro: "Choose a route.", questions: [
  { q: "Which could you take?", hint: "Compare travel times.", opts: ["Bike", "Bus"] },
] };

function fixture(t) {
  const sql = new DatabaseSync(":memory:");
  t.after(() => sql.close());
  sql.exec("PRAGMA foreign_keys=ON");
  const root = new URL("../drizzle/", import.meta.url);
  for (const path of readdirSync(root).filter(name => name.endsWith(".sql")).sort()) {
    sql.exec(readFileSync(new URL(path, root), "utf8"));
  }
  sql.exec(`INSERT INTO tenants(id,name) VALUES('one','One'),('two','Two');
    INSERT INTO schools(tenant_id,id,name) VALUES('one','same','A'),('one','second','B'),
      ('two','same','C'),('two','foreign','D');`);
  return { sql, db: new D1Adapter(sql) };
}

test("a district must choose one of its schools and staff cannot switch schools or write", async t => {
  const { db } = fixture(t);
  await assert.rejects(list(db, district), { status: 400 });
  await assert.rejects(write(db, district, blank), { status: 400 });
  await assert.rejects(list(db, district, "foreign"), { status: 403 });
  await assert.rejects(write(db, district, { ...blank, schoolId: "foreign" }), { status: 403 });
  await assert.rejects(list(db, admin, "second"), { status: 403 });
  await assert.rejects(list(db, staff, "second"), { status: 403 });
  await assert.rejects(write(db, admin, { ...blank, schoolId: "second" }), { status: 403 });
  await assert.rejects(write(db, staff, { ...blank, role: "district_admin" }), { status: 403 });
  await assert.rejects(write(db, staff, { action: "hide", baseId: starter.id }), { status: 403 });
  await assert.rejects(list(db, { ...admin, role: "unknown" }), { status: 403 });
  const created = await write(db, district, { ...blank, schoolId: "same", tenant_id: "two" });
  assert.equal((await list(db, staff)).versions[0].id, created.id);
  assert.deepEqual((await list(db, district, "second")).versions, []);
  for (const person of [sibling, foreign]) {
    assert.deepEqual((await list(db, person)).versions, []);
    for (const action of ["save", "hide", "show"]) {
      await assert.rejects(write(db, person, { ...blank, action, id: created.id, version: 1 }), { status: 404 });
    }
  }
});

test("custom versions stay immutable, only explicit restoration shows a hidden page", async t => {
  const { db, sql } = fixture(t);
  const { id, version } = await write(db, admin, {
    ...blank, baseId: starter.id, baseVersion: starter.version, studentId: "omit", answers: ["omit"],
    questions: [{ ...blank.questions[0], response: "omit" }],
  });
  assert.equal(version, 1);
  assert.match(id, /^[a-f0-9-]{36}$/);
  const hidden = await write(db, admin, { id, version, action: "hide" });
  assert.equal(hidden.version, 2);
  await assert.rejects(write(db, admin, { ...blank, id, version }), { status: 409 });
  await assert.rejects(write(db, admin, { id, version, action: "show" }), { status: 409 });
  await assert.rejects(write(db, admin, { ...blank, id, version: 2, baseId: "", baseVersion: "" }), { status: 400 });
  const edited = await write(db, admin, { ...blank, id, version: 2, title: "New name" });
  assert.equal(edited.versions[0].hidden, true);
  const shown = await write(db, district, { id, version: 3, action: "show", schoolId: "same" });
  assert.deepEqual(shown.versions.map(v => [v.version, v.title, v.hidden]), [
    [4, "New name", false], [3, "New name", true], [2, blank.title, true], [1, blank.title, false],
  ]);
  assert.ok(shown.versions.every(v => v.baseId === starter.id && v.baseVersion === starter.version));
  assert.doesNotMatch(JSON.stringify(shown), /omit/);
  const audit = sql.prepare("SELECT * FROM audit_events").all();
  assert.equal(audit.length, 4);
  assert.doesNotMatch(JSON.stringify(audit), /New name|Compare travel times|omit/);
});

test("simultaneous changes yield one winner without a spurious audit event", async t => {
  const { db, sql } = fixture(t);
  const { id, version } = await write(db, admin, blank);
  // This SQLite fixture uses one connection. Serialize only its transactions
  // so the two requests can both read version 1 before the first commit.
  const batch = db.batch.bind(db);
  let queue = Promise.resolve();
  db.batch = queries => (queue = queue.then(() => batch(queries)));
  const results = await Promise.allSettled(["First", "Second"].map(title =>
    write(db, admin, { ...blank, id, version, title })));
  assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
  assert.equal(results.find(r => r.status === "rejected").reason.status, 409);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM audit_events").get().n, 2);
});

test("visibility is per school and independent of existing variants", async t => {
  const { db } = fixture(t);
  await write(db, admin, { ...blank, baseId: starter.id, baseVersion: starter.version });
  const hide = { action: "hide", baseId: starter.id };
  await write(db, admin, hide);
  assert.deepEqual((await list(db, staff)).hiddenBases, [starter.id]);
  assert.deepEqual((await list(db, sibling)).hiddenBases, []);
  assert.deepEqual((await list(db, foreign)).hiddenBases, []);
  const shown = await write(db, admin, { ...hide, action: "show" });
  assert.deepEqual(shown.hiddenBases, []);
  assert.equal(shown.versions.length, 1);
  assert.equal(shown.versions[0].hidden, false);
  for (const baseId of ["unknown", staffOnly.id]) {
    await assert.rejects(write(db, admin, { ...hide, baseId }), { status: 400 });
  }
});

test("only valid bounded student prompts are accepted on both browser and server", async t => {
  const { db } = fixture(t);
  for (const edit of [
    { title: " " }, { title: "z".repeat(91) }, { intro: "z".repeat(401) },
    { questions: [] }, { questions: Array(9).fill({ q: "OK?" }) },
    { questions: [null] }, { questions: [{ q: "z".repeat(241) }] },
    { questions: [{ q: "OK?", opts: Array(6).fill("Test") }] },
    { questions: [{ q: "OK?", opts: [null] }] }, { questions: [{ q: "OK?", hint: {} }] },
    { baseId: starter.id, baseVersion: "invalid" }, { baseId: staffOnly.id, baseVersion: staffOnly.version },
  ]) {
    assert.throws(() => validateSchoolWorksheet({ ...blank, ...edit }));
    await assert.rejects(write(db, admin, { ...blank, ...edit }), { status: 400 });
  }
  await assert.rejects(write(db, admin, { ...blank, action: "delete" }), { status: 400 });
  assert.deepEqual((await list(db, admin)).versions, []);
});
