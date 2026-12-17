import { escapeHtml as escapeSearch, requirements } from "./model.mjs";
import { requirementGuides } from "./guidance.mjs";
import { AI_MODES, aiEnabled } from "./ai-policy.mjs";
import { buildSearchContext } from "./search-context.mjs";

import { EVIDENCE_ACCEPT, EVIDENCE_MAX_FILES, checkEvidenceFile, evidenceSize, resolveEvidenceAssignment } from "./evidence-policy.mjs";

const searchModePaths = {
  full: 'M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7z M13 7l-4 6h4l-2 5 6-7h-4l2-4',
  safe: 'M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7z M9 12l2 2 4-4',
  none: 'M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7z M8 8l8 8',
};
export function aiSearchMarkup(policy, query = "", personalInfoVisible = true, files = [], privacyControl = "") {
  const mode = AI_MODES[policy.mode] ? policy.mode : "none";
  const configured = mode === "none" || policy.available?.[mode];
  const label = `${AI_MODES[mode].label}${configured ? "" : " · setup required"}`;
  const detail = mode === "full" ? "Names and real IDs stay in ICAP. AI sees requirement statuses under temporary student labels; uploaded evidence is excluded." :
    mode === "safe" ? "Names and real IDs stay in ICAP. The private model sees requirement statuses under temporary student labels, never uploaded evidence. No internet access." : "Local records and guidance search. No model runs.";
  return `<div class="workspace-search" data-workspace-search>
    <form class="workspace-search-form" role="search" aria-label="Search the ICAP workspace" autocomplete="off">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
      <label class="sr-only" for="workspace-query">Ask about students, ICAP or your workspace</label>
      <input id="workspace-query" name="query" type="search" maxlength="1000" placeholder="Search students, requirements or ICAP…" value="${personalInfoVisible ? escapeSearch(query) : ""}" aria-controls="workspace-search-results" aria-expanded="false" spellcheck="false" autocomplete="off">
      <span class="workspace-attach-control"><button class="workspace-attach" type="button" data-search-attach aria-label="Attach evidence documents" aria-describedby="search-attach-tip">+</button><span id="search-attach-tip" class="workspace-attach-tooltip" role="tooltip">Upload documents or evidence. Choose a student and requirement, then review and approve here before anything is saved.</span></span>
      <input type="file" data-search-files accept="${EVIDENCE_ACCEPT}" multiple hidden>
      <button class="workspace-search-submit" type="submit" aria-label="Search workspace">${mode === "none" ? "Search" : "Ask"}</button>
    </form>
    <div class="workspace-attachments" ${files.length && personalInfoVisible ? "" : "hidden"}>${personalInfoVisible ? files.map((file, index) => `<span>${escapeSearch(file.name)} · ${evidenceSize(file.size)}<button type="button" data-remove-attachment="${index}" aria-label="Remove ${escapeSearch(file.name)}">×</button></span>`).join("") : ""}</div>
    <span class="workspace-drop-hint">Drop evidence files here</span>
    <div class="workspace-search-controls"><button type="button" class="search-mode search-mode-${mode}${configured ? "" : " needs-setup"}" data-page="account" data-section="ai-settings-title" aria-label="${escapeSearch(label)}. ${escapeSearch(detail)} Open AI mode settings.">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${searchModePaths[mode]}"/></svg>
      <span class="search-mode-label">${mode === "full" ? "Full AI" : mode === "safe" ? "Safe AI" : "No AI"}</span>
      <span class="search-mode-tooltip" role="tooltip"><strong>${escapeSearch(label)}</strong>${escapeSearch(detail)}</span>
    </button>${privacyControl}</div>
    <section id="workspace-search-results" class="workspace-search-results" aria-label="Workspace search results" hidden></section>
  </div>`;
}

export function displaySearchResult(result, visible = false, alias = (_student, index) => `Student ${String(index + 1).padStart(3, "0")}`) {
  return visible ? result : {
    ...result,
    facts: result.individual ? "Matching portfolios found. Use the eye button to reveal student details in these results." : result.facts,
    matches: result.matches.map((student, index) => ({ ...student, name: alias(student, index) })),
  };
}

// Resolve model labels only after inference, inside the authorized UI. The
// mapping is never part of a model prompt, and names render as plain text.
export function restoreStudentAliases(answer, aliases, students, visible) {
  if (!visible) return answer;
  const names = new Map((aliases || []).filter((entry) => /^Student \d{3,}$/.test(entry.label)).map((entry) => [entry.label.toLowerCase(), students.find((student) => student.id === entry.id)?.name]));
  return answer.replace(/\bStudent \d{3,}\b/gi, (label) => names.get(label.toLowerCase()) || label);
}

