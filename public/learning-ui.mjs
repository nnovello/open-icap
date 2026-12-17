import { activityResource } from "./school-worksheet-policy.mjs";
import { escapeHtml as e, documentAudiences } from "./model.mjs";
import { worksheetAIField, resourceCatalog } from "./resource-catalog.mjs";
import { qualityElement, qualityIndicators } from "./quality-elements.mjs";
import { guidedArea } from "./guided-entry.mjs";
import { worksheetSourceLinks, worksheetQuestionGuidance } from "./worksheet-document.mjs";
import { LEARNING_STATUSES, LEARNING_REVIEW_STATUSES } from "./learning-policy.mjs";
import { aiSetupMessage } from "./ai-policy.mjs";
import { resourcesForTopic, matchesWorksheetTopic } from "./resource-library.mjs";

const learningInput = (label, name, value = "", type = "text", max = 300) => `<label>${e(label)}<input name="${e(name)}" type="${e(type)}" value="${e(value)}" maxlength="${max}"></label>`;
const learningSelect = (label, name, choices, selected) => `<label>${e(label)}<select name="${e(name)}">${choices.map((choice) => `<option ${choice === selected ? "selected" : ""}>${e(choice)}</option>`).join("")}</select></label>`;

export function learningRecords(student, documents, visible, { embedded = false } = {}) {
  if (!visible) return '<p class="notice">Reveal student information to view or edit saved worksheet responses and learning evidence.</p>';
  return `<section class="learning-records${embedded ? " learning-records-embedded" : ""}">${embedded ? "" : '<h2>Saved worksheets and learning evidence</h2><p class="source-note">Responses and uploaded pages stay in this portfolio year. Learning-element reviews are separate from documentation coverage. Editing responses or linked evidence requests a fresh learning review.</p>'}${(student.learningActivities || []).map((activity) => {
    const resource = activityResource(activity);
    if (!resource) return '<p class="form-error">A saved worksheet template is unavailable. Contact your administrator; retain its record.</p>';
    const uploadIds = new Set(activity.documentIds);
    const files = documents.filter((document) => uploadIds.has(document.id));
    return `<article class="panel panel-pad learning-record" data-learning-activity="${e(activity.id)}"><div class="badge-heading"><h3>${e(resource.title)}</h3><span class="status">${e(activity.status)}</span></div><p class="tiny muted">${e(activity.date)} · Template version ${e(activity.resourceVersion)} · Record revision ${e(activity.revision)} · ${e(documentAudiences[resource.audience])}</p><div class="actions"><button type="button" class="btn small" data-action="edit-worksheet" data-id="${e(student.id)}" data-value="${e(activity.id)}">Open / edit worksheet</button><button type="button" class="btn small" data-action="upload-worksheet" data-id="${e(student.id)}" data-value="${e(activity.id)}">Scan or upload pages</button>${resource.elements.length ? `<button type="button" class="btn small" data-action="review-learning" data-id="${e(student.id)}" data-value="${e(activity.id)}">Review learning evidence</button>` : ""}<button type="button" class="btn small" data-action="print-worksheet" data-id="${e(student.id)}" data-value="${e(activity.id)}">${resource.audience === "student" ? "Prepare handout" : "Prepare staff worksheet"}</button></div><details><summary>Responses, attachments and review decisions</summary>${resource.questions.map((question) => `<h4>${e(question.text)}</h4><p class="learning-response">${e(activity.responses[question.id] || "No typed response. Check attached handwritten pages when available.")}</p>`).join("")}${files.map((file) => `<div class="actions"><span>${e(file.filename)}</span><button type="button" class="btn small" data-action="evidence-preview" data-id="${e(student.id)}" data-value="${e(file.id)}">Preview pages</button><button type="button" class="btn small" data-action="evidence-download" data-id="${e(student.id)}" data-value="${e(file.id)}">Download</button></div>`).join("")}${!files.length && uploadIds.size ? '<p class="tiny muted">Loading linked evidence, or use Documentation to retry loading it.</p>' : ""}<p><strong>Evidence location:</strong> ${e(activity.reference || (files.length ? "Linked documents in this portfolio" : "Not recorded"))}</p>${resource.custom ? "" : `<p><strong>Government references:</strong> ${worksheetSourceLinks(resource)}</p>`}${resource.elements.map((id) => { const element = qualityElement(id); const review = activity.reviews[id]; return `<div class="learning-decision"><strong>${e(qualityIndicators.find((indicator) => indicator.id === element.indicator).title)} · ${e(element.label)}</strong><p>${e(review.status)}${review.reviewer ? ` · ${e(review.reviewer)} · ${e(review.reviewedAt.slice(0,10))}` : ""}</p><p>${e(review.reason || "No learning evidence explanation recorded.")}</p></div>`; }).join("")}</details></article>`;
  }).join("") || '<p class="empty">Start a worksheet below, or print a blank copy and add a record when you are ready to upload completed pages.</p>'}</section>`;
}

