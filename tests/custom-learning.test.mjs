import test from "node:test";
import assert from "node:assert/strict";
import { exportResource, exportStudent, fixtures, validateDocumentOptions } from "../public/model.mjs";
import { activityResource, customWorksheetResource } from "../public/school-worksheet-policy.mjs";
import { findResource, worksheetAIField } from "../public/resource-catalog.mjs";
import { newLearningActivity, plannedWorksheetRecord, reconcileLearningActivities, validateLearningActivities } from "../public/learning-policy.mjs";
import { mountWorksheetStarters, readWorksheetForm, topicWorksheets, worksheetEditor } from "../public/learning-ui.mjs";
import { worksheetAssignmentGroups, worksheetProgress } from "../public/worksheet-progress.mjs";
import { buildSearchContext } from "../public/search-context.mjs";
import { validateAIRequest } from "../src/ai.mjs";

const record = {
  id: "504c84b4-0505-4b11-9e7b-cde51ac97709", version: 2, scope: "school",
  title: "Transportation <img>", intro: "Think about time & cost.",
  questions: [
    { q: "PRIVATE-PROMPT <script>Which route?</script>", hint: "Check <times>", opts: ["Bike", "Bus & rail"] },
    { q: "Who can help?", hint: "", opts: [] },
  ],
};
const metadata = { id: "saved-copy", date: "2026-12-17", owner: "Test staff" };
const handout = { documentType: "resource", resourceId: "custom-" + record.id, resourceVersion: "2", activityId: metadata.id };

test("custom worksheet activities preserve a minimal independent version and reject template changes", () => {
  for (const scope of ["personal", "school", "district"]) {
    const resource = customWorksheetResource({ ...record, scope, schoolId: "excluded", assignedBy: "excluded" });
    const saved = newLearningActivity(resource, metadata);
    assert.deepEqual(saved.reviews, {});
    assert.deepEqual(saved.responses, { "step-1": "", "step-2": "" });
    assert.equal(findResource(saved.resourceId), undefined);
    resource.custom.questions[0].opts.pop();
    assert.deepEqual(saved.template.questions, record.questions);
    const [validated] = validateLearningActivities([saved]);
    assert.notEqual(validated.template, saved.template);
    assert.doesNotMatch(JSON.stringify(validated), /excluded/);
    assert.equal(activityResource(validated).custom.scope, scope);
    for (const patch of [
      { template: undefined }, { resourceVersion: "1" }, { resourceId: "custom-" + crypto.randomUUID() },
      { responses: { "step-3": "Wrong question" } }, { reviews: { career: {} } },
    ]) assert.throws(() => validateLearningActivities([{ ...saved, ...patch }]));
    const changed = structuredClone(validated);
    changed.template.questions[0].q = "A different prompt";
    assert.throws(() => reconcileLearningActivities([validated], validateLearningActivities([changed]), {}), /original template/);
    const edited = structuredClone(validated);
    edited.responses["step-1"] = "Bus";
    reconcileLearningActivities([validated], [edited], {});
    assert.equal(edited.revision, 2);
    assert.deepEqual(edited.template, validated.template);
  }
  const builtIn = newLearningActivity(findResource("sample-budget"), metadata);
  assert.ok(!Object.hasOwn(builtIn, "template"));
  assert.ok(!Object.hasOwn(validateLearningActivities([builtIn])[0], "template"));
});