export function mountAISearch(container, { policy, getPolicy, students, request, demo = false, paid = true, onQuery, displayResult = displaySearchResult, canExplain = () => true, files = [], onFiles = () => {}, onEvidence = async () => {}, initialDetailsVisible = false, onTaskDraft = null, isTaskCommand = () => false }) {
  if (!container) return () => {};
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const input = container.querySelector("#workspace-query");
  let attachments = [...files];
  const fileInput = container.querySelector("[data-search-files]");
  const attachmentList = container.querySelector(".workspace-attachments");
  const form = container.querySelector("form");
  const panel = container.querySelector("#workspace-search-results");
  let pending;
  let serial = 0;
  let detailsVisible = initialDetailsVisible;
  let lastResult = null;
  let answerText = "";
  let message = "";
  let assignment = { studentId: "", requirementId: "" };
  let review = null;
  let uploading = false;
  let uploadError = "";
  let receipt = null;
  let resolvedQuery = "";
  const canViewEvidence = () => detailsVisible && !signal.aborted;
  const close = () => {
    serial++; pending?.abort(); panel.hidden = true; input.setAttribute("aria-expanded", "false");
    panel.innerHTML = "";
    if (detailsVisible && !initialDetailsVisible && attachments.length) { input.value = ""; onQuery(""); }
    detailsVisible = initialDetailsVisible; lastResult = null; answerText = ""; message = "";
    review = null;
    updateFiles();
  };
  const show = (html) => { panel.innerHTML = html; panel.hidden = false; input.setAttribute("aria-expanded", "true"); };
  const note = demo ? "Fictional-data demo · configured AI uses the original roster; session edits stay local." : policy.mode === "full" ?
    "Full AI · identifying details stay in ICAP. OpenAI sees requirement statuses under temporary student labels, never uploaded evidence." : policy.mode === "safe" ?
    "Safe AI · identifying details stay in ICAP. The private model sees requirement statuses under temporary student labels, never uploaded evidence." : "No AI · results come from local records and authored guidance.";
  const heading = () => `<div class="search-results-head"><strong>${policy.mode === "none" ? "Search your workspace" : "Ask your workspace"}</strong><div class="search-results-controls"><span class="privacy-toggle search-privacy-toggle"><button type="button" class="search-results-privacy" data-search-privacy aria-pressed="${detailsVisible}" aria-label="${detailsVisible ? "Hide" : "Reveal"} student details in search results" aria-describedby="privacy-tip-search"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0 ${detailsVisible ? "M3 3l18 18" : ""}"/></svg><span>${detailsVisible ? "Hide details" : "Show details"}</span></button><span class="privacy-tooltip" id="privacy-tip-search" role="tooltip">Click to ${detailsVisible ? "hide" : "reveal"} full student names and other student personal information in these search results. Student identity data is encrypted.</span></span><button type="button" class="icon-button" data-search-close aria-label="Close search results">×</button></div></div><p class="search-privacy">${escapeSearch(note)}</p>`;
  const hints = () => show(`${heading()}<p class="search-hint">Try a question</p><div class="search-examples">${["How many students are tier 3?", "What are the ICAP requirements?", "Which annual reviews are missing?", ...(onTaskDraft ? ["Assign career exploration to all 9th graders, due November 30"] : [])].map((text) => `<button type="button" data-search-example="${escapeSearch(text)}">${escapeSearch(text)}</button>`).join("")}</div>`);
  const resultsMarkup = (rawResult) => { const result = displayResult(rawResult, detailsVisible); return `${heading()}<div class="search-facts"><span class="eyebrow">FROM YOUR WORKSPACE</span><p>${escapeSearch(result.facts)}</p></div>
    <div class="search-ai-output" role="status" aria-live="polite"></div>
    <div class="search-result-links">${result.matches.map((s) => `<button type="button" class="btn small" data-student="${escapeSearch(s.id)}">Open ${escapeSearch(s.name)}</button>`).join("")}<button type="button" class="btn small" data-page="${escapeSearch(result.page)}">${result.sources.length ? "Review requirements & sources" : "Explore related records"}</button></div>`; };
  const updateFiles = () => {
    onFiles(attachments);
    if (!attachmentList) return;
    attachmentList.hidden = !attachments.length || !detailsVisible;
    attachmentList.innerHTML = detailsVisible ? attachments.map((file, index) => `<span>${escapeSearch(file.name)} · ${evidenceSize(file.size)}<button type="button" data-remove-attachment="${index}" aria-label="Remove ${escapeSearch(file.name)}" ${uploading ? "disabled" : ""}>×</button></span>`).join("") : "";
    input.placeholder = attachments.length ? "Assign to a student and requirement…" : "Ask about students or ICAP…";
    form.querySelector('[type="submit"]').textContent = attachments.length ? "Review" : policy.mode === "none" ? "Search" : "Ask";
  };
  const resolveAssignment = () => {
    resolvedQuery = input.value.trim();
    const resolved = resolveEvidenceAssignment(resolvedQuery, students());
    assignment = { studentId: resolved.student?.id || "", requirementId: resolved.needsChoice ? "" : resolved.requirement?.id || "" };
    review = null; uploadError = ""; receipt = null;
  };
  const record = () => students().find((student) => student.id === assignment.studentId);
  const requirement = () => requirements.find((item) => item.id === assignment.requirementId);
  const renderEvidence = () => {
    updateFiles();
    const header = `${heading()}<p class="search-hint">Attach evidence · choose a record, review, then approve.</p>`;
    if (!detailsVisible) {
      show(`${header}<p>${attachments.length ? `${attachments.length} file(s) staged. ` : ""}Reveal student details with the eye above to choose a student and requirement. Details are revealed only in search.</p>${uploadError ? `<p role="alert" class="form-error">${escapeSearch(uploadError)}</p>` : ""}`);
      return;
    }
    if (receipt && !attachments.length) {
      show(`${header}<div class="search-evidence-receipt" role="status"><strong>${receipt.count} document${receipt.count === 1 ? "" : "s"} added</strong><p>${escapeSearch(receipt.name)} · ${escapeSearch(receipt.school)} · ${escapeSearch(receipt.year)}<br>${escapeSearch(receipt.requirement)}</p><p>The requirement is pending staff review.</p></div>`);
      return;
    }
    if (review) {
      const s = record();
      show(`${header}<div class="search-evidence-review"><h3 tabindex="-1">Review attachment</h3><dl><dt>Student</dt><dd>${escapeSearch(s?.name || "Student unavailable")} · ${escapeSearch(s?.id || "")}</dd><dt>School / year</dt><dd>${escapeSearch(s?.school || "")} · ${escapeSearch(review.academicYear)}</dd><dt>Requirement</dt><dd>${escapeSearch(requirementGuides[review.requirementId]?.title || review.requirementId)}</dd></dl><ul>${review.files.map((file) => `<li>${escapeSearch(file.name)} · ${evidenceSize(file.size)}</li>`).join("")}</ul><p>Approval uploads these files to this requirement and sets it to Pending staff review.</p><p class="search-hint">${demo ? "Fictional demo: files stay in memory for this session." : "Files stay in your district’s workspace."} Files and assignment instructions are never sent to an AI model.</p><div class="search-evidence-actions"><button type="button" class="btn" data-evidence-edit ${uploading ? "disabled" : ""}>Back</button><button type="button" class="btn primary" data-evidence-approve ${uploading ? "disabled" : ""}>${uploading ? "Uploading…" : "Approve & upload"}</button></div></div>`);
      return;
    }
    const s = record();
    show(`${header}<div class="search-evidence-fields"><label for="search-evidence-student">Student</label><select id="search-evidence-student" data-evidence-student><option value="">Choose a student…</option>${students().map((student) => `<option value="${escapeSearch(student.id)}" ${student.id === assignment.studentId ? "selected" : ""}>${escapeSearch(student.name)} · ${escapeSearch(student.id)} · ${escapeSearch(student.school)} · ${escapeSearch(student.year)}</option>`).join("")}</select><label for="search-evidence-requirement">Requirement record</label><select id="search-evidence-requirement" data-evidence-requirement><option value="">Choose a requirement…</option>${requirements.map((item) => `<option value="${escapeSearch(item.id)}" ${item.id === assignment.requirementId ? "selected" : ""}>${escapeSearch(requirementGuides[item.id]?.title || item.title)}</option>`).join("")}</select>${s ? `<p class="search-hint">Portfolio year: ${escapeSearch(s.year)}</p>` : ""}<p class="search-hint">You can also type “Assign to [student name], annual review” in search. Both a student and a requirement are required.</p>${uploadError ? `<p role="alert" class="form-error">${escapeSearch(uploadError)}</p>` : ""}<p class="search-hint">${attachments.length} file(s) ready · nothing is saved until you approve.</p><div class="search-evidence-actions"><button type="button" class="btn" data-evidence-cancel>Cancel</button><button type="button" class="btn primary" data-evidence-review ${!attachments.length || !s || !requirement() || !paid ? "disabled" : ""}>Review attachment</button></div>${!paid ? '<p role="alert">An active account is required to add evidence.</p>' : ""}</div>`);
  };
  const prepareReview = () => {
    if (uploading) return;
    const s = record();
    if (!canViewEvidence() || !s || !requirement() || !attachments.length || !paid) {
      uploadError = "Choose both a student and a requirement before reviewing.";
      renderEvidence(); return;
    }
    review = { studentId: s.id, requirementId: assignment.requirementId, academicYear: s.year, files: [...attachments] };
    uploadError = "";
    renderEvidence();
    panel.scrollTop = 0;
    panel.querySelector(".search-evidence-review h3")?.focus({ preventScroll: true });
  };
  const approve = async () => {
    if (uploading || !review || !canViewEvidence()) return;
    const approved = review;
    const s = record();
    if (!s || s.id !== approved.studentId || s.year !== approved.academicYear || !requirement() || assignment.requirementId !== approved.requirementId || attachments.length !== approved.files.length || attachments.some((file, index) => file !== approved.files[index])) {
      review = null; uploadError = "The record or files changed. Review the attachment again."; renderEvidence(); return;
    }
    uploading = true;
    renderEvidence();
    try {
      await onEvidence([...approved.files], { studentId: approved.studentId, requirementId: approved.requirementId, academicYear: approved.academicYear }, (file) => {
        attachments = attachments.filter((item) => item !== file); updateFiles();
      }, canViewEvidence);
      attachments = []; input.value = ""; onQuery("");
      receipt = { count: approved.files.length, name: s.name, school: s.school, year: approved.academicYear, requirement: requirementGuides[approved.requirementId]?.title || approved.requirementId };
    } catch (error) { uploadError = error.message; }
    finally {
      uploading = false; review = null;
      if (!signal.aborted) renderEvidence();
    }
  };
  const acceptFiles = (incoming) => {
    if (uploading || !incoming.length) return;
    try {
      const next = [...attachments, ...incoming];
      if (next.length > EVIDENCE_MAX_FILES) throw Error("Attach up to 10 files at a time.");
      next.forEach(checkEvidenceFile);
      serial++; pending?.abort();
      attachments = next; review = null; receipt = null; uploadError = "";
      if (input.value.trim()) resolveAssignment();
      input.focus(); renderEvidence();
    } catch (error) { review = null; uploadError = error.message; renderEvidence(); }
  };
  container.addEventListener("dragover", (event) => {
    if (!Array.from(event.dataTransfer?.types || []).includes("Files")) return;
    event.preventDefault(); container.classList.add("drag-over");
  }, { signal });
  container.addEventListener("dragleave", (event) => { if (!container.contains(event.relatedTarget)) container.classList.remove("drag-over"); }, { signal });
  container.addEventListener("drop", (event) => {
    event.preventDefault(); container.classList.remove("drag-over");
    if (event.dataTransfer?.files.length) acceptFiles([...event.dataTransfer.files]);
  }, { signal });
  fileInput?.addEventListener("change", () => { acceptFiles([...fileInput.files]); fileInput.value = ""; }, { signal });
  const renderResults = () => {
    if (!lastResult) { hints(); return; }
    show(resultsMarkup(lastResult));
    const output = panel.querySelector(".search-ai-output");
    if (answerText && detailsVisible) {
      const title = container.ownerDocument.createElement("strong"); title.textContent = demo ? "Live AI · original fictional roster · review before use" : "AI explanation · review before use";
      const text = container.ownerDocument.createElement("p"); text.textContent = restoreStudentAliases(answerText, lastResult.aliases, students(), detailsVisible);
      output.append(title, text);
    } else output.textContent = message;
  };
  const submit = async () => {
    if (uploading) return;
    const query = input.value.trim();
    if (attachments.length) {
      if (query !== resolvedQuery) resolveAssignment();
      prepareReview();
      return;
    }
    if (!query) { hints(); return; }
    if (isTaskCommand(query)) {
      const commandSerial=++serial; pending?.abort();
      if (!onTaskDraft) { show(`${heading()}<p>Only school and district administrators can schedule requirements and assign educator tasks. Open Tasks & schedule to see your assigned work.</p>`); return; }
      show(`${heading()}<p role="status">Preparing a local task draft for review…</p>`);
      try {
        const handled = await onTaskDraft(query,() => !signal.aborted && serial === commandSerial);
        if (handled && !signal.aborted) close();
        else if (!handled && !signal.aborted) show(`${heading()}<p>Open Tasks & schedule to choose the group, activity and dates.</p>`);
      } catch(error) { if (!signal.aborted) show(`${heading()}<p role="alert">${escapeSearch(error.message)}</p>`); }
      return;
    }
    pending?.abort();
    const id = ++serial;
    const current = getPolicy();
    if (current.version !== policy.version || current.mode !== policy.mode) { close(); return; }
    const local = buildSearchContext(query, students());
    lastResult = local; answerText = ""; message = "";
    renderResults();
    const output = panel.querySelector(".search-ai-output");
    if (!aiEnabled(current)) {
      if (current.mode !== "none") { message = "Your selected AI mode needs setup. Local search is available."; renderResults(); }
      return;
    }
    if (!detailsVisible || !canExplain(local, detailsVisible)) {
      message = "Local results shown. Reveal details and search again to add an AI explanation."; renderResults(); return;
    }
    if (!paid) { output.textContent = "AI search requires an active account. Local records remain available."; return; }
    pending = new AbortController();
    output.textContent = "Preparing an AI explanation…";
    try {
      const result = await request({ query, version: policy.version }, pending.signal);
      if (signal.aborted || id !== serial || getPolicy().version !== policy.version || getPolicy().mode !== policy.mode) return;
      lastResult = demo ? { ...local, aliases: result.aliases } : result; answerText = result.answer; message = "";
      renderResults();
    } catch (error) {
      if (!signal.aborted && id === serial) output.textContent = error.message;
    }
  };
  form.addEventListener("submit", (event) => { event.preventDefault(); submit(); }, { signal });
  input.addEventListener("focus", () => { if (panel.hidden) { if (attachments.length || receipt) renderEvidence(); else hints(); } }, { signal });
  input.addEventListener("input", () => {
    onQuery(input.value);
    if (attachments.length) { if (!uploading) { resolveAssignment(); renderEvidence(); } return; }
    receipt = null; close(); hints();
  }, { signal });
  container.addEventListener("change", (event) => {
    if (uploading) return;
    if (event.target.matches("[data-evidence-student]")) assignment.studentId = event.target.value;
    else if (event.target.matches("[data-evidence-requirement]")) assignment.requirementId = event.target.value;
    else return;
    review = null; uploadError = ""; renderEvidence();
  }, { signal });
  container.addEventListener("click", (event) => {
    if (event.target.closest("[data-search-attach]") && !uploading) fileInput.click();
    const remove = event.target.closest("[data-remove-attachment]");
    if (remove && !uploading) { attachments.splice(Number(remove.dataset.removeAttachment), 1); review = null; uploadError = ""; renderEvidence(); }
    if (event.target.closest("[data-evidence-review]")) prepareReview();
    if (event.target.closest("[data-evidence-approve]")) approve();
    if (event.target.closest("[data-evidence-edit]") && !uploading) { review = null; renderEvidence(); }
    if (event.target.closest("[data-evidence-cancel]") && !uploading) {
      attachments = []; assignment = { studentId: "", requirementId: "" }; review = null; receipt = null;
      input.value = ""; onQuery(""); close();
    }
    if (event.target.closest("[data-search-privacy]")) {
      detailsVisible = !detailsVisible;
      serial++; pending?.abort(); answerText = ""; message = "";
      review = null;
      if (!detailsVisible && attachments.length) { input.value = ""; onQuery(""); }
      if (attachments.length || receipt) renderEvidence(); else renderResults();
      panel.querySelector("[data-search-privacy]")?.focus();
      return;
    }
    const example = event.target.closest("[data-search-example]");
    if (example) { input.value = example.dataset.searchExample; onQuery(input.value); submit(); }
    if (event.target.closest("[data-search-close]")) { close(); input.focus(); close(); }
    if (event.target.closest("[data-student],[data-page]")) close();
  }, { signal });
  container.ownerDocument.addEventListener("click", (event) => {
    if (!event.composedPath?.().includes(container) && !container.contains(event.target)) close();
  }, { signal });
  container.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); input.focus(); close(); }
  }, { signal });
  if (attachments.length) updateFiles();
  return () => { close(); lifetime.abort(); };
}
