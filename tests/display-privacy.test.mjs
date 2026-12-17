import test from "node:test";
import assert from "node:assert/strict";
import { createDisplayPrivacy, createDisplayPrivacyIdleTimer } from "../public/display-privacy.mjs";
import { fixtures } from "../public/model.mjs";
import { aiSearchMarkup } from "../public/ai-search.mjs";

test("visible details hide after ten seconds of inactivity and stay hidden", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const events = new EventTarget();
  let hidden = 0;
  const timer = createDisplayPrivacyIdleTimer(events, () => hidden++);
  t.mock.timers.tick(20_000);
  assert.equal(hidden, 0, "Hidden mode must not run an idle action");
  timer.setVisible(true);
  for (const event of ["mousemove", "mousedown", "wheel", "pointerdown", "touchstart", "keydown"]) {
    t.mock.timers.tick(9_999);
    assert.equal(hidden, 0);
    events.dispatchEvent(new Event(event));
  }
  t.mock.timers.tick(9_999);
  assert.equal(hidden, 0);
  t.mock.timers.tick(1);
  assert.equal(hidden, 1);
  events.dispatchEvent(new Event("mousemove"));
  t.mock.timers.tick(20_000);
  assert.equal(hidden, 1, "Mouse activity must never reveal details again");
  timer.setVisible(true);
  t.mock.timers.tick(5_000);
  timer.setVisible(false);
  t.mock.timers.tick(10_000);
  assert.equal(hidden, 1, "Manual hiding cancels the pending idle action");
  timer.setVisible(true);
  timer.dispose();
  events.dispatchEvent(new Event("mousemove"));
  t.mock.timers.tick(10_000);
  assert.equal(hidden, 1);
});

test("hidden workspace search never echoes a previous personal query", () => {
  const markup = aiSearchMarkup({ mode: "none" }, "private@example.test", false);
  assert.ok(!markup.includes("private@example.test"));
  assert.ok(!/id="workspace-query"[^>]*disabled/.test(markup));
  assert.ok(!/aria-label="Search workspace" disabled/.test(markup));
});

test("aliases are stable, distinct, and reset to hidden for a new page session", () => {
  const privacy = createDisplayPrivacy();
  const records = [
    { id: "sensitive-id-1", name: "Sofía Martínez" },
    { id: "sensitive-id-2", name: "Sofía Martínez" },
  ];
  assert.equal(privacy.student(records[0]), "Student 001");
  assert.equal(privacy.student(records[1]), "Student 002");
  assert.equal(privacy.student({ ...records[0], name: "Changed name" }), "Student 001");
  assert.equal(privacy.avatar("Sofía Martínez"), "••");
  assert.ok(!privacy.text("Contact: private@example.test; 555-123-4567").includes("private@example.test"));
  privacy.visible = true;
  assert.equal(privacy.student(records[0]), records[0].name);
  assert.equal(privacy.avatar("Sofía Martínez"), "SM");
  assert.equal(privacy.text("Original narrative"), "Original narrative");
  privacy.visible = false;
  assert.equal(privacy.student(records[0]), "Student 001");
  assert.equal(createDisplayPrivacy().visible, false);
  assert.equal(records[0].name, "Sofía Martínez");
});