test("saved versions appear under Supports and in separate progress groups, without AI, source or catalog claims", () => {
  const first = customWorksheetResource(record);
  const second = customWorksheetResource({ ...record, version: 3, title: "A new route" });
  let student = plannedWorksheetRecord(fixtures()[0], first, metadata);
  student = plannedWorksheetRecord(student, second, { ...metadata, id: "second" });
  const saved = student.learningActivities[0];
  saved.responses["step-1"] = "PRIVATE-ANSWER";
  saved.status = "Recorded";
  const topic = { id: "support-I", domain: "I", independent: true };
  const html = topicWorksheets(student, topic, [], true);
  assert.match(html, /Transportation &lt;img&gt;/);
  assert.match(html, /A new route/);
  assert.match(html, /PRIVATE-ANSWER/);
  assert.match(html, /data-action="upload-worksheet"/);
  assert.doesNotMatch(html, /<script>|<img>|data-resource="custom-/);
  assert.doesNotMatch(topicWorksheets(student, topic, [], false), /PRIVATE-|Transportation &lt;img&gt;|A new route/);
  assert.doesNotMatch(topicWorksheets(student, { component: "career" }, [], true), /PRIVATE-/);
  const groups = worksheetAssignmentGroups([student]);
  assert.equal(groups.length, 2);
  assert.equal(groups.find(g => g.resource.version === "2").members[0].completion, "completed");
  assert.equal(groups.find(g => g.resource.version === "3").members[0].completion, "not_started");
  const progress = worksheetProgress([student], {}, { visible: false });
  assert.doesNotMatch(progress, /PRIVATE-|<img>|Transportation &lt;img&gt;|A new route/);
  assert.match(worksheetProgress([student], {}, { visible: true, nameFor: s => s.name }), /Transportation &lt;img&gt;/);
  assert.doesNotMatch(buildSearchContext("ICAP overview", [student]).modelContext, /PRIVATE-/);
  const editor = worksheetEditor(saved, first, [], { mode: "full", available: { full: false } });
  assert.match(editor, /Check &lt;times&gt;/);
  assert.match(editor, /Bus &amp; rail/);
  assert.match(editor, /data-worksheet-choice="step-1"/);
  assert.match(editor, /data-copy-step="step-1"/);
  assert.doesNotMatch(editor, /data-entry-field|data-worksheet-ai|data-worksheet-starter|<script>|<img>/);
  assert.throws(() => validateAIRequest({ field: worksheetAIField(first, first.questions[0]), version: 1 }));
});

test("choice buttons preserve typed notes, support copying a step and save ordinary responses", () => {
  const resource = customWorksheetResource(record);
  const [question] = resource.questions;
  const key = worksheetAIField(resource, question);
  const saved = newLearningActivity(resource, metadata);
  const choice = new EventTarget(), copy = new EventTarget(), field = new EventTarget();
  choice.dataset = { worksheetChoice: question.id, choiceIndex: "1" };
  copy.dataset = { copyStep: question.id };
  Object.assign(field, { maxLength: 1500, value: "", focus() {} });
  const draft = new EventTarget();
  draft.focus = () => {};
  const fields = { worksheetStep: draft, worksheetShare: { checked: true }, worksheetConfirmStep: new EventTarget(), [key]: field };
  const buttons = { "[data-custom-response]": [field], "[data-worksheet-choice]": [choice], "[data-copy-step]": [copy] };
  mountWorksheetStarters({
    elements: { namedItem: name => fields[name] },
    querySelector: () => new EventTarget(),
    querySelectorAll: selector => buttons[selector] || [],
  }, saved, resource);
  assert.equal(copy.disabled, true);
  field.value = "Early route";
  choice.dispatchEvent(new Event("click"));
  choice.dispatchEvent(new Event("click"));
  assert.equal(field.value, "Early route\nBus & rail");
  assert.equal(copy.disabled, false);
  assert.equal(fields.worksheetShare.checked, false);
  copy.dispatchEvent(new Event("click"));
  assert.equal(draft.value, field.value);
  assert.equal(fields.worksheetConfirmStep.checked, false);
  readWorksheetForm({ [key]: field.value, worksheetStatus: "Recorded", worksheetContext: saved.context, worksheetDate: saved.date }, saved, resource);
  assert.equal(validateLearningActivities([saved])[0].responses[question.id], field.value);
  assert.equal(saved.shareResponses, false);
});

test("custom handouts and packets require the matching portfolio copy, approved sharing and escaped answers", () => {
  const student = plannedWorksheetRecord(fixtures()[0], customWorksheetResource(record), metadata);
  const saved = student.learningActivities[0];
  saved.responses["step-1"] = "PRIVATE-ANSWER </textarea><img>";
  saved.reference = "PRIVATE-LOCATION";
  saved.custodian = "PRIVATE-CUSTODIAN";
  assert.throws(() => exportResource(saved.resourceId, saved.resourceVersion));
  for (const patch of [{ activityId: "" }, { resourceVersion: "" }, { resourceVersion: "02" }, { audience: "staff" }]) {
    assert.throws(() => validateDocumentOptions({ ...handout, ...patch }));
  }
  for (const documentType of ["resource", "packet"]) {
    const options = validateDocumentOptions({ ...handout, documentType });
    assert.throws(() => exportStudent(student, options), /approve/);
    assert.throws(() => exportStudent({ ...student, learningActivities: [] }, options), /portfolio/);
    for (const patch of [{ activityId: "other" }, { resourceVersion: "3" }, { resourceId: "custom-" + crypto.randomUUID() }]) {
      assert.throws(() => exportStudent(student, { ...options, ...patch }), /portfolio/);
    }
    saved.shareResponses = true;
    const printed = exportStudent(student, options).html;
    assert.match(printed, /PRIVATE-ANSWER &lt;\/textarea&gt;&lt;img&gt;/);
    assert.match(printed, /Transportation &lt;img&gt;/);
    assert.match(printed, /Check &lt;times&gt;/);
    assert.match(printed, /Bus &amp; rail/);
    assert.doesNotMatch(printed, /<script>|<img>|PRIVATE-LOCATION|PRIVATE-CUSTODIAN|Official government references/);
    const blank = exportStudent(student, { ...options, mode: "blank" }).html;
    assert.match(blank, /□ Bus &amp; rail/);
    assert.doesNotMatch(blank, /PRIVATE-ANSWER|PRIVATE-LOCATION|PRIVATE-CUSTODIAN/);
    saved.shareResponses = false;
  }
});
