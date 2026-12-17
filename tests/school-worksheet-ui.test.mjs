import test from "node:test";
import assert from "node:assert/strict";
import { resourceCatalog } from "../public/resource-catalog.mjs";
import { validateSchoolWorksheet } from "../public/school-worksheet-policy.mjs";
import { demoWorksheetRevision, mountSchoolWorksheets, schoolWorksheetCopy, schoolWorksheetPrint } from "../public/school-worksheets.mjs";

test("all student recommendations produce editable, independent school templates", () => {
  for (const resource of resourceCatalog) {
    if (resource.audience === "staff") {
      assert.throws(() => schoolWorksheetCopy(resource));
      continue;
    }
    const copy = validateSchoolWorksheet(schoolWorksheetCopy(resource));
    assert.equal(copy.baseId, resource.id);
    assert.equal(copy.baseVersion, resource.version);
    assert.ok(copy.intro.includes(resource.purpose));
    if (resource.reading) assert.ok(copy.intro.includes(resource.reading));
    assert.deepEqual(copy.questions.map(p => p.q), resource.questions.map(p => p.text));
    copy.questions[0].opts.push("A school option");
    assert.ok(!resource.questions[0].topics.includes("A school option"));
  }
});

test("school print sheets render only escaped prompts and the exact revision", () => {
  const input = "</title><script>alert(1)</script><img src=x>";
  const html = schoolWorksheetPrint({
    title: input, intro: input, questions: [{ q: input, hint: input, opts: [input] }],
    id: "sample", version: 3, responses: "Never print this", staff: "Private observation"
  });
  assert.match(html, /sample · v3/);
  assert.match(html, /default-src 'none'/);
  assert.doesNotMatch(html, /<script|<img|Never print this|Private observation/);
  assert.equal((html.match(/&lt;script&gt;/g) || []).length, 6);
  assert.match(html, /Our next move/);
});

function makeLibrary() {
  const card = { dataset: { resourceCard: "career-conversation" } };
  const status = {}, grade = { dispatchEvent(event) { this.changed = event.type; } };
  const host = {
    querySelector: selector => selector === "[data-status]" ? status : null,
    setAttribute() {}, removeAttribute() {}
  };
  return { host, card, status, grade, library: {
    querySelector: selector => selector === "[data-school-studio]" ? host : grade,
    querySelectorAll: () => [card]
  } };
}
test("staff only see active school copies, and a response for another school is rejected", async () => {
  for (const schoolId of ["A&B", "Other"]) {
    const { library, host, card, status, grade } = makeLibrary();
    await mountSchoolWorksheets(library, {
      role: "staff", schools: [{ id: "A&B", name: "<School>" }],
      api: async path => {
        assert.equal(path, "/api/school-worksheets?schoolId=A%26B");
        return { schoolId, versions: [
          { id: "a", title: "Custom A", version: 1, hidden: false },
          { id: "b", title: "Hidden B", version: 2, hidden: true },
          { id: "b", title: "Earlier B", version: 1, hidden: false }
        ], hiddenBases: ["career-conversation"] };
      }
    });
    assert.doesNotMatch(host.innerHTML, /Hidden B|Earlier B|<School>|data-studio="(?:edit|hide|new|copy)"/);
    if (schoolId === "A&B") {
      assert.match(host.innerHTML, /Custom A/);
      assert.equal(card.dataset.schoolHidden, "yes");
      assert.equal(grade.changed, "change");
    } else {
      assert.doesNotMatch(host.innerHTML, /Custom A/);
      assert.match(status.textContent, /School changed/);
      assert.equal(card.dataset.schoolHidden, undefined);
    }
  }
});
test("fictional admin editing stays local to this tab and never calls the API", async () => {
  const { library, host } = makeLibrary();
  let calls = 0;
  await mountSchoolWorksheets(library, {
    role: "school_admin", demo: true, schools: [{ id: "0", name: "Demo" }],
    api: () => { calls++; }
  });
  assert.match(host.innerHTML, /Create blank/);
  assert.match(host.innerHTML, /Customize/);
  assert.equal(calls, 0);
});

test("an admin draft survives a privacy rerender only in the same session and school", async () => {
  const session = {};
  const options = {
    role: "school_admin", session, schools: [{ id: "a", name: "A" }],
    api: async () => ({ schoolId: "a", hiddenBases: [], versions: [] })
  };
  const first = makeLibrary();
  await mountSchoolWorksheets(first.library, options);
  const original = first.host.querySelector;
  first.host.querySelector = s => s === "[data-title]" ? { value: "Garden exercise", focus() {} } :
    s === "[data-intro]" ? { value: "Try a role" } : s === "[data-preview]" ? { replaceChildren() {} } : original(s);
  first.host.querySelectorAll = () => [{ querySelector: () => ({ value: "Try this" }) }];
  await first.host.onclick({ target: { closest: () => ({ dataset: { studio: "new" } }) } });
  first.host.oninput();
  for (const [params, expected] of [[{}, true], [{ session: {} }, false], [{ role: "staff" }, false]]) {
    const f = makeLibrary();
    await mountSchoolWorksheets(f.library, { ...options, ...params });
    assert.equal(f.host.innerHTML.includes("Garden exercise"), expected);
  }
  const other = makeLibrary();
  await mountSchoolWorksheets(other.library, {
    ...options, schools: [{ id: "b", name: "B" }],
    api: async () => ({ schoolId: "b", hiddenBases: [], versions: [] })
  });
  assert.doesNotMatch(other.host.innerHTML, /Garden exercise/);
});