export function topicWorksheets(student, topic, documents, visible) {
  const current = resourcesForTopic(topic, student.grade);
  const saved = (visible ? student.learningActivities || [] : []).filter((activity) => {
    const resource = activityResource(activity);
    return resource && matchesWorksheetTopic(resource, topic);
  });
  // A saved template stays accessible in its original topic even after its
  // grade band or the current catalog version changes.
  const resources = [...current];
  for (const activity of saved) if (!resources.some((resource) => resource.id === activity.resourceId)) resources.push(activityResource(activity));
  if (!resources.length) return "";
  return `<section class="topic-worksheets" data-worksheet-topic="${e(topic.id || topic.component || topic.contextKey || topic.domain)}" aria-label="Worksheets for ${e(topic.label || "this topic")}"><h4>Worksheets for this topic</h4>${resources.map((resource) => {
    const activities = saved.filter((activity) => activity.resourceId === resource.id);
    // Custom copies have their own pinned titles and versions. Never offer
    // a fresh assignment or an official source link from a saved snapshot.
    if (resource.custom) return `<article class="topic-worksheet" data-related-worksheet="${e(resource.id)}">${learningRecords({ ...student, learningActivities: activities }, documents, true, { embedded: true })}</article>`;
    const published = resourceCatalog.find((item) => item.id === resource.id);
    return `<article class="topic-worksheet" data-related-worksheet="${e(resource.id)}"><div class="topic-worksheet-heading"><div><h5>${e(resource.title)}</h5><p class="tiny muted">${e(resource.minutes)} minutes · ${resource.audience === "staff" ? "Staff preparation only" : "For review with students"}</p></div><div class="actions">${published ? `<button type="button" class="btn small" data-action="start-worksheet" data-id="${e(student.id)}" data-resource="${e(resource.id)}">${activities.length && visible ? "Start another copy" : "Start worksheet"}</button><button type="button" class="btn small" data-action="print-resource" data-resource="${e(resource.id)}">Print blank</button>` : ""}</div></div><details class="topic-worksheet-sources"><summary>Official resources</summary><p>${worksheetSourceLinks(resource)}</p></details>${visible && activities.length ? learningRecords({ ...student, learningActivities: activities }, documents, true, { embedded: true }) : ""}</article>`;
  }).join("")}</section>`;
}

