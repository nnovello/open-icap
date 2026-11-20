import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { emptyStudent, YEAR } from "../public/model.mjs";
const origin = "http://127.0.0.1:8787";
const key = (
  await readFile(new URL("../.dev-access-key", import.meta.url), "utf8")
).trim();
const login = await fetch(origin + "/auth/bootstrap", {
  method: "POST",
  headers: { Origin: origin, "Content-Type": "application/json" },
  body: JSON.stringify({ token: key }),
});
assert.equal(login.status, 200, "Operator login");
const cookie = login.headers.get("Set-Cookie")?.split(";")[0];
assert.ok(cookie, "Session cookie");
async function call(path, body, method = body ? "POST" : "GET") {
  const r = await fetch(origin + path, {
    method,
    headers: {
      Origin: origin,
      Cookie: cookie,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const b = await r.json();
  assert.ok(r.ok, path + ": " + (b.error || r.status));
  return b;
}
const boot = await call("/api/bootstrap");
assert.ok(boot.entitled);
const s = emptyStudent({
  id: "qa_" + crypto.randomUUID(),
  name: "Alex Morgan (fictional example)",
  school: boot.schools[0],
  grade: 11,
  owner: "School advising team",
});
let created = false;
try {
  const added = await call("/api/students", { student: s });
  created = true;
  added.student.goal = "Explore a community-college nursing pathway.";
  added.student.benchmark =
    "Compare two programs and review next-year courses by March.";
  added.student.studentVoice =
    "I want to understand the costs and hands-on learning options.";
  added.student.nextStep =
    "Meet with my advisor to compare program requirements.";
  const saved = await call(
    "/api/students/" + s.id,
    { student: added.student, version: 1, action: "Plan updated" },
    "PUT",
  );
  assert.equal(saved.student.version, 2);
  const roster = await call("/api/students");
  assert.ok(roster.students.some((x) => x.id === s.id));
  const doc = await call("/api/exports/" + s.id, {
    audience: "student",
    recipient: "Fictional example student",
    purpose: "Local QA example",
    basis: "parent_eligible",
    verified: true,
  });
  assert.ok(doc.html.includes("Explore a community-college nursing pathway."));
  await writeFile(
    new URL("../docs/sample-planning-summary.html", import.meta.url),
    doc.html,
  );
  const start = Number(s.year.slice(0, 4)) + 1,
    year = `${start}–${String(start + 1).slice(-2)}`;
  const rolled = await call("/api/rollover/" + s.id, {
    year,
    version: 2,
    confirm: true,
  });
  assert.equal(rolled.student.version, 3);
  const history = await call("/api/history/" + s.id);
  assert.equal(history.versions.length, 3);
  const old = await call("/api/history/" + s.id + "?version=2");
  assert.equal(old.student.year, YEAR);
  console.log(
    "Local HTTP checks passed: login, scoped persistence, update, export, rollover and history.",
  );
} finally {
  if (created)
    await call(
      "/api/records/" + s.id,
      {
        reason: "Remove generated fictional local QA record",
        confirmName: s.name,
        confirm: true,
      },
      "DELETE",
    );
}