test("stale API data cannot change a remounted worksheet view", async () => {
  const first = makeLibrary(), next = makeLibrary();
  const session = {};
  const options = { role: "school_admin", session, schools: [{ id: "a", name: "A" }] };
  let release;
  const pending = mountSchoolWorksheets(first.library, {
    ...options, api: () => new Promise(resolve => { release = resolve; })
  });
  await mountSchoolWorksheets(next.library, {
    ...options, api: async () => ({ schoolId: "a", hiddenBases: [], versions: [] })
  });
  release({ schoolId: "a", hiddenBases: ["career-conversation"], versions: [] });
  await pending;
  assert.equal(first.grade.changed, undefined);
  assert.equal(next.grade.changed, "change");
  assert.equal(next.card.dataset.schoolHidden, undefined);
});

// Exercise the delegated controls directly, including attempts to dispatch
// actions that the current role was never offered.
function interactiveLibrary() {
  const fixture = makeLibrary();
  const { host } = fixture;
  const title = { value: "", focus() {} };
  const query = host.querySelector;
  host.querySelector = s => {
    if (!host.innerHTML.includes("data-title")) return query(s);
    if (s === "[data-title]") return title;
    if (s === "[data-intro]") return { value: "A reusable introduction" };
    if (s === "[data-preview]") return { replaceChildren() {} };
    return query(s);
  };
  host.querySelectorAll = () => [{ querySelector: s => ({ value: s === "[data-q]" ? "What would you try?" : "" }) }];
  const click = (studio, key = "") => host.onclick({ target: { closest: () => ({ dataset: { studio, key: String(key) } }) } });
  const change = (selector, value, setting) => host.onchange({ target: {
    value, checked: value, dataset: { setting }, matches: s => s === selector
  } });
  return { ...fixture, title, click, change, set: (key, value) => change("[data-setting]", value, key) };
}

test("live school admin edits a new school copy, preserves the district original and stages permissions", async () => {
  const { host, library, click, change, title, set } = interactiveLibrary();
  const writes = [];
  const original = { ...schoolWorksheetCopy(resourceCatalog.find(r => r.id === "course-plan")),
    id: "district-template", scope: "district", version: 2, hidden: false };
  const snapshot = {
    schoolId: "A", versions: [original], hiddenBases: [],
    settings: { schoolCanManage: true, educatorsCanCustomize: false, educatorsCanAssign: true, version: 4 },
    permissions: { school: true, district: false, edit: true, personal: false, assign: true }
  };
  await mountSchoolWorksheets(library, {
    role: "school_admin", schools: [{ id: "A", name: "North" }],
    api: async (path, body) => { if (body) writes.push(body); return snapshot; }
  });
  assert.doesNotMatch(host.innerHTML, /data-preview-role|data-scope|data-studio="edit"/);
  await change("[data-preview-role]", "district_admin");
  await click("hide", original.id);
  await click("edit", original.id);
  assert.equal(writes.length, 0);
  await click("fork", 0);
  assert.match(host.innerHTML, /Save for school/);
  title.value = "My school title";
  await click("save");
  assert.equal(writes.length, 1);
  assert.equal(writes[0].scope, "school");
  assert.equal(writes[0].id, undefined);
  assert.equal(writes[0].baseId, original.baseId);
  assert.equal(writes[0].title, title.value);
  assert.notEqual(original.title, title.value);

  await click("permissions");
  assert.match(host.innerHTML, /data-setting="schoolCanManage" checked disabled/);
  await set("schoolCanManage", false);
  await set("educatorsCanCustomize", true);
  await set("educatorsCanAssign", false);
  assert.equal(writes.length, 1);
  await click("save-permissions");
  assert.deepEqual(writes[1], {
    schoolId: "A", action: "permissions", version: 4,
    settings: { schoolCanManage: true, educatorsCanCustomize: true, educatorsCanAssign: false }
  });
});

