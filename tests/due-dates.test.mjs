import test from "node:test";
import assert from "node:assert/strict";
import { TODAY, emptyStudent, nextDue, compareDueDates, studentsByNextDue, rollPortfolio } from "../public/model.mjs";

const student = (id = "one") => emptyStudent({ id, name: `Name ${id}`, school: "School", owner: "Owner", grade: 9 });

test("next due includes overdue check-ins and applicable unfinished requirements only", () => {
  const s = student();
  assert.equal(nextDue(s), null);
  s.tierReview = "2026-12-03";
  s.supports = [
    { status: "Completed", due: "2026-01-01" },
    { status: "Paused", due: "2026-02-01" },
    { status: "Planned", due: "2026-11-25" },
    { status: "Active", due: "2026-11-24" },
  ];
  s.reviews.aidPractice.due = "2026-01-01"; // Not applicable in this year/grade.
  s.reviews.career.due = "2026-11-19";
  assert.deepEqual(nextDue(s), { date: "2026-11-19", label: "Requirement completion" });
  assert.deepEqual(nextDue(s, "academic"), { date: "2026-11-24", label: "Support check-in" });
  s.reviews.career.status = "reviewed";
  s.reviews.career.reviewedRevision = s.reviews.career.revision;
  assert.equal(nextDue(s).date, "2026-11-24");
  s.reviews.career.revision++; // Changed records need review again.
  assert.equal(nextDue(s).date, "2026-11-19");
  s.reviews.career.status = "not_applicable";
  assert.equal(nextDue(s).date, "2026-11-24");
  s.supports = [];
  assert.equal(nextDue(s).date, "2026-12-03");
  assert.equal(rollPortfolio(s, "2027–28").reviews.career.due, "");
});

test("deadline ordering is chronological, stable on ties, undated last and leaves the roster intact", () => {
  const list = [student("none"), student("later"), student("early"), student("tie")];
  list[1].tierReview = "2027-01-01";
  list[2].tierReview = list[3].tierReview = "2026-11-01";
  assert.deepEqual(studentsByNextDue(list).map((s) => s.id), ["early", "tie", "later", "none"]);
  assert.deepEqual(list.map((s) => s.id), ["none", "later", "early", "tie"]);
  assert.equal(compareDueDates(null, undefined), 0);
});

test("Try It keeps one overdue student first and every other deadline in the future as the calendar advances", async (t) => {
  for (const [now, today] of [
    ["2026-11-21T19:00:00Z", "2026-11-21"],
    ["2027-01-01T06:30:00Z", "2026-12-31"], // Still December 31 in Denver.
    ["2027-01-01T19:00:00Z", "2027-01-01"],
    ["2028-02-27T19:00:00Z", "2028-02-27"], // Leap day.
    ["2028-03-11T19:00:00Z", "2028-03-11"], // Spring DST change.
    ["2028-11-04T19:00:00Z", "2028-11-04"], // Fall DST change.
  ]) {
    await t.test(today, async (t) => {
      t.mock.timers.enable({ apis: ["Date"], now: new Date(now) });
      const model = await import(`../public/model.mjs?demo-calendar=${now}`);
      assert.equal(model.TODAY, today);
      const roster = model.studentsByNextDue(model.fixtures());
      const offset = (date) => (Date.parse(date) - Date.parse(today)) / 86_400_000;
      assert.equal(roster.length, 100);
      assert.equal(roster[0].id, "s2");
      assert.equal(offset(model.nextDue(roster[0]).date), -7);
      assert.equal(roster.filter((s) => model.nextDue(s).date < today).length, 1);
      for (const s of roster) {
        assert.ok(offset(s.tierReview) >= 21 && offset(s.tierReview) <= 34);
        for (const support of s.supports) {
          const days = offset(support.due);
          assert.ok(s.id === "s2" ? days === -7 : days >= 3 && days <= 16);
        }
      }
      const future = roster.slice(1).map((s) => model.nextDue(s).date);
      assert.ok(future.every((date) => date > today));
      assert.deepEqual(future, [...future].sort());
      assert.ok(new Set(future).size > 1, "Future dates are staggered");
    });
  }
});