function nextStepEditor(resource, current) {
  const canCopy = resource.audience === "student";
  return `<details class="worksheet-evidence-fields" data-step-editor>
    <summary>Agreed next step · optional</summary>
    <p class="tiny muted">Current step in the student’s plan</p>
    <p class="learning-response">${e(current || "No step recorded yet.")}</p>
    <p>${canCopy ? "Type just the agreed action from the paper, or copy one answer below and edit it together." : "Write a student-facing action you agreed on together. Leave staff notes off the plan."}</p>
    ${canCopy ? `<div class="actions">${resource.questions.map((question, i) => `<button class="btn small" type="button" data-copy-step="${e(question.id)}" aria-label="Copy answer ${i + 1} for the next step. ${e(question.text)}" disabled>Copy answer ${i + 1}</button>`).join("")}</div>` : ""}
    <label>New step for the student’s plan<textarea name="worksheetStep" rows="2" maxlength="2000" autocomplete="off" placeholder="Who will do what, and by when?"></textarea></label>
    <p class="tiny muted">This step can appear in student printouts. Changing it reopens the career review. Worksheet sharing stays separate.</p>
    <label class="checkbox-label"><input type="checkbox" name="worksheetConfirmStep" autocomplete="off"> ${current ? "Replace the current step" : "Add this step to the plan"} when I save. The student and I agreed on this wording.</label>
    <p role="status" class="tiny" data-step-save-note></p>
    <details data-follow-up><summary>Optional student or family message</summary>
      <p class="tiny">Review with the student first. These templates leave out names, answers and files. Use a school-approved channel and check the recipient. Nothing is sent or saved here.</p>
      <div class="actions"><button type="button" class="btn small" data-draft-for="student">For the student</button>
        <button type="button" class="btn small" data-draft-for="family">For the family</button></div>
      <label>Message draft<textarea autocomplete="off" rows="5" maxlength="1800" data-message-draft placeholder="Choose a template above."></textarea></label>
      <p class="tiny muted">Select the wording to copy it. Choosing another template replaces this draft.</p>
    </details>
  </details>`;
}

export function worksheetEditor(activity, resource, documents, ai, currentStep = "") {
  const setup = resource.custom ? "" : aiSetupMessage(ai);
  const instructions = resource.custom
    ? `Template version ${e(resource.version)}. Record the student’s words or scan a handwritten page after saving. If you edit a response, review it again before including it in a handout.`
    : `About ${e(resource.minutes)} minutes · ${resource.questions.length} short prompts · Template version ${e(resource.version)}. Choose a topic idea or use your own. A phrase is enough. Examples are made up. “Not sure yet” is welcome. You can leave responses empty when using handwritten pages and upload those pages after saving.`;
  return `<p class="document-audience">${e(documentAudiences[resource.audience])}</p><p>${e(resource.purpose)}</p><p class="tiny muted">${instructions}</p>${setup ? `<p class="notice" data-worksheet-ai-status role="status">${e(setup)}</p>` : ""}${resource.custom ? "" : `<p>${worksheetSourceLinks(resource)}</p>`}${resource.reading ? `<p class="notice">${e(resource.reading)}</p>` : ""}<div class="worksheet-editor-meta">${learningInput("Worksheet / conversation date", "worksheetDate", activity.date, "date")}${learningSelect("Worksheet record status", "worksheetStatus", LEARNING_STATUSES, activity.status)}${learningSelect("Context", "worksheetContext", ["Planning conversation", "Reflection after an activity"], activity.context)}</div>
    <button type="button" class="btn small" data-paper-step>Enter just the step from paper</button>
    ${resource.questions.map((question) => {
    const field = worksheetAIField(resource, question);
    if (resource.custom) {
      const choices = question.topics.map((choice, i) => `<button type="button" class="btn small" aria-label="Add to response · ${e(choice)}" data-worksheet-choice="${e(question.id)}" data-choice-index="${i}">${e(choice)}</button>`).join("");
      return `<div class="entry-field"><label for="${e(field)}">${e(question.text)}</label>
        ${question.hint ? `<p class="entry-hint">${e(question.hint)}</p>` : ""}
        ${choices ? `<div class="actions">${choices}</div>` : ""}
        <textarea data-custom-response id="${e(field)}" name="${e(field)}" rows="3" maxlength="1500" autocomplete="off">${e(activity.responses[question.id])}</textarea></div>`;
    }
    const guide = { hint: question.hint, example: question.example || question.starter, exampleLabel: question.example ? "Example only · use your own answer" : "Optional answer starter · fill in the blanks", sources: [], questions: ["Use the student’s actual response or a clearly labeled staff paraphrase.", "Do not enter private financial, clinical or account information."] };
    return `${guidedArea(question.text, field, activity.responses[question.id], false, guide).replace('maxlength="2000"', 'maxlength="1500"').replace('<textarea', worksheetQuestionGuidance(question) + '<textarea')}<button type="button" class="btn small" data-worksheet-starter="${e(question.id)}">Add answer starter</button>`;
  }).join("")}<details class="worksheet-evidence-fields"><summary>Evidence location and completed uploads</summary><p class="tiny">${e(resource.evidenceNote)}</p>${learningInput("Approved evidence location or record title", "worksheetReference", activity.reference)}${learningInput("Evidence custodian", "worksheetCustodian", activity.custodian, "text", 150)}${learningInput("Evidence date", "worksheetEvidenceDate", activity.evidenceDate, "date")}<fieldset><legend>Link existing documents from this portfolio year</legend>${documents.map((document) => `<label class="checkbox-label"><input type="checkbox" name="worksheetDocument:${e(document.id)}" ${activity.documentIds.includes(document.id) ? "checked" : ""}>${e(document.filename)}</label>`).join("") || '<p class="tiny muted">Save the worksheet, then choose Scan or upload pages to attach the paper copy.</p>'}</fieldset></details>${resource.audience === "student" ? `<label class="checkbox-label"><input type="checkbox" name="worksheetShare" ${activity.shareResponses ? "checked" : ""}> I reviewed these responses for inclusion in a handout for review with the student. Staff evidence explanations remain excluded.</label>` : '<p class="tiny muted">This staff preparation worksheet cannot be included in a student handout.</p>'}${nextStepEditor(resource, currentStep)}<p class="tiny muted">Saving does not approve documentation or learning evidence.</p>`;
}

