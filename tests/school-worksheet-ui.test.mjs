import test from "node:test";
import assert from "node:assert/strict";
import { resourceCatalog } from "../public/resource-catalog.mjs";
import { validateSchoolWorksheet } from "../public/school-worksheet-policy.mjs";
import { mountSchoolWorksheets, schoolWorksheetCopy, schoolWorksheetPrint } from "../public/school-worksheets.mjs";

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
