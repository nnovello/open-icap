import test from "node:test";
import assert from "node:assert/strict";
import { fixtures } from "../public/model.mjs";
import { findResource, resourceCatalog, worksheetAIField } from "../public/resource-catalog.mjs";
import { newLearningActivity, validateLearningActivities } from "../public/learning-policy.mjs";
import { applyWorksheetStep, mountWorksheetStarters, readWorksheetForm, worksheetEditor } from "../public/learning-ui.mjs";

const resource = findResource("sample-budget");
const fresh = (r = resource) => newLearningActivity(r, { id: "worksheet", date: "2026-12-17", owner: "Test staff" });
const draft = { worksheetStep: "  Ask about tools on Friday.  " };
const confirmed = { ...draft, worksheetConfirmStep: "on" };

test("a single agreed line from paper updates the plan without transcribing or approving the page", () => {
  const student = fixtures()[0];
  const before = structuredClone(student);
  const data = { ...confirmed, worksheetDate: "2026-12-17", worksheetStatus: "Recorded", worksheetContext: "Planning conversation", "worksheetDocument:scan": "on" };
  const [record] = validateLearningActivities([readWorksheetForm(data, fresh(), resource)]);
  applyWorksheetStep(student, data);
  assert.deepEqual(record.documentIds, ["scan"]);
  assert.ok(Object.values(record.responses).every(value => value === ""));
  assert.ok(Object.values(record.reviews).every(review => review.status === "Needs review"));
  assert.equal(record.shareResponses, false);
  const expected = structuredClone(before);
  expected.nextStep = draft.worksheetStep.trim();
  expected.reviews.career.status = "pending";
  expected.reviews.career.revision++;
  assert.deepEqual(student, expected);
  applyWorksheetStep(student, confirmed);
  assert.deepEqual(student, expected, "saving identical wording keeps the review revision");
});

test("drafts and incomplete starters never replace a plan without an agreed line", () => {
  const student = fixtures()[0];
  const before = structuredClone(student);
  applyWorksheetStep(student, draft);
  applyWorksheetStep(student, { ...draft, worksheetConfirmStep: "off" });
  for (const worksheetStep of ["", "  ", "I will ___", "x".repeat(2001)]) {
    assert.throws(() => applyWorksheetStep(student, { ...confirmed, worksheetStep }), /agreed step/);
  }
  assert.deepEqual(student, before);
});

test("every worksheet shows the escaped current plan and leaves consent unchecked, with no copying from staff records", () => {
  for (const r of resourceCatalog) {
    const html = worksheetEditor(fresh(r), r, [], { mode: "none" }, "<script>current</script>");
    assert.match(html, /&lt;script&gt;current&lt;\/script&gt;/);
    assert.match(html, /Replace the current step/);
    assert.match(html, /name="worksheetConfirmStep"[^>]*>/);
    assert.doesNotMatch(html, /name="worksheetConfirmStep"[^>]*checked/);
    assert.equal((html.match(/data-copy-step=/g) || []).length, r.audience === "student" ? r.questions.length : 0);
    assert.match(html, /data-paper-step/);
    assert.doesNotMatch(html.split("data-step-editor")[1], /data-entry-field/);
  }
});

test("paper entry and selecting one answer keep draft controls local and require fresh consent after edits", () => {
  const source = new EventTarget(), other = new EventTarget(), copy = new EventTarget();
  const target = new EventTarget(), consent = new EventTarget(), skip = new EventTarget();
  const [q1, q2] = resource.questions;
  source.value = "";
  other.value = "Leave this private.";
  copy.dataset = { copyStep: q1.id };
  target.focus = () => { target.focused = true; };
  const submit = {}, pane = {}, note = {};
  const fields = { worksheetStep: target, worksheetConfirmStep: consent,
    [worksheetAIField(resource, q1)]: source, [worksheetAIField(resource, q2)]: other };
  const controls = { "[data-paper-step]": skip, "[data-step-editor]": pane, "[data-step-save-note]": note, 'button[type="submit"]': submit };
  const form = {
    elements: { namedItem: name => fields[name] },
    querySelector: selector => controls[selector],
    querySelectorAll: selector => selector === "[data-copy-step]" ? [copy] : [],
  };
  mountWorksheetStarters(form, fresh(), resource);
  assert.equal(copy.disabled, true);
  skip.dispatchEvent(new Event("click"));
  assert.equal(pane.open, true);
  assert.equal(target.focused, true);
  source.value = "Ask about tools.";
  source.dispatchEvent(new Event("input"));
  assert.equal(copy.disabled, false);
  copy.dispatchEvent(new Event("click"));
  assert.equal(target.value, source.value);
  assert.equal(consent.checked, false);
  consent.checked = true;
  consent.dispatchEvent(new Event("change"));
  assert.equal(submit.textContent, "Save worksheet and step");
  target.value += " Check on Friday.";
  target.dispatchEvent(new Event("input"));
  assert.equal(source.value, "Ask about tools.");
  assert.equal(consent.checked, false);
  assert.equal(submit.textContent, "Save worksheet");
  assert.match(note.textContent, /discarded/);
});

test("conversation pages have individual guides and keep staff answers out of blank prints", async () => {
  const { exportResource } = await import("../public/model.mjs");
  const pages = resourceCatalog.filter(x => x.conversation);
  assert.equal(pages.length, 8);
  for (const r of pages) {
    const paper = exportResource(r.id).html;
    assert.ok(paper.includes(r.conversation.code));
    assert.ok(paper.includes("Our next move"));
    assert.ok(!paper.includes(r.conversation.open));
    const ui = worksheetEditor(fresh(r), r, [], {mode:"none"}, "Private current step");
    assert.match(ui, /data-draft-for="family"/);
    assert.match(ui, /data-draft-for="student"/);
    assert.doesNotMatch(ui.split("data-follow-up")[1], /textarea[^>]*name=|Private current step/);
  }
});