export function mountWorksheetStarters(form, activity, resource) {
  for (const button of form.querySelectorAll("[data-draft-for]")) {
    button.addEventListener("click", () => {
      const field = form.querySelector("[data-message-draft]");
      field.value = button.dataset.draftFor === "family"
        ? "A question for home\n\nWe talked about a next step at school. If your student wants to share it, could you ask what would make it easier to try? You can reply with a question or we can talk in person."
        : "Following up on our conversation\n\nWhat would you like to try before we meet again? Reply with one thing I could help with, or bring the page to our next conversation.";
      field.focus();
      field.select();
    });
  }
  const draft = form.elements.namedItem("worksheetStep");
  form.querySelector("[data-paper-step]").addEventListener("click", () => {
    form.querySelector("[data-step-editor]").open = true;
    draft.focus();
  });
  const confirm = form.elements.namedItem("worksheetConfirmStep");
  const note = form.querySelector("[data-step-save-note]");
  const submit = form.querySelector('button[type="submit"]');
  const update = () => {
    submit.textContent = confirm.checked ? "Save worksheet and step" : "Save worksheet";
    note.textContent = !confirm.checked && draft.value.trim() ? "This draft will be discarded unless you confirm the step." : "";
  };
  draft.addEventListener("input", () => { confirm.checked = false; update(); });
  confirm.addEventListener("change", update);
  for (const button of form.querySelectorAll("[data-copy-step]")) {
    const question = resource.questions.find((item) => item.id === button.dataset.copyStep);
    const source = form.elements.namedItem(worksheetAIField(resource, question));
    const sync = () => { button.disabled = !source.value.trim(); };
    sync();
    source.addEventListener("input", sync);
    button.addEventListener("click", () => {
      draft.value = source.value.trim();
      draft.dispatchEvent(new Event("input", { bubbles: true }));
      draft.focus();
    });
  }
  for (const field of form.querySelectorAll("[data-custom-response]")) {
    field.addEventListener("input", () => { form.elements.namedItem("worksheetShare").checked = false; });
  }
  for (const button of form.querySelectorAll("[data-worksheet-choice]")) {
    button.addEventListener("click", () => {
      const question = resource.questions.find((item) => item.id === button.dataset.worksheetChoice);
      const field = form.elements.namedItem(worksheetAIField(resource, question));
      const choice = question.topics[button.dataset.choiceIndex];
      const answer = field.value.trimEnd();
      const value = answer ? `${answer}\n${choice}` : choice;
      if (!answer.split("\n").includes(choice) && value.length <= field.maxLength) {
        field.value = value;
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
      field.focus();
    });
  }
  for (const button of form.querySelectorAll("[data-worksheet-starter]")) {
    button.addEventListener("click", () => {
      const question = resource.questions.find((item) => item.id === button.dataset.worksheetStarter);
      const field = [...form.querySelectorAll("[data-entry-field]")].find((item) => item.dataset.entryField === worksheetAIField(resource, question));
      const target = field.querySelector("textarea");
      const value = target.value ? `${target.value}\n${question.starter}` : question.starter;
      if (value.length > target.maxLength) return;
      target.value = value; target.dispatchEvent(new Event("input", { bubbles: true })); target.focus();
    });
  }
}

// The caller saves one version-checked portfolio. Draft controls never become
// worksheet responses, sharing permissions, or part of an AI request.
export function applyWorksheetStep(student, data) {
  if (data.worksheetConfirmStep !== "on") return;
  const step = data.worksheetStep?.trim();
  if (!step || step.includes("___") || step.length > 2000)
    throw Error("Enter the agreed step without blanks, or uncheck the plan update to save only the worksheet.");
  if (step === student.nextStep) return;
  student.nextStep = step;
  student.reviews.career.status = "pending";
  student.reviews.career.revision++;
}

export function readWorksheetForm(data, activity, resource) {
  Object.assign(activity, { date: data.worksheetDate, status: data.worksheetStatus, context: data.worksheetContext, responses: Object.fromEntries(resource.questions.map((question) => [question.id, data[worksheetAIField(resource, question)] || ""])), shareResponses: data.worksheetShare === "on", reference: data.worksheetReference || "", custodian: data.worksheetCustodian || "", evidenceDate: data.worksheetEvidenceDate || "", documentIds: Object.keys(data).filter((key) => key.startsWith("worksheetDocument:")).map((key) => key.slice("worksheetDocument:".length)) });
  if (activity.status === "Recorded" && Object.values(activity.responses).some((value) => value.trim()) && !activity.reference) activity.reference = "Worksheet responses in this portfolio";
  if (activity.status === "Recorded" && !activity.evidenceDate) activity.evidenceDate = activity.date;
  return activity;
}

export function learningReviewFields(activity, resource) {
  return `<p>Check the responses or uploaded pages before deciding what each element demonstrates. One worksheet can support several claims; decide and explain each separately. These decisions do not change the documentation checklist.</p><p class="tiny">${e(resource.evidenceNote)}</p>${resource.elements.map((id) => {
    const element = qualityElement(id), review = activity.reviews[id];
    return `<fieldset class="learning-review-field"><legend>${e(qualityIndicators.find((indicator) => indicator.id === element.indicator).title)} · ${e(element.label)}</legend><h3>${e(element.title)}</h3><p>${e(element.evidence)}</p><ul>${element.questions.map((question) => `<li>${e(question)}</li>`).join("")}</ul>${learningSelect("Decision for this element", "learningDecision:"+id, LEARNING_REVIEW_STATUSES, review.status)}<label>What did you check, and why does it support this decision?<textarea name="learningReason:${e(id)}" maxlength="1000" rows="3">${e(review.reason)}</textarea></label></fieldset>`;
  }).join("")}`;
}
