import { resourceSources } from "./resource-catalog.mjs";

const worksheetEscape = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export function worksheetQuestionGuidance(question) {
  const e = worksheetEscape;
  if (!question.topics?.length && !question.example) return "";
  return `<div class="worksheet-guidance">${question.topics?.length ? `<p class="worksheet-topics"><strong>Ideas to choose from:</strong> ${question.topics.map(e).join(" · ")}.</p>` : ""}${question.example ? `<p class="worksheet-example"><strong>Example only:</strong> ${e(question.example)}</p>` : ""}</div>`;
}
export function worksheetSourceLinks(resource) {
  const e = worksheetEscape;
  return resource.sources.map((reference) => {
    const source = resourceSources[reference.id];
    return `<a href="${e(source.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${e(source.title)}</a>${reference.locator ? ` (${e(reference.locator)})` : ""}`;
  }).join(" · ");
}

// Only explicit question IDs are read; no student object or staff review notes
// are accepted. Callers decide whether recorded answers are approved to share.
export function renderWorksheetBody(resource, { answers = {}, context = {}, mode = "blank", date = "" } = {}) {
  const e = worksheetEscape;
  if (resource.custom) return customWorksheetBody(resource, answers, mode, date);
  if (resource.conversation && mode === "blank") return conversationPage(resource);
  const safeContext = new Set(["goal", "benchmark", "studentVoice", "nextStep", "annualChanges"]);
  return `<div class="worksheet" data-question-count="${resource.questions.length}"><p class="worksheet-purpose">${e(resource.purpose)}</p><p class="worksheet-instructions"><strong>About ${e(resource.minutes)} minutes.</strong> Choose a topic idea or your own. A short note is enough. Examples are made up: use your own answer. “Not sure yet” is welcome. You may discuss, dictate or draw instead.</p>${date ? `<p class="worksheet-date">Worksheet date: ${e(date)}</p>` : '<p class="worksheet-date">Name / school reference: __________________________ &nbsp; Date: ______________</p>'}${resource.reading ? `<aside class="worksheet-reading">${e(resource.reading)}</aside>` : ""}${resource.questions.map((question, index) => {
    const answer = mode === "completed" && Object.hasOwn(answers, question.id) ? answers[question.id] : "";
    const related = mode === "completed" && !answer && safeContext.has(question.contextKey) ? context[question.contextKey] : "";
    return `<section class="worksheet-question"><h2>${index + 1}. ${e(question.text)}</h2>${question.topics?.length ? worksheetQuestionGuidance(question) : `<p class="worksheet-hint">${e(question.hint)}</p>`}${related ? `<p class="worksheet-context"><strong>Planning context recorded by staff:</strong> ${e(related)}</p>` : ""}<div class="worksheet-answer">${answer ? `<p>${e(answer)}</p>` : ""}</div></section>`;
  }).join("")}<div class="worksheet-sources"><p><strong>Official government references:</strong> ${worksheetSourceLinks(resource)}</p><p>Open ICAP authored worksheet · Version ${e(resource.version)} · Adapted ${e(resource.adapted)} · Sources checked ${e(resource.reviewed)}${resource.status === "superseded" ? " · Earlier template version retained for this record" : ""}.</p><p>Planning resource. Completion does not approve documentation or establish graduation eligibility.</p></div></div>`;
}

// Use only the saved prompts and their approved answers. Custom pages never
// inherit catalog examples, source claims or unrelated planning context.
function customWorksheetBody(resource, answers, mode, date) {
  const e = worksheetEscape;
  const blank = mode !== "completed";
  const prompts = resource.questions.map((question, index) => {
    const answer = !blank && Object.hasOwn(answers, question.id) ? answers[question.id] : "";
    const choices = question.topics.map(choice => (blank ? "□ " : "") + e(choice)).join(blank ? "　" : " · ");
    return `<section class="worksheet-question">
      <h2>${index + 1}. ${e(question.text)}</h2>
      ${question.hint ? `<p class="worksheet-hint">${e(question.hint)}</p>` : ""}
      ${choices ? `<p class="worksheet-hint">${blank ? "" : "Choices · "}${choices}</p>` : ""}
      <div class="worksheet-answer">${answer ? `<p>${e(answer)}</p>` : ""}</div>
    </section>`;
  }).join("");
  const hasStep = resource.questions.some(question => question.text.toLowerCase() === "our next move");
  return `<div class="worksheet" data-question-count="${resource.questions.length}">
    <p class="worksheet-date">Custom worksheet · Version ${e(resource.version)}${date ? " · " + e(date) : ""}</p>
    ${resource.purpose ? `<p class="worksheet-purpose">${e(resource.purpose)}</p>` : ""}
    ${blank ? '<p class="worksheet-instructions">Write, sketch or talk it through. You can pass.</p>' : ""}
    ${prompts}
    <div class="worksheet-sources">
      ${blank && !hasStep ? '<p><strong>Our next move</strong> _________________________________________________________________</p>' : ""}
      ${blank ? '<p>Who will help? __________________________　Check back ____________________</p>' : ""}
      <p>Ask before sharing this page.</p>
    </div>
  </div>`;
}

// The staff guide, any prior responses and planning context stay off blank copies.
function conversationPage(resource) {
  const e = worksheetEscape;
  const c = resource.conversation;
  const examples = q => q.topics.map(t => "□ " + e(t)).join("　") + "　·　Example only — " + e(q.example);
  const prompts = resource.questions.map((q, i) => {
    const end = q.id === "next-move";
    return '<section class="worksheet-question' + (end ? ' agreed' : '') + '"><h2>' +
      (end ? '' : (i + 1) + '. ') + e(q.text) + '</h2><p class="cue">' + e(q.hint) +
      '</p><p class="cue">' + examples(q) + '</p><div class="worksheet-answer"></div>' +
      (end ? '<p class="cue">Check back ____________________</p>' : '') + '</section>';
  }).join("");
  return '<div class="worksheet" data-conversation><div class="paper-meta"><strong>' + e(c.code) + ' · Version ' +
    e(resource.version) + '　' + e(c.topic) + '</strong>　Name or meeting code ____________________　Date __________</div>' +
    '<p>' + e(resource.purpose) + '</p>' + (resource.reading ? '<div class="compare">' +
    resource.reading.split("\n").map(line => '<div>' + e(line) + '</div>').join("") + '</div>' : '') +
    '<p class="paper-note">5 minutes　·　Write, sketch or talk it through. You can pass.</p>' + prompts +
    '<div class="worksheet-sources">Official government references · ' + worksheetSourceLinks(resource) +
    '<br>Open ICAP · Ask before sharing this page. This activity does not verify graduation eligibility.</div></div>';
}
