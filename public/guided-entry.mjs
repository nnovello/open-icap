import { escapeHtml as e } from "./model.mjs";
import { requirementSource, authorityLabel } from "./guidance.mjs";
import { entryGuides, entrySources } from "./entry-guidance.mjs";

export function composeEntry(guide, values, maxLength = 2000) {
  if (!guide?.compose || values.length !== guide.prompts.length)
    return { text: "", error: "Complete each prompt to preview a draft." };
  const parts = values.map((value) => String(value).trim());
  if (parts.some((value) => !value))
    return { text: "", error: "Complete each prompt to preview a draft." };
  const text = guide.compose(parts);
  if (text.length > maxLength)
    return { text: "", error: `Shorten your answers so the draft fits within ${maxLength} characters.` };
  return { text, error: "" };
}

export function guidedArea(label, name, value = "", required = true, guide = entryGuides[name]) {
  const id = `entry-${name}`;
  const control = `<label for="${e(id)}">${e(label)}</label><textarea id="${e(id)}" name="${e(name)}" ${required ? "required" : ""} maxlength="2000"${guide ? ` aria-describedby="${e(id)}-hint"` : ""}>${e(value)}</textarea>`;
  if (!guide) return `<div class="entry-field">${control}</div>`;
  const sources = guide.sources.map((key) => entrySources[key]);
  if (guide.requirement)
    sources.push({ title: authorityLabel(guide.requirement), url: requirementSource(guide.requirement) });
  return `<div class="entry-field guided-field" data-entry-field="${e(name)}">
    ${control}<p class="entry-hint" id="${e(id)}-hint">${e(guide.hint)}</p>
    <details class="entry-help"><summary>Help me get started<span class="entry-help-kind">${guide.compose ? "Guided draft" : "Prompts & example"}</span></summary>
      <div class="entry-help-content">
        <p class="entry-advisory">Optional prompts adapted from guidance. Examples are illustrative; use this student’s actual information.</p>
        ${guide.checks ? `<ul class="entry-questions">${guide.checks.map((check) => `<li>${e(check)}</li>`).join("")}</ul>` : ""}
        <div class="entry-example"><strong>${e(guide.exampleLabel || "Illustrative example")}</strong><p>${e(guide.example)}</p></div>
        ${guide.questions ? `<ul class="entry-questions">${guide.questions.map((question) => `<li>${e(question)}</li>`).join("")}</ul>` : ""}
        ${guide.compose ? `<div class="entry-builder">
          ${guide.prompts.map((prompt, i) => `<label for="${e(id)}-part-${i}">${e(prompt.label)}</label><input id="${e(id)}-part-${i}" data-entry-part="${i}" maxlength="2000" placeholder="${e(prompt.placeholder)}"${prompt.suggestions ? ` list="${e(id)}-choices-${i}"` : ""}>${prompt.suggestions ? `<datalist id="${e(id)}-choices-${i}">${prompt.suggestions.map((choice) => `<option value="${e(choice)}"></option>`).join("")}</datalist>` : ""}`).join("")}
          <p class="entry-preview-label">Draft preview · made from your answers</p><div class="entry-preview" data-entry-preview>Complete the prompts to preview your wording.</div>
          <p class="entry-builder-message" data-entry-message role="status"></p>
          <div class="entry-buttons"><button type="button" class="btn small" data-entry-use disabled>${value.trim() ? "Replace text with draft" : "Use draft"}</button><button type="button" class="btn small" data-entry-undo hidden>Undo insertion</button></div>
          <p class="entry-advisory">Inserting a draft does not save the form or change a review status. Review and edit the wording before saving.</p>
        </div>` : ""}
        <p class="entry-sources">${sources.map((source) => `<a href="${e(source.url)}" target="_blank" rel="noopener noreferrer">${e(source.title)}</a>`).join(" · ")}</p>
      </div>
    </details>
  </div>`;
}

// Builders are unnamed controls: unfinished prompts never enter FormData.
// Everything stays in this modal's memory; there are no network or storage calls.
export function mountGuidedEntry(form, overrides = {}) {
  for (const wrapper of form.querySelectorAll("[data-entry-field]")) {
    const guide = overrides[wrapper.dataset.entryField] || entryGuides[wrapper.dataset.entryField];
    if (!guide?.compose) continue;
    const target = wrapper.querySelector("textarea");
    const inputs = [...wrapper.querySelectorAll("[data-entry-part]")];
    const preview = wrapper.querySelector("[data-entry-preview]");
    const message = wrapper.querySelector("[data-entry-message]");
    const use = wrapper.querySelector("[data-entry-use]");
    const undo = wrapper.querySelector("[data-entry-undo]");
    let previous, inserted;
    const draft = () => composeEntry(guide, inputs.map((input) => input.value), target.maxLength);
    const update = () => {
      const result = draft();
      preview.textContent = result.text || "Complete the prompts to preview your wording.";
      use.disabled = !result.text;
      use.textContent = target.value.trim() ? "Replace text with draft" : "Use draft";
      message.textContent = result.error && inputs.every((input) => input.value.trim()) ? result.error : "";
    };
    inputs.forEach((input) => input.addEventListener("input", update));
    target.addEventListener("input", () => {
      // Do not offer an undo that could erase edits made after insertion.
      if (target.value !== inserted) undo.hidden = true;
      update();
    });
    use.addEventListener("click", () => {
      const result = draft();
      if (!result.text) { message.textContent = result.error; return; }
      previous = target.value;
      inserted = result.text;
      target.value = inserted;
      target.dispatchEvent(new Event("input", { bubbles: true }));
      undo.hidden = false;
      message.textContent = "Draft inserted. Review the wording, then save when ready.";
      target.focus();
    });
    undo.addEventListener("click", () => {
      if (target.value !== inserted || previous === undefined) return;
      target.value = previous;
      target.dispatchEvent(new Event("input", { bubbles: true }));
      undo.hidden = true;
      message.textContent = "Previous text restored.";
      target.focus();
    });
    // Enter inside a draft prompt must not submit the main form.
    inputs.forEach((input) => input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") { event.preventDefault(); update(); }
    }));
    update();
  }
}