test("overview, paginated student list and every queue tab render deadline columns in date order", async () => {
  const students = Array.from({ length: 102 }, (_, i) => student(`s${i}`));
  students[0].tierReview = "2026-12-20";
  students[100].reviews.career.due = "2026-11-19";
  students[101].supports = [{ id: "support", title: "Private support", status: "Active", due: "2026-11-24", domain: "A", owner: "Owner" }];
  students[100].supports = [{ id: "done", title: "Done support", status: "Completed", due: "2026-01-01", domain: "A", owner: "Owner" }];
  students[101].reviews.academic.status = "pending";
  students[101].reviews.academic.due = "2026-11-23";
  const elements = Object.fromEntries(["#root", "#drawer-root", "#modal", "#toast"].map((key) => [key, { innerHTML: "", querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }]));
  const listeners = {};
  const originals = Object.fromEntries(["document", "location", "window", "fetch"].map((key) => [key, globalThis[key]]));
  const click = (dataset) => listeners.click({ target: { closest: () => ({ dataset }) } });
  const body = () => elements["#root"].innerHTML.match(/<tbody>([\s\S]*?)<\/tbody>/)[1];
  const dates = () => [...body().matchAll(/datetime="([^"]+)"/g)].map((m) => m[1]);
  const sorted = () => assert.deepEqual(dates(), [...dates()].sort());
  Object.assign(globalThis, {
    document: { querySelector: (key) => elements[key], addEventListener: (name, fn) => { listeners[name] = fn; }, body: { style: {} } },
    location: { pathname: "/app", search: "" },
    window: { scrollTo() {}, addEventListener() {}, setInterval() {} },
    fetch: async (path) => new Response(JSON.stringify(path === "/api/bootstrap" ? {
      session: { name: "Administrator", role: "district_admin", district: "District" }, entitled: true,
      account: { canManage: false, ai: { mode: "none" }, billing: null }, requests: [], audit: [], schools: ["School"],
    } : path.startsWith("/api/privacy/requests") ? { requests: [], cursor: null } : { students, cursor: "" })),
  });
  try {
    await import("../public/app.mjs?due-date-ui");
    await new Promise((resolve) => setImmediate(resolve));
    assert.match(elements["#root"].innerHTML, /Next action due/);
    assert.deepEqual(dates(), ["2026-11-19", "2026-11-23", "2026-12-20"]);
    click({ page: "students" });
    sorted();
    for (const row of body().matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)) {
      const date = row[1].match(/datetime="([^"]+)"/)?.[1];
      assert.equal(row[1].includes('aria-label="Past due"'), Boolean(date && date < TODAY), "Only overdue actions receive the exclamation icon");
    }
    assert.match(elements["#root"].innerHTML, /Support<\/th><th scope="col" aria-sort="ascending">Next action due<\/th><th scope="col"><span class="sr-only">Open student/);
    assert.ok(!elements["#root"].innerHTML.includes("<th>Documentation reviewed</th>"));
    assert.match(body(), /<tr class="student-record-row" data-student="s100">/);
    assert.match(body(), /<td><span class="due-date[^]*?<\/td><td><button class="icon-button row-arrow"/);
    assert.ok(body().indexOf('data-student="s100"') < body().indexOf('data-student="s0"'));
    assert.equal((body().match(/<tr\b/g) || []).length, 100);
    click({ action: "roster-next" });
    assert.equal((body().match(/<tr\b/g) || []).length, 2);
    assert.deepEqual(dates(), []);
    click({ page: "queue" });
    for (const value of ["", "pending", "missing", "supports"]) {
      click({ action: "queue-filter", value });
      assert.match(elements["#root"].innerHTML, /aria-sort="ascending">Next action due/);
      sorted();
      assert.ok(!body().includes("2026-01-01"), "Completed supports must not drive due dates");
      if (value === "pending") assert.deepEqual(dates(), ["2026-11-23"]);
      if (value === "supports") assert.deepEqual(dates(), ["2026-11-24"]);
    }
  } finally {
    Object.assign(globalThis, originals);
  }
});
