import { resourceCatalog } from "./resource-catalog.mjs";
import { escapeHtml as e } from "./model.mjs";
import { validateSchoolWorksheet } from "./school-worksheet-policy.mjs";

const recommended = resourceCatalog.filter(r => r.audience === "student");
const demoSchools = new Map();
// A privacy timeout rebuilds the workspace DOM. Retain only the school template
// being typed for that same in-memory session, never student or portfolio data.
const studioSessions = new WeakMap();
const blankPrompt = () => ({ q: "", hint: "", opts: [] });
const emptySchool = schoolId => ({ schoolId, versions: [], hiddenBases: [] });

export function schoolWorksheetCopy(resource) {
  if (!recommended.includes(resource)) throw Error("Choose a student worksheet.");
  return {
    baseId: resource.id, baseVersion: resource.version, title: resource.title,
    intro: [resource.purpose, resource.reading].filter(Boolean).join("\n"),
    questions: resource.questions.map(item => ({
      q: item.text, hint: item.hint || "", opts: [...(item.opts ?? item.topics ?? [])]
    }))
  };
}

export function schoolWorksheetPrint(record) {
  const hasAction = record.questions.some(item => item.q.trim().toLowerCase() === "our next move");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
    <title>${e(record.title)}</title>
    <style>
      @page{size:letter;margin:.55in}*{box-sizing:border-box}
      body{font:12pt/1.36 Arial,sans-serif;color:#193347;margin:0;overflow-wrap:anywhere}
      header{display:flex;justify-content:space-between;gap:12pt;padding-bottom:7pt;border-bottom:1.5pt solid #18675e;font-weight:bold;font-size:10pt}
      h1{font-size:21pt;line-height:1.2;margin:14pt 0 7pt}p{margin:5pt 0;white-space:pre-wrap}
      .row{display:flex;gap:14pt;margin:11pt 0;font-size:10pt}
      .row span{flex:1;border-bottom:1px solid #81929b;padding-bottom:4pt}
      section,footer{break-inside:avoid;page-break-inside:avoid;margin-top:12pt}
      b{display:block;white-space:pre-wrap}small{display:block;font-size:10.5pt;margin-top:4pt;color:#425865;white-space:pre-wrap}
      i{display:inline-block;border:1pt solid #425865;width:10pt;height:10pt;margin-right:4pt}
      .option{display:inline-block;max-width:100%;font-size:11pt;margin:6pt 12pt 0 0}
      .line{height:22pt;border-bottom:.65pt solid #81929b}
      footer{padding:10pt 12pt;border:1pt solid #18675e;border-radius:6pt}
      footer .row{margin-bottom:0}
      @media screen{body{padding:22px;max-width:8.5in;margin:auto}}
    </style></head><body>
    <header><span>OPEN ICAP &nbsp;·&nbsp; School worksheet</span><span>${record.id ? e(record.id) + " · v" + e(record.version) : "Draft"}</span></header>
    <div class="row"><span>Name or meeting code</span><span>Date</span></div>
    <h1>${e(record.title)}</h1><p>${e(record.intro)}</p>
    <small>Write, sketch or talk it through. You can pass.</small>
    ${record.questions.map(({ q, hint, opts }, index) => `<section><b>${index + 1}. ${e(q)}</b>
      ${hint ? "<small>" + e(hint) + "</small>" : ""}
      ${opts.map(option => `<span class="option"><i></i>${e(option)}</span>`).join("")}
      <div class="line"></div><div class="line"></div></section>`).join("")}
    <footer>${hasAction ? "" : '<b>Our next move</b><div class="line"></div>'}<div class="row"><span>Who will help?</span><span>Check back</span></div></footer>
    <small>For review with students · Ask before sharing this page.</small></body></html>`;
}

// Memory only, scoped by fictional school. Real changes go through the authenticated API.
function demoRequest(schoolId, body) {
  const school = demoSchools.get(schoolId) || emptySchool(schoolId);
  if (!body) return school;
  let next;
  if (body.action !== "save" && !body.id) {
    const hidden = new Set(school.hiddenBases);
    if (body.action === "hide") hidden.add(body.baseId);
    else hidden.delete(body.baseId);
    next = { ...school, hiddenBases: [...hidden] };
  } else {
    const old = school.versions.find(v => v.id === body.id);
    if (body.id && old?.version !== body.version) throw Error("The worksheet changed. Refresh the library.");
    const content = body.action === "save" ? validateSchoolWorksheet(body, old) : old;
    const item = { ...content, id: body.id || crypto.randomUUID(), version: (old?.version || 0) + 1, hidden: body.action === "save" ? Boolean(old?.hidden) : body.action === "hide" };
    next = { ...school, versions: [item, ...school.versions] };
  }
  demoSchools.set(schoolId, next);
  return next;
}

const button = (action, label, value = "", style = "", disabled = false) =>
  `<button type="button" class="btn small ${style}" data-studio="${action}" data-key="${e(value)}"${disabled ? " disabled" : ""}>${label}</button>`;

function editForm(draft) {
  return `<div class="studio-edit">
    <p>Write reusable prompts only. Leave out student names, responses and private details. Saving updates the selected school’s library. Hidden copies stay hidden until restored.</p>
    <label>Worksheet title<input data-title maxlength="90" required value="${e(draft.title)}"></label>
    <label>Scenario or instructions<textarea data-intro maxlength="400" rows="3">${e(draft.intro)}</textarea></label>
    ${draft.questions.map(({q, hint, opts}, i) => `<fieldset data-prompt><legend>Prompt ${i+1}</legend>
      <label>Question<textarea data-q required maxlength="240" rows="2">${e(q)}</textarea></label>
      <label>Hint (optional)<input data-hint maxlength="200" value="${e(hint)}"></label>
      <label>Choices (optional) · One per line, up to five<textarea data-opts rows="2">${e(opts.join("\n"))}</textarea></label>
      <div class="studio-row">${button("up", "Move up", i, "", !i)}${button("down", "Move down", i, "", i === draft.questions.length - 1)}${button("remove", "Remove", i, "", draft.questions.length === 1)}</div>
    </fieldset>`).join("")}
    <div class="studio-row">${button("add", "Add prompt", "", "", draft.questions.length >= 8)}
    ${button("draft", "Preview draft")}${button("save", "Save for school", "", "primary")}${button("cancel", "Cancel")}</div>
  </div>`;
}

export function mountSchoolWorksheets(library, { schools, role, demo, api, session = schools }) {
  const host = library.querySelector("[data-school-studio]");
  if (!host || !schools?.length) return;
  const manage = role === "district_admin" || role === "school_admin";
  let state = studioSessions.get(session);
  if (!state || state.role !== role || state.demo !== demo || !schools.some(s => String(s.id) === state.schoolId)) {
    state = { schoolId: String(schools[0].id), role, demo };
    studioSessions.set(session, state);
  }
  const token = state.token = Symbol();
  const current = () => studioSessions.get(session) === state && state.token === token;
  let schoolId = state.schoolId;
  let data, draft, previous, busy = false;
  function remember() {
    if (current() && manage) state.work = draft ? { schoolId, draft, previous } : null;
  }
  const find = selector => host.querySelector(selector);
  function filters() {
    const hidden = new Set(data?.hiddenBases);
    for (const card of library.querySelectorAll("[data-resource-card]")) {
      if (hidden.has(card.dataset.resourceCard)) card.dataset.schoolHidden = "yes";
      else delete card.dataset.schoolHidden;
    }
    library.querySelector("[data-resource-grade]").dispatchEvent(new Event("change", { bubbles: true }));
  }
  const status = text => { find("[data-status]").textContent = text; };
  function render(message = "") {
    const groups = new Map();
    for (const v of data?.versions || []) {
      if (!groups.has(v.id)) groups.set(v.id, []);
      groups.get(v.id).push(v);
    }
    const selector = `<label>School<select data-school ${draft ? "disabled" : ""}>${schools.map(s =>
      `<option value="${e(s.id)}"${String(s.id) === schoolId ? " selected" : ""}>${e(s.name)}</option>`).join("")}</select></label>`;
    const row = ([current, ...past]) => `<article class="studio-item">
      <div class="studio-row"><strong>${e(current.title)} · v${e(current.version)}</strong>
      ${button("preview", "Preview &amp; print", data.versions.indexOf(current))}
      ${manage ? button("edit", "Edit", current.id) + button(current.hidden ? "show" : "hide", current.hidden ? "Restore" : "Hide", current.id) : ""}</div>
      ${past.length ? `<details><summary>Earlier versions (${past.length})</summary>${past.map(v =>
        `<div class="studio-row"><span>${e(v.title)} · v${e(v.version)}</span>${button("preview","Preview &amp; print",data.versions.indexOf(v))}${manage ? button("restore-version", "Use as new draft", data.versions.indexOf(v)) : ""}</div>`).join("")}</details>` : ""}
      </article>`;
    const active = [...groups.values()].filter(([v]) => !v.hidden);
    const archived = [...groups.values()].filter(([v]) => v.hidden);
    const options = recommended.map(r => `<option value="${e(r.id)}">${data?.hiddenBases.includes(r.id) ? "Hidden · " : ""}${e(r.title)}</option>`).join("");
    host.innerHTML = `<div class="studio-head"><h3>School worksheets</h3>${selector}</div>
      <p>Print a school worksheet for a conversation. Add the completed page as portfolio evidence with its title and version. School copies are print-only. Existing assignments stay unchanged.</p>
      ${demo ? "<p><strong>Fictional demo</strong> · Changes last until reload.</p>" : ""}
      ${!data ? button("retry", "Reload school worksheets") : draft ? editForm(draft) :
        `${manage ? `<div class="studio-row studio-tools">
          <label>Recommended worksheet<select data-base>${options}</select></label>
          ${button("copy", "Customize")}${button("toggle-base", "Hide for school")}${button("new", "Create blank", "", "primary")}
        </div><p>Hiding removes a recommendation from this school’s library view. Choose a hidden title above to restore it.</p>` : ""}
        ${active.length ? active.map(row).join("") : "<p>No school copies yet.</p>"}
        ${manage && archived.length ? `<details><summary>Hidden school copies (${archived.length})</summary>${archived.map(row).join("")}</details>` : ""}`}
      <p role="status" aria-live="polite" data-status></p>
      <div data-preview></div>`;
    status(message);
    updateBaseButton();
  }
  function updateBaseButton() {
    if (!find("[data-base]")) return;
    find('[data-studio="toggle-base"]').textContent = data.hiddenBases.includes(find("[data-base]").value) ? "Restore for school" : "Hide for school";
  }
  function readDraft() {
    return { ...draft, title: find("[data-title]").value, intro: find("[data-intro]").value,
      questions: [...host.querySelectorAll("[data-prompt]")].map(group => ({
        q: group.querySelector("[data-q]").value, hint: group.querySelector("[data-hint]").value,
        opts: group.querySelector("[data-opts]").value.split("\n").map(x => x.trim()).filter(Boolean)
      })) };
  }
  async function load(values) {
    if (!current() || busy || (values && !manage)) return;
    busy = true;
    host.inert = true;
    host.setAttribute("aria-busy", "true");
    status(values ? "Saving…" : "Opening school worksheets…");
    try {
      const body = values && { ...values, schoolId };
      // A remount while saving must wait for the write before fetching. Failed
      // writes retain the draft and its original optimistic version.
      if (state.pending) await state.pending.catch(() => {});
      if (!current()) return;
      const request = async () => {
        const result = demo ? demoRequest(schoolId, body) :
          await api("/api/school-worksheets" + (body ? "" : "?schoolId=" + encodeURIComponent(schoolId)), body);
        if (String(result?.schoolId) !== schoolId) throw Error("School changed. Reload school worksheets.");
        if (values) state.work = null;
        return result;
      };
      const pending = request();
      if (values) state.pending = pending;
      const result = await pending;
      if (!current()) return;
      data = result;
      const kept = manage && state.work?.schoolId === schoolId && state.work;
      draft = kept?.draft;
      previous = kept?.previous;
      filters();
      render(values ? "School library updated." : draft ? "Your unsaved draft is still here." : "");
      if (values?.baseId && !values.id && values.action !== "save") {
        find("[data-base]").value = values.baseId;
        updateBaseButton();
      }
    } catch (error) {
      if (current()) status(error.message || "Unable to open school worksheets.");
    } finally {
      if (values) state.pending = null;
      busy = false;
      host.inert = false;
      host.removeAttribute("aria-busy");
    }
  }
  function preview(record) {
    const area = find("[data-preview]");
    area.innerHTML = `<div class="studio-row"><strong>${e(record.title)} · ${record.id ? "v" + e(record.version) : "Draft"}</strong>
      ${button("print","Print","","primary",true)}${button("close","Close preview")}</div>
      <iframe class="document-preview-frame" title="School worksheet print preview" sandbox="allow-same-origin allow-modals"></iframe>`;
    const frame = area.querySelector("iframe");
    const print = area.querySelector('[data-studio="print"]');
    frame.onload = () => { print.disabled = false; };
    frame.srcdoc = schoolWorksheetPrint(record);
    area.scrollIntoView({ block: "nearest" });
  }
  host.onchange = event => {
    if (!current() || busy || draft) return;
    if (event.target.matches("[data-base]")) updateBaseButton();
    if (!event.target.matches("[data-school]")) return;
    const id = event.target.value;
    if (!schools.some(s => String(s.id) === id)) return;
    state.schoolId = schoolId = id;
    state.work = null;
    data = null;
    filters();
    render();
    void load();
  };
  host.oninput = () => {
    if (!current() || busy || !draft) return;
    draft = readDraft();
    remember();
    find("[data-preview]").replaceChildren();
  };
  host.onclick = async event => {
    const target = event.target.closest("[data-studio]");
    if (!current() || busy || !target || target.disabled) return;
    const { studio: action, key } = target.dataset;
    const i = Number(key);
    try {
      if (action === "retry") return load();
      if (action === "close") return find("[data-preview]").replaceChildren();
      if (action === "print") return find("iframe").contentWindow.print();
      if (action === "preview") return preview(data.versions[i]);
      if (!manage) return;
      const baseId = find("[data-base]")?.value;
      const latest = id => data.versions.find(v => v.id === id);
      if (draft) { draft = readDraft(); remember(); }
      switch (action) {
        case "toggle-base": return load({ baseId, action: data.hiddenBases.includes(baseId) ? "show" : "hide" });
        case "hide": case "show": return load({ action, id: key, version: latest(key).version });
        case "new": draft = { title: "", intro: "", questions: [blankPrompt()] }; break;
        case "copy": draft = schoolWorksheetCopy(recommended.find(r => r.id === baseId)); break;
        case "edit": case "restore-version": {
          const source = action === "edit" ? latest(key) : data.versions[i];
          previous = latest(source.id);
          draft = structuredClone(source);
          break;
        }
        case "cancel": draft = previous = null; break;
        case "add": draft.questions.push(blankPrompt()); break;
        case "remove": draft.questions.splice(i, 1); break;
        case "up": case "down": {
          const questions = draft.questions;
          const other = action === "up" ? i - 1 : i + 1;
          [questions[i], questions[other]] = [questions[other], questions[i]];
          break;
        }
        case "draft": return preview(validateSchoolWorksheet(draft, previous));
        case "save": return load({ action: "save", ...validateSchoolWorksheet(draft, previous),
          ...(previous ? { id: previous.id, version: previous.version } : {}) });
        default: return;
      }
      remember();
      render();
      if (draft) {
        const fields = host.querySelectorAll("[data-q]");
        if (["add", "remove", "up", "down"].includes(action))
          fields[action === "add" ? fields.length - 1 : Math.min(fields.length - 1, i + (action === "up" ? -1 : action === "down" ? 1 : 0))].focus();
        else find("[data-title]").focus();
      }
    } catch (error) { status(error.message); }
  };
  render();
  return load();
}
