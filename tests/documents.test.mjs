import test from "node:test";
import assert from "node:assert/strict";
import { fixtures, exportStudent, exportResource, printableResources, documentAudiences } from "../public/model.mjs";

function sensitiveStudent() {
  const student = fixtures()[0];
  student.tierReason = "PRIVATE-TIER";
  student.supports = [{ progress: "PRIVATE-SUPPORT" }];
  student.reviews.career.reason = "PRIVATE-REVIEW";
  student.reviews.career.reference = "PRIVATE-LOCATION";
  student.wbl = { opportunity: "PRIVATE-PLACEMENT" };
  return student;
}

test("each student document has an audience notice and preserves the handout allowlist", () => {
  const student = sensitiveStudent();
  student.studentVoice = '<img src="https://example.test/track" onerror="alert(1)">';
  for (const documentType of ["plan", "annual", "resource", "packet"]) {
    const { html, audienceLabel } = exportStudent(student, { documentType });
    assert.equal(audienceLabel, documentAudiences.student);
    assert.match(html, /class="audience">For Review With Students/);
    assert.match(html, /class="print-footer">For Review With Students/);
    assert.ok(!html.includes("PRIVATE-"), documentType);
    assert.ok(!html.includes("<img"), documentType);
    assert.ok(!html.includes("<script"), documentType);
  }
});

test("annual review stands alone and blank versions omit recorded responses", () => {
  const student = sensitiveStudent();
  for (const key of ["goal", "benchmark", "studentVoice", "nextStep", "annualChanges", "annualDate"]) student[key] = "RECORDED-" + key;
  const annual = exportStudent(student, { documentType: "annual" }).html;
  assert.match(annual, /RECORDED-annualChanges/);
  assert.match(annual, /RECORDED-nextStep/);
  assert.ok(!annual.includes("RECORDED-goal"));
  for (const documentType of ["plan", "annual", "resource", "packet"]) {
    const blank = exportStudent(student, { documentType, mode: "blank" }).html;
    assert.ok(!blank.includes("RECORDED-"), documentType);
    assert.match(blank, /class="(?:answer|worksheet-answer)"/);
    assert.ok(blank.includes(student.name));
  }
});

test("meeting packet contains separately paginated plan, annual review and chosen worksheet", () => {
  const html = exportStudent(sensitiveStudent(), { documentType: "packet", resourceId: "career-conversation" }).html;
  assert.equal((html.match(/<section class="document-section">/g) || []).length, 3);
  assert.match(html, /Student plan/);
  assert.match(html, /Annual review/);
  assert.ok(html.includes(printableResources.find((resource) => resource.id === "career-conversation").title));
  assert.match(html, /break-before:page/);
});

test("resources derive their label from template metadata and reject incompatible handouts", () => {
  assert.equal(new Set(printableResources.map((item) => item.id)).size, printableResources.length);
  for (const resource of printableResources) {
    const output = exportResource(resource.id);
    assert.equal(output.audienceLabel, documentAudiences[resource.audience]);
    assert.ok(output.html.includes(output.audienceLabel));
    assert.ok(output.html.includes("Version " + resource.version));
  }
  assert.throws(() => exportResource("unknown"));
  assert.throws(() => exportStudent(sensitiveStudent(), { documentType: "resource", resourceId: "review-preparation" }));
  assert.throws(() => exportStudent(sensitiveStudent(), { documentType: "packet", resourceId: "review-preparation" }));
  assert.throws(() => exportStudent(sensitiveStudent(), { documentType: "other" }));
  assert.throws(() => exportStudent(sensitiveStudent(), { audience: "transfer", mode: "blank" }));
  const transfer = exportStudent(sensitiveStudent(), { audience: "transfer", audienceLabel: "For Review With Students" });
  assert.equal(transfer.audienceLabel, documentAudiences.transfer);
  assert.match(transfer.html, /Receiving School Staff Use Only — Do NOT Show to Students/);
});
