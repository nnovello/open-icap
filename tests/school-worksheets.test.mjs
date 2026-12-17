import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { D1Adapter } from "./d1-adapter.mjs";
import { resourceCatalog } from "../public/resource-catalog.mjs";
import { validateSchoolWorksheet } from "../public/school-worksheet-policy.mjs";
import { listSchoolWorksheets as list, resolveWorksheetRevision as resolve, worksheetPermissionsForSchool,
  writeSchoolWorksheet as write } from "../src/school-worksheets.mjs";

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
      ('two','same','C'),('two','foreign','D');
    INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES
      ('s','one','s','Educator','school_admin','same'),('peer','one','peer','Educator','school_admin','same');`);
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

const setPermissions = (settings, version = 0, schoolId = "same") => ({
  action: "permissions", schoolId, version, settings,
});

test("school permissions are versioned per district and school and never elevate a read-only educator", async t => {
  const { db, sql } = fixture(t);
  const defaults = { schoolCanManage: true, educatorsCanCustomize: false, educatorsCanAssign: true, version: 0 };
  const disabled = { district: false, school: false, personal: false, assign: false, edit: false };
  const readOnly = { ...staff, can_edit: 0 };
  const snapshot = await list(db, staff);
  assert.deepEqual(snapshot.settings, defaults);
  assert.deepEqual(snapshot.permissions, { ...disabled, assign: true, edit: true });
  assert.deepEqual(await worksheetPermissionsForSchool(db, readOnly, "same"), disabled);
  await assert.rejects(write(db, staff, setPermissions({ educatorsCanCustomize: true })), { status: 403 });
  await assert.rejects(write(db, admin, setPermissions({ schoolCanManage: false })), { status: 403 });
  await assert.rejects(write(db, admin, setPermissions({ educatorsCanAssign: false }, 0, "second")), { status: 403 });
  for (const invalid of [null, [], {}, { educatorsCanAssign: 1 }, { role: "district_admin" }]) {
    await assert.rejects(write(db, admin, setPermissions(invalid)), { status: 400 });
  }
  const edited = await write(db, admin, setPermissions({ educatorsCanCustomize: true, educatorsCanAssign: false }));
  assert.deepEqual(edited.settings, { ...defaults, educatorsCanCustomize: true, educatorsCanAssign: false, version: 1 });
  assert.deepEqual(await worksheetPermissionsForSchool(db, staff, "same"), { ...disabled, edit: true, personal: true });
  assert.deepEqual((await list(db, readOnly)).permissions, disabled);
  await assert.rejects(write(db, readOnly, { ...blank, scope: "personal", can_edit: true }), { status: 403 });
  await assert.rejects(write(db, district, setPermissions({ schoolCanManage: false })), { status: 409 });
  const locked = await write(db, district, setPermissions({ schoolCanManage: false }, 1));
  assert.deepEqual(locked.permissions, { ...disabled, district: true, school: true, edit: true, assign: true });
  assert.deepEqual(locked.settings, { ...edited.settings, schoolCanManage: false, version: 2 });
  assert.deepEqual((await list(db, admin)).permissions, { ...disabled, edit: true, assign: true });
  for (const body of [blank, { action: "hide", baseId: starter.id }, setPermissions({ educatorsCanAssign: true }, 2)]) {
    await assert.rejects(write(db, admin, body), { status: 403 });
  }
  for (const person of [sibling, foreign]) assert.deepEqual((await list(db, person)).settings, defaults);
  const school = await write(db, district, { ...blank, schoolId: "same" });
  assert.equal(school.versions[0].scope, "school");
  await assert.rejects(resolve(db, staff, "same", "custom-" + school.id, "1", { assign: true }), { status: 403 });
  assert.equal((await resolve(db, staff, "same", "custom-" + school.id, "1")).id, school.id);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM audit_events").get().n, 3);
});

test("district templates remain district-wide while a school can independently adapt a copy", async t => {
  const { db, sql } = fixture(t);
  const created = await write(db, district, { ...blank, schoolId: "same", scope: "district",
    baseId: starter.id, baseVersion: starter.version });
  const [template] = created.versions;
  assert.equal(template.scope, "district");
  const resource = "custom-" + created.id;
  assert.equal(sql.prepare("SELECT school_id FROM audit_events").get().school_id, null);
  for (const person of [admin, sibling, staff]) {
    assert.deepEqual((await list(db, person)).versions, [template]);
    await assert.rejects(write(db, person, { ...template, action: "hide" }), { status: 403 });
    await assert.rejects(write(db, person, { ...template, action: "save" }), { status: 403 });
  }
  assert.deepEqual((await list(db, foreign)).versions, []);
  await assert.rejects(resolve(db, foreign, "same", resource, "1"), { status: 404 });
  await assert.rejects(write(db, admin, { ...template, action: "save", scope: "school" }), { status: 404 });
  const copy = await write(db, admin, { ...template, scope: "school", action: "save", id: "", version: 0, title: "Local route" });
  assert.notEqual(copy.id, created.id);
  assert.equal(copy.versions.find(v => v.id === copy.id).baseId, starter.id);
  assert.deepEqual((await list(db, sibling)).versions, [template]);
  assert.equal((await resolve(db, district, "", resource, "1", { scheduled: true })).scope, "district");
  await assert.rejects(resolve(db, district, "", resource, "1"), { status: 400 });
  await assert.rejects(resolve(db, admin, "", resource, "1", { scheduled: true }), { status: 403 });
  await assert.rejects(resolve(db, district, "", "custom-" + copy.id, "1", { scheduled: true }), { status: 404 });
  await assert.rejects(resolve(db, sibling, "same", "custom-" + copy.id, "1"), { status: 403 });
  await assert.rejects(resolve(db, sibling, "second", "custom-" + copy.id, "1"), { status: 404 });
  await write(db, district, { ...template, schoolId: "second", action: "hide" });
  assert.equal((await list(db, staff)).versions.find(v => v.id === created.id).hidden, true);
  assert.equal((await list(db, staff)).versions.find(v => v.id === copy.id).hidden, false);
});

test("an educator can manage only their own personal versions and loses access on revocation", async t => {
  const { db } = fixture(t);
  const peer = { ...staff, id: "peer" };
  const personal = { ...blank, scope: "personal", membership_id: "peer", owner: "peer" };
  await assert.rejects(write(db, staff, personal), { status: 403 });
  await write(db, admin, setPermissions({ educatorsCanCustomize: true }));
  for (const scope of ["school", "district"]) {
    await assert.rejects(write(db, staff, { ...blank, scope }), { status: 403 });
  }
  await assert.rejects(write(db, staff, { scope: "personal", action: "hide", baseId: starter.id }), { status: 403 });
  await assert.rejects(write(db, staff, { ...personal, schoolId: "second" }), { status: 403 });
  const { id } = await write(db, staff, personal);
  const resource = "custom-" + id;
  const original = await resolve(db, staff, "same", resource, "1", { assign: true });
  assert.deepEqual(original, { ...validateSchoolWorksheet(blank), id, scope: "personal", version: 1 });
  for (const person of [peer, admin, district, foreign, { ...staff, can_edit: 0 }]) {
    assert.deepEqual((await list(db, person, "same")).versions, []);
    await assert.rejects(resolve(db, person, "same", resource, "1", { allowHistorical: true }), { status: 404 });
  }
  for (const action of ["hide", "show", "save"]) {
    await assert.rejects(write(db, peer, { ...personal, action, id, version: 1, membership_id: staff.id }), { status: 404 });
  }
  await assert.rejects(resolve(db, staff, "same", resource, "1", { scheduled: true }), { status: 404 });
  const edit = await write(db, staff, { ...personal, id, version: 1, title: "Another way" });
  assert.equal(edit.versions[0].scope, "personal");
  const hide = await write(db, staff, { scope: "personal", id, version: 2, action: "hide" });
  assert.equal(hide.versions[0].hidden, true);
  await write(db, staff, { scope: "personal", id, version: 3, action: "show" });
  await write(db, admin, setPermissions({ educatorsCanCustomize: false }, 1));
  assert.deepEqual((await list(db, staff)).versions, []);
  await assert.rejects(write(db, staff, { ...personal, id, version: 4 }), { status: 403 });
  await assert.rejects(resolve(db, staff, "same", resource, "4"), { status: 404 });
  await write(db, admin, setPermissions({ educatorsCanCustomize: true }, 2));
  assert.equal((await resolve(db, staff, "same", resource, "4")).title, "Another way");
});

test("new activities use only current visible revisions while a prior schedule keeps its exact version", async t => {
  const { db } = fixture(t);
  const { id } = await write(db, admin, blank);
  const resource = "custom-" + id;
  const scheduled = { scheduled: true, allowHistorical: true };
  await write(db, admin, { ...blank, id, version: 1, title: "New route" });
  for (const invalid of ["", 1, "01", "0", "1.0", "-1", "9007199254740992"]) {
    await assert.rejects(resolve(db, admin, "same", resource, invalid), { status: 400 });
  }
  for (const invalid of [id, "custom-no", null, "custom-" + id + "-extra"]) {
    await assert.rejects(resolve(db, admin, "same", invalid, "1"), { status: 400 });
  }
  await assert.rejects(resolve(db, admin, "same", resource, "1"), { status: 409 });
  await write(db, admin, { id, version: 2, action: "hide" });
  await assert.rejects(resolve(db, admin, "same", resource, "3"), { status: 409 });
  await assert.rejects(resolve(db, admin, "same", resource, "3", scheduled), { status: 409 });
  await assert.rejects(resolve(db, admin, "same", resource, "4", scheduled), { status: 404 });
  const old = await resolve(db, staff, "same", resource, "1", scheduled);
  assert.deepEqual(old, { ...validateSchoolWorksheet(blank), id, scope: "school", version: 1 });
  await assert.rejects(resolve(db, foreign, "same", resource, "1", scheduled), { status: 404 });
});

test("competing policies have one winner and a revoked grant cannot write after the policy changes", async t => {
  const { db, sql } = fixture(t);
  const batch = db.batch.bind(db);
  let queue = Promise.resolve();
  db.batch = queries => (queue = queue.then(() => batch(queries)));
  const winners = await Promise.allSettled([true, false].map(educatorsCanAssign =>
    write(db, admin, setPermissions({ educatorsCanAssign, educatorsCanCustomize: true }))));
  assert.equal(winners.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(winners.find(result => result.status === "rejected").reason.status, 409);
  db.batch = async queries => {
    db.batch = batch;
    await write(db, admin, setPermissions({ educatorsCanCustomize: false }, 1));
    return batch(queries);
  };
  await assert.rejects(write(db, staff, { ...blank, scope: "personal" }), { status: 409 });
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM personal_worksheet_versions").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM audit_events").get().n, 2);
});