test("district-level demo controls change only the chosen school and respect personal copy ownership", async () => {
  const { host, library, click, change, set, title } = interactiveLibrary();
  const actions = [], previews = [];
  await mountSchoolWorksheets(library, {
    demo: true, role: "district_admin", schools: [{ id: "north", name: "North" }, { id: "south", name: "South" }],
    api: () => assert.fail("A demo must not contact the server"), onAction: (...args) => actions.push(args),
    onPreviewChange: (...args) => previews.push(args)
  });
  const preview = role => change("[data-preview-role]", role);
  await click("permissions");
  await set("schoolCanManage", false);
  await set("educatorsCanCustomize", true);
  await set("educatorsCanAssign", false);
  await click("save-permissions");
  await preview("school_admin");
  assert.doesNotMatch(host.innerHTML, /data-studio="(?:edit|permissions|new|fork|hide)"/);
  assert.match(host.innerHTML, /data-studio="assign"/);
  await preview("staff");
  assert.doesNotMatch(host.innerHTML, /data-studio="(?:permissions|assign|schedule)"/);
  await click("assign", 0);
  await click("schedule", 0);
  await click("use", 0);
  assert.equal(actions.length, 1);
  const [action, record, schoolId, role, permissions] = actions[0];
  assert.equal(action, "use");
  assert.equal(record.scope, "district");
  assert.equal(schoolId, "north");
  assert.equal(role, "staff");
  assert.equal(permissions.personal, true);
  assert.equal(permissions.assign, false);
  await click("fork", 0);
  assert.match(host.innerHTML, /Save for me/);
  title.value = "Private educator title";
  await click("save");
  assert.match(host.innerHTML, /Private educator title/);
  await preview("readonly");
  assert.doesNotMatch(host.innerHTML, /Private educator title|data-studio="(?:use|new|assign|schedule)"/);
  await click("use", 0);
  await click("progress", 0);
  assert.deepEqual(actions.map(([key]) => key), ["use", "progress"]);
  await preview("district_admin");
  assert.doesNotMatch(host.innerHTML, /Private educator title/);
  for (const granted of [false, true]) {
    await preview("district_admin");
    await click("permissions");
    await set("educatorsCanCustomize", granted);
    await click("save-permissions");
    await preview("staff");
    assert.equal(host.innerHTML.includes("Private educator title"), granted);
  }
  await change("[data-school]", "south");
  assert.deepEqual(previews.at(-1), ["south", "staff"]);
  assert.doesNotMatch(host.innerHTML, /Private educator title|data-studio="new"/);
  assert.match(host.innerHTML, /data-studio="assign"/);
  await preview("school_admin");
  assert.deepEqual(previews.at(-1), ["south", "school_admin"]);
  assert.match(host.innerHTML, /data-studio="permissions"/);
});

test("live permission revocation clears the educator's in-memory edit and disables catalog assignment", async () => {
  const session = { canEdit: true };
  const schools = [{ id: "north", name: "North" }];
  const connect = async enabled => {
    const view = interactiveLibrary();
    const controls = ["assign-worksheet", "choose-worksheet-student"].map(action => ({ dataset: { action } }));
    view.library.querySelectorAll = selector => selector.includes("data-action") ? controls : [view.card];
    await mountSchoolWorksheets(view.library, {
      session, schools, role: "staff", api: async () => ({
        schoolId: "north", versions: [], hiddenBases: [],
        permissions: { district: false, school: false, personal: enabled, assign: enabled, edit: true }
      })
    });
    assert.equal(controls[0].disabled, !enabled);
    assert.equal(controls[1].disabled, false);
    return view;
  };
  const first = await connect(true);
  await first.click("new");
  first.title.value = "Private unsaved draft";
  first.host.oninput();
  assert.match((await connect(true)).host.innerHTML, /Private unsaved draft/);
  assert.doesNotMatch((await connect(false)).host.innerHTML, /Private unsaved draft|data-studio="new"/);
  assert.doesNotMatch((await connect(true)).host.innerHTML, /Private unsaved draft/);
});

test("a scheduled demo revision survives later edits and respects the school boundary", async () => {
  const { host, library, click, change, title } = interactiveLibrary();
  const scheduled = [];
  await mountSchoolWorksheets(library, {
    demo: true, role: "district_admin", schools: [{ id: "east", name: "East" }, { id: "west", name: "West" }],
    api: () => assert.fail(), onAction: (action, row) => scheduled.push(row)
  });
  await click("schedule", 1);
  const school = scheduled[0];
  assert.equal(school.scope, "school");
  assert.equal(demoWorksheetRevision("west", "custom-" + school.id, "1"), null);
  assert.equal(demoWorksheetRevision("east", "custom-" + school.id, "1").title, school.title);
  await change("[data-scope]", "district");
  await click("new");
  title.value = "District first edition";
  await click("save");
  await click("schedule", 0);
  const district = scheduled[1];
  assert.equal(district.scope, "district");
  await click("edit", district.id);
  title.value = "District second edition";
  await click("save");
  await change("[data-school]", "west");
  assert.match(host.innerHTML, /District second edition/);
  await click("hide", district.id);
  assert.match(host.innerHTML, /Hidden worksheets/);
  await click("show", district.id);
  assert.doesNotMatch(host.innerHTML, /Hidden worksheets/);
  assert.equal(demoWorksheetRevision("west", "custom-" + district.id, "1").title, "District first edition");
  assert.equal(demoWorksheetRevision("east", "custom-" + district.id, "2").title, "District second edition");
  assert.equal(demoWorksheetRevision("east", "custom-" + district.id, "7"), null);
});
