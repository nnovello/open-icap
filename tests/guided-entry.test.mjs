import test from "node:test";
import assert from "node:assert/strict";
import { entryGuides, evidenceEntryGuide } from "../public/entry-guidance.mjs";
import { composeEntry, guidedArea, mountGuidedEntry } from "../public/guided-entry.mjs";
import { requirements } from "../public/model.mjs";
import { requirementGuides, requirementSource } from "../public/guidance.mjs";

test("drafts need staff answers and never silently truncate or substitute an example", () => {
  assert.equal(composeEntry(entryGuides.benchmark, ["Compare programs", "", "March"]).text, "");
  assert.equal(composeEntry(entryGuides.goal, [" ", " "]).text, "");
  const values = ["Compare welding programs", "A student-authored comparison", "March"];
  const result = composeEntry(entryGuides.benchmark, values);
  values.forEach((value) => assert.ok(result.text.includes(value)));
  assert.ok(!result.text.includes(entryGuides.benchmark.example));
  assert.match(composeEntry(entryGuides.benchmark, values, 20).error, /Shorten/);
  assert.equal(composeEntry(entryGuides.benchmark, values, 20).text, "");
});

test("guidance escapes values and unfinished builder answers are not named form fields", () => {
  const html = guidedArea("Goal", "goal", '<script>alert("test")</script>');
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.equal((html.match(/\bname=/g) || []).length, 1);
  assert.ok(html.includes('aria-describedby="entry-goal-hint"'));
  assert.ok(html.includes('rel="noopener noreferrer"'));
  const voice = guidedArea("Student perspective", "studentVoice");
  assert.ok(!voice.includes('data-entry-use'));
  assert.ok(voice.includes('actual'));
});

test("all evidence components keep their checks and mapped authority without a canned waiver", () => {
  for (const requirement of requirements) {
    const guide = evidenceEntryGuide(requirement, requirementGuides[requirement.id]);
    const html = guidedArea("Reason", "reason", "", false, guide);
    assert.ok(html.includes(requirementSource(requirement)), requirement.id);
    assert.ok(html.includes('missing record alone does not'));
    assert.equal(composeEntry(guide, ["", "", ""]).text, "");
  }
});

function builderFixture() {
  const control = (value = "") => ({
    value, textContent: "", hidden: true, disabled: false, maxLength: 2000,
    listeners: {},
    addEventListener(type, listener) { this.listeners[type] = listener; },
    dispatchEvent(event) { this.listeners[event.type]?.(event); },
    focus() {},
  });
  const target = control("Existing staff note");
  const inputs = entryGuides.goal.prompts.map(() => control());
  const use = control(), undo = control(), preview = control(), message = control();
  const nodes = { textarea: target, "[data-entry-use]": use, "[data-entry-undo]": undo,
    "[data-entry-preview]": preview, "[data-entry-message]": message };
  const wrapper = {
    dataset: { entryField: "goal" },
    querySelector: (selector) => nodes[selector],
    querySelectorAll: () => inputs,
  };
  mountGuidedEntry({ querySelectorAll: () => [wrapper] });
  return { target, inputs, use, undo, preview, message };
}

test("preview is separate, insertion is deliberate, undo restores text and later edits are protected", () => {
  const { target, inputs, use, undo, preview } = builderFixture();
  assert.equal(use.disabled, true);
  inputs[0].value = "Explore electrical work";
  inputs[1].value = "Compare apprenticeships";
  inputs[1].dispatchEvent(new Event("input"));
  assert.equal(target.value, "Existing staff note");
  assert.match(preview.textContent, /Explore electrical work/);
  assert.equal(use.textContent, "Replace text with draft");
  use.dispatchEvent(new Event("click"));
  assert.match(target.value, /Compare apprenticeships/);
  assert.equal(undo.hidden, false);
  undo.dispatchEvent(new Event("click"));
  assert.equal(target.value, "Existing staff note");
  use.dispatchEvent(new Event("click"));
  target.value += "\nA later staff correction";
  target.dispatchEvent(new Event("input"));
  assert.equal(undo.hidden, true);
  undo.dispatchEvent(new Event("click"));
  assert.match(target.value, /later staff correction/);
});

test("Enter in an unfinished builder does not submit the main form", () => {
  const { inputs, target } = builderFixture();
  let prevented = false;
  inputs[0].listeners.keydown({ key: "Enter", preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(target.value, "Existing staff note");
});
