import test from "node:test";
import assert from "node:assert/strict";
import {
  fixtures,
  TODAY,
  DEMO_DISTRICT,
  requirements,
  exportStudent,
} from "../public/model.mjs";
import { requirementGuides, authorityLabel } from "../public/guidance.mjs";

test("Try It enters a complete 100-student fictional district without production access", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const students = fixtures();
  assert.equal(students.length, 100);
  assert.equal(new Set(students.map((s) => s.id)).size, 100);
  assert.equal(new Set(students.map((s) => s.name)).size, 100);
  for (const grade of [9, 10, 11, 12])
    assert.equal(students.filter((s) => s.grade === grade).length, 25);
  for (const s of students)
    for (const r of requirements)
      assert.ok(s.reviews[r.id], `${s.id}: ${r.id}`);
  assert.ok(students.some((s) => s.name.includes("í")));
  assert.ok(students.some((s) => s.name.includes("-")));

  const elements = Object.fromEntries(
    ["#root", "#drawer-root", "#modal", "#toast"].map((k) => [
      k,
      { innerHTML: "", querySelector: () => null, querySelectorAll: () => [], addEventListener() {} },
    ]),
  );
  const listeners = {};
  const assertDemoDeadlines = (count) => {
    const dates = [...elements["#root"].innerHTML.matchAll(/datetime="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(dates.length, count);
    assert.ok(dates[0] < TODAY);
    assert.ok(dates.slice(1).every((date) => date > TODAY));
    assert.deepEqual(dates, [...dates].sort());
    assert.equal((elements["#root"].innerHTML.match(/aria-label="Past due"/g) || []).length, 1);
  };
  const reviewForm = { querySelectorAll: () => [] };
  elements["#modal"].showModal = () => {
    elements["#modal"].open = true;
  };
  elements["#modal"].querySelector = (selector) =>
    selector === "form" ? reviewForm : null;
  let protectedRequests = 0;
  const originals = {
    document: globalThis.document,
    location: globalThis.location,
    window: globalThis.window,
    fetch: globalThis.fetch,
  };
  Object.assign(globalThis, {
    document: {
      querySelector: (k) => elements[k],
      addEventListener: (name, fn) => {
        listeners[name] = fn;
      },
      body: { style: {} },
    },
    location: { pathname: "/demo" },
    window: { scrollTo: () => {}, addEventListener() {}, setInterval() {} },
    fetch: async (url) => {
      if (url === "/api/demo/ai/config") return Response.json({ available: { full: false, safe: false, none: true } });
      protectedRequests++;
      throw Error("Demo must not access production services.");
    },
  });
  try {
    await import("../public/app.mjs");
    await new Promise((resolve) => setImmediate(resolve));
    assert.ok(elements["#root"].innerHTML.includes(DEMO_DISTRICT));
    assert.match(elements["#root"].innerHTML, /src="\/demo-district-logo\.png"/);
    assert.ok(
      elements["#root"].innerHTML.includes("100 students in this view"),
    );
    assert.ok(
      elements["#root"].innerHTML.includes(
        "Individual Career and Academic Plan",
      ),
    );
    assert.match(elements["#root"].innerHTML, /Account menu. Signed in as Jordan Ellis, District administrator/);
    assertDemoDeadlines(5);
    listeners.click({ target: { closest: () => ({ dataset: { page: "account" } }) } });
    assert.match(elements["#root"].innerHTML, /full administrator access/);
    assert.match(elements["#root"].innerHTML, /id="district-logo-form"/);
    assert.match(elements["#root"].innerHTML, /type="submit">Save AI mode/);
    assert.match(elements["#root"].innerHTML, /Try It has full District Admin access/);
    assert.match(elements["#root"].innerHTML, /<option value="school_admin"/);
    assert.match(elements["#root"].innerHTML, /data-staff-member="demo-school-admin"/);
    assert.match(elements["#root"].innerHTML, /data-staff-member="demo-educator"/);
    listeners.click({
      target: { closest: () => ({ dataset: { page: "guide" } }) },
    });
    assert.ok(
      elements["#root"].innerHTML.includes(
        "Which parts are required, and which are local choices?",
      ),
    );
    assert.ok(
      elements["#root"].innerHTML.includes("ICAP terms in everyday language"),
    );
    listeners.click({
      target: { closest: () => ({ dataset: { page: "compliance" } }) },
    });
    for (const r of requirements) {
      assert.ok(
        elements["#root"].innerHTML.includes(requirementGuides[r.id].title),
      );
      assert.ok(elements["#root"].innerHTML.includes(authorityLabel(r)));
    }
    assert.ok(
      elements["#root"].innerHTML.includes(
        "No applicable records in this view",
      ),
    );
    assert.ok(!elements["#root"].innerHTML.includes("§CDE guidance"));
    listeners.click({
      target: { closest: () => ({ dataset: { page: "students" } }) },
    });
    assert.equal(
      (elements["#root"].innerHTML.match(/class="student-name"/g) || []).length,
      100,
    );
    assertDemoDeadlines(100);
    listeners.click({
      target: { closest: () => ({ dataset: { student: "s3" } }) },
    });
    assert.ok(elements["#drawer-root"].innerHTML.includes("Student 003"));
    assert.ok(!elements["#drawer-root"].innerHTML.includes("Sofía Martínez"));
    listeners.click({
      target: { closest: () => ({ dataset: { action: "toggle-privacy", privacyContext: "portfolio" } }) },
    });
    assert.ok(elements["#drawer-root"].innerHTML.includes("Sofía Martínez"));
    listeners.click({
      target: {
        closest: () => ({
          dataset: { action: "review", id: "s3", req: "assessment" },
        }),
      },
    });
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(elements["#modal"].open, true);
    assert.ok(
      elements["#modal"].innerHTML.includes(
        "Other relevant assessment records still need attention",
      ),
    );
    assert.ok(elements["#modal"].innerHTML.includes("Suggested documentation"));
    assert.ok(
      elements["#modal"].innerHTML.includes(
        "Where is the supporting record stored?",
      ),
    );
    assert.ok(elements["#modal"].innerHTML.includes('name="status"'));
    assert.ok(exportStudent(students[2]).html.includes("Sofía Martínez"));
    assert.equal(protectedRequests, 0);
  } finally {
    Object.assign(globalThis, originals);
  }
});