test("workspace masks student details, preserves staff identities, and gates student edits and exports", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const students = fixtures().slice(0, 3);
  const secret = "private@example.test · 555-123-4567 · 123 Private Street";
  const student = students[1];
  for (const key of ["goal", "benchmark", "studentVoice", "nextStep", "annualChanges", "tierReason", "tierStudentInput"])
    student[key] = secret;
  student.reviews.career.reference = secret;
  student.supports[0].title = secret;
  student.supports[0].progress = secret;
  student.wbl = { opportunity: secret, term: secret, connection: secret, updated: "2026-10-20", funding: false };
  student.readiness = { rwc: { option: secret, status: "Planned" } };
  const listeners = {};
  const elements = Object.fromEntries(["#root", "#drawer-root", "#modal", "#toast"].map((key) => [key, {
    innerHTML: "", open: false, events: {}, querySelector: () => null, querySelectorAll: () => [],
    addEventListener(name, fn) { this.events[name] = fn; },
    showModal() { this.open = true; },
    close() { this.open = false; this.innerHTML = ""; this.events.close?.(); },
  }]));
  const originals = Object.fromEntries(["document", "location", "window", "fetch"].map((key) => [key, globalThis[key]]));
  let writes = 0;
  Object.assign(globalThis, {
    document: {
      querySelector: (key) => elements[key],
      addEventListener: (name, fn) => { listeners[name] = fn; },
      body: { style: {} },
    },
    location: { pathname: "/app", search: "" },
    window: { scrollTo() {}, addEventListener() {}, setInterval() {} },
    fetch: async (path, options) => {
      if (options.method !== "GET") writes++;
      const payload = path === "/api/bootstrap" ? {
        session: { name: "Private Administrator", district: "Test district", role: "district_admin" },
        entitled: true,
        account: { canManage: false, ai: { mode: "none", version: 0, available: { none: true } }, billing: null },
        requests: [{ id: "r1", student_id: student.id, type: "Access", requester: secret, received: "2026-11-20", due: "2027-01-04", status: "Identity review" }],
        audit: [{ created_at: "2026-11-20T12:00:00Z", actor: "Private Administrator", action: secret, student_id: student.id }],
        schools: [student.school],
      } : path.startsWith("/api/privacy/requests") ? { requests: [{ id: "r1", student_id: student.id, type: "Access", requester: secret, received: "2026-11-20", due: "2027-01-04", status: "Identity review" }], cursor: null } : path.includes("/evidence") ? { documents: [], cursor: null } : { students, cursor: "" };
      return new Response(JSON.stringify(payload));
    },
  });
  const click = (dataset) => listeners.click({ target: { closest: () => ({ dataset }) } });
  const assertMasked = () => {
    const markup = Object.values(elements).map((el) => el.innerHTML).join("");
    for (const name of [...students.map((s) => s.name), secret])
      assert.ok(!markup.includes(name), `Private text leaked: ${name}`);
  };
  try {
    await import("../public/app.mjs?privacy-ui");
    await new Promise((resolve) => setImmediate(resolve));
    assertMasked();
    assert.doesNotMatch(elements["#root"].innerHTML, /data-demo-role|FICTIONAL DATA/);
    assert.ok(elements["#root"].innerHTML.includes('aria-label="Account menu. Signed in as Private Administrator, District administrator"'));
    assert.match(elements["#root"].innerHTML, /class="sidebar-school-logo"/);
    assert.match(elements["#root"].innerHTML, /class="workspace-search-controls">[\s\S]*?class="search-mode [\s\S]*?data-privacy-context="topbar"[\s\S]*?<\/div>\s*<section id="workspace-search-results"/);
    assert.match(elements["#root"].innerHTML, /aria-pressed="false"/);
    assert.match(elements["#root"].innerHTML, /role="tooltip">Click to reveal full student names/);
    for (const page of ["students", "queue", "privacy", "account", "reports"]) {
      click({ page });
      assertMasked();
      assert.ok(elements["#root"].innerHTML.includes("Private Administrator"), `Account identity must remain visible on ${page}`);
    }
    click({ page: "students" });
    assert.ok(elements["#root"].innerHTML.includes(`value="1">${students[1].owner}</option>`));
    for (const staff of students.map((s) => s.owner))
      assert.ok(elements["#root"].innerHTML.includes(staff), "Staff owners must remain visible");
    listeners.change({ target: { dataset: { filter: "owner" }, value: "1" } });
    assert.match(elements["#root"].innerHTML, /1 students/);
    assert.match(elements["#root"].innerHTML, /Student 002/);
    click({ action: "clear-filters" });
    click({ action: "queue-filter", value: "supports" });
    assertMasked();
    click({ page: "students" });
    click({ student: student.id });
    for (const tab of ["overview", "evidence", "supports", "wbl", "history"]) {
      click({ action: "student-tab", value: tab });
      await new Promise((resolve) => setImmediate(resolve));
      assertMasked();
    }
    click({ action: "student-tab", value: "overview" });
    for (const action of ["review", "edit-plan", "export", "choose-export", "privacy-request", "privacy-step", "add-student", "csv"]) {
      click({ action, id: student.id, req: "career" });
      assert.match(elements["#modal"].innerHTML, /Student information is hidden/);
      assert.ok(!elements["#modal"].innerHTML.includes("<form"));
      assertMasked();
      click({ action: "close-modal" });
    }
    click({ action: "toggle-privacy", privacyContext: "topbar" });
    assert.ok(elements["#drawer-root"].innerHTML.includes(student.name));
    assert.ok(elements["#drawer-root"].innerHTML.includes(secret));
    assert.ok(elements["#root"].innerHTML.includes("Private Administrator"));
    assert.match(elements["#root"].innerHTML, /data-privacy-context="topbar" aria-label="Hide student information" aria-pressed="true"/);
    click({ action: "toggle-privacy", privacyContext: "topbar" });
    assertMasked();
    click({ action: "toggle-privacy", privacyContext: "topbar" });
    t.mock.timers.tick(9_999);
    assert.ok(elements["#drawer-root"].innerHTML.includes(student.name));
    listeners.mousemove();
    t.mock.timers.tick(9_999);
    assert.ok(elements["#drawer-root"].innerHTML.includes(student.name));
    t.mock.timers.tick(1);
    assertMasked();
    assert.match(elements["#root"].innerHTML, /data-privacy-context="topbar" aria-label="Reveal student information" aria-pressed="false"/);
    listeners.mousemove();
    t.mock.timers.tick(20_000);
    assertMasked();
    assert.equal(student.goal, secret, "Masking must never change original records");
    assert.equal(writes, 0, "No record writes or exports before explicit reveal");
  } finally {
    await new Promise((resolve) => setImmediate(resolve));
    Object.assign(globalThis, originals);
  }
});
