import { resourceCatalog } from "./resource-catalog.mjs";
import { escapeHtml as e } from "./model.mjs";
import { schoolWorksheetPermissions, validateSchoolWorksheet } from "./school-worksheet-policy.mjs";

const recommended = resourceCatalog.filter(r => r.audience === "student");
const demoSchools = new Map();
// A privacy timeout rebuilds the workspace DOM. Only keep the current template
// or permissions draft for the same in-memory session, never student data.
const studioSessions = new WeakMap();
const blankPrompt = () => ({ q: "", hint: "", opts: [] });
const defaults = { schoolCanManage: true, educatorsCanCustomize: false, educatorsCanAssign: true, version: 0 };
const roles = { district_admin: "District admin", school_admin: "School admin", staff: "Educator", readonly: "Read-only educator" };
const scopes = { school: "School", district: "District", personal: "Personal" };
const canManage = (permissions, scope) => Object.hasOwn(scopes, scope) && permissions[scope] === true;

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
    <header><span>OPEN ICAP &nbsp;·&nbsp; ${scopes[record.scope] || "School"} worksheet</span><span>${record.id ? e(record.id) + " · v" + e(record.version) : "Draft"}</span></header>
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

// Fictional examples and edits stay in this page's memory. A district revision
// is shared across schools. Each school has its own settings and example.
function example(scope, baseId, title, intro, prompt) {
  const copy = schoolWorksheetCopy(recommended.find(r => r.id === baseId));
  copy.questions.push({ q: prompt, hint: "", opts: [] });
  return {
    ...validateSchoolWorksheet({ ...copy, title, intro }),
    id: crypto.randomUUID(), scope, version: 1, hidden: false
  };
}
let demoDistrict;
function demoSchool(schoolId) {
  demoDistrict ??= [example("district", "career-conversation", "Before our district career fair",
    "Imagine you can visit just two booths. Plan one conversation to help decide what you might like to try.",
    "Which booth would you visit first? Write one question you could ask someone who works there.")];
  if (!demoSchools.has(schoolId)) demoSchools.set(schoolId, {
    schoolId, hiddenBases: [], settings: { ...defaults },
    versions: [example("school", "course-plan", "My course request for next term",
      "Use the course list from our school. Bring your first choice and a backup to your advising meeting.",
      "If that class fills up, what else could you take to practice the same skill?")]
  });
  return demoSchools.get(schoolId);
}

// Schedules refer to a specific saved revision, even after later library edits.
export function demoWorksheetRevision(schoolId, resourceId, resourceVersion) {
  const school = demoSchools.get(String(schoolId));
  const match = v => "custom-" + v.id === resourceId && String(v.version) === String(resourceVersion);
  const record = demoDistrict?.find(match) || school?.versions.find(match);
  return record && !record.hidden && record.scope !== "personal" ? structuredClone(record) : null;
}

function demoRequest(schoolId, role, body) {
  const school = demoSchool(schoolId);
  const member = { role: role === "readonly" ? "staff" : role, can_edit: role === "staff" };
  const permissions = schoolWorksheetPermissions(member, school.settings);
  const denied = "This role cannot change that worksheet.";
  if (body?.action === "permissions") {
    if (!permissions.school || (!permissions.district && body.settings.schoolCanManage !== school.settings.schoolCanManage)) throw Error(denied);
    if (school.settings.version !== body.version) throw Error("Permissions changed. Reload this school.");
    school.settings = { ...body.settings, version: body.version + 1 };
  } else if (body) {
    if (!canManage(permissions, body.scope)) throw Error(denied);
    if (body.action !== "save" && !body.id) {
      if (!permissions.school) throw Error(denied);
      const hidden = new Set(school.hiddenBases);
      if (body.action === "hide") hidden.add(body.baseId);
      else hidden.delete(body.baseId);
      school.hiddenBases = [...hidden];
    } else {
      const versions = body.scope === "district" ? demoDistrict : school.versions;
      const old = versions.find(v => v.id === body.id);
      if (body.id && (!old || old.scope !== body.scope || old.version !== body.version)) throw Error("The worksheet changed. Refresh the library.");
      const content = body.action === "save" ? validateSchoolWorksheet(body, old) : old;
      versions.unshift({
        ...content, id: body.id || crypto.randomUUID(), scope: body.scope, version: (old?.version || 0) + 1,
        hidden: body.action === "save" ? Boolean(old?.hidden) : body.action === "hide"
      });
    }
  }
  return {
    ...school, permissions: schoolWorksheetPermissions(member, school.settings),
    versions: [...demoDistrict, ...school.versions.filter(v => v.scope !== "personal" || permissions.personal)]
  };
}

const button = (action, label, value = "", style = "", disabled = false) =>
  `<button type="button" class="btn small ${style}" data-studio="${action}" data-key="${e(value)}"${disabled ? " disabled" : ""}>${label}</button>`;

function editForm(draft, school) {
  const reach = {
    district: "All schools in this district can use the saved worksheet.",
    school: `Staff at ${e(school)} can use the saved worksheet.`,
    personal: "Only you can see this template in the library. Work added to a student record follows that record’s access rules."
  }[draft.scope];
  return `<div class="studio-edit">
    <p><strong>${scopes[draft.scope]} worksheet</strong> · ${draft.hidden ? "This copy stays hidden until restored." : reach}</p>
    <p>Write reusable prompts only. Leave out student names, responses and private details.</p>
    <label>Worksheet title<input data-title maxlength="90" required value="${e(draft.title)}"></label>
    <label>Scenario or instructions<textarea data-intro maxlength="400" rows="3">${e(draft.intro)}</textarea></label>
    ${draft.questions.map(({q, hint, opts}, i) => `<fieldset data-prompt><legend>Prompt ${i+1}</legend>
      <label>Question<textarea data-q required maxlength="240" rows="2">${e(q)}</textarea></label>
      <label>Hint (optional)<input data-hint maxlength="200" value="${e(hint)}"></label>
      <label>Choices (optional) · One per line, up to five<textarea data-opts rows="2">${e(opts.join("\n"))}</textarea></label>
      <div class="studio-row">${button("up", "Move up", i, "", !i)}${button("down", "Move down", i, "", i === draft.questions.length - 1)}${button("remove", "Remove", i, "", draft.questions.length === 1)}</div>
    </fieldset>`).join("")}
    <div class="studio-row">${button("add", "Add prompt", "", "", draft.questions.length >= 8)}
    ${button("draft", "Preview draft")}${button("save", draft.scope === "personal" ? "Save for me" : "Save for " + draft.scope, "", "primary")}${button("cancel", "Cancel")}</div>
  </div>`;
}

function permissionsForm(settings, district, school) {
  const option = (key, title, description, locked = false) =>
    `<label class="studio-setting"><input type="checkbox" data-setting="${key}"${settings[key] ? " checked" : ""}${locked ? " disabled" : ""}>
      <span>${title}<small>${description}</small></span></label>`;
  return `<fieldset class="studio-permissions"><legend>Worksheet permissions · ${e(school)}</legend>
    ${option("schoolCanManage", "School admins can manage this library",
      "Create and edit school copies, hide or restore recommendations and set educator permissions. Only district admins can change this setting.", !district)}
    ${option("educatorsCanCustomize", "Educators can make personal copies",
      "Create, edit and hide their own templates. Shared originals stay unchanged. Turning this off hides personal copies until you turn it back on.")}
    ${option("educatorsCanAssign", "Educators can plan and assign worksheets",
      "Turning this off blocks new planned entries and group assignments. Educators can still record one-on-one work.")}
    <p>Educators need student editing access for either option. Read-only educators can print and review progress. Existing assignments stay unchanged.</p>
    <div class="studio-row">${button("save-permissions", "Save permissions", "", "primary")}${button("cancel", "Cancel")}</div>
  </fieldset>`;
}

function roleNote(role, permissions) {
  if (permissions.district) return "Publish for every school or create a copy for one school. Set educator and school admin permissions separately for each school.";
  if (permissions.school) return "Manage this school’s worksheets and educator permissions. Make a school copy to adapt a district worksheet.";
  if (role === "school_admin") return "Your district manages this school’s library and permissions. You can still print, assign and use worksheets.";
  if (!permissions.edit) return "Read-only access · Print blank worksheets and review progress for students you can view.";
  return [
    "Use worksheets with individual students.",
    permissions.assign ? "You can also assign to groups." : "New planned entries and group assignments are off for educators at this school.",
    permissions.personal ? "Your personal copies are visible only to you in the library." : "Personal copies are off for educators at this school."
  ].join(" ");
}

function creatorTools(data, scope) {
  const { permissions, hiddenBases } = data;
  if (!canManage(permissions, scope)) return "";
  const choices = recommended.filter(r => permissions.school || !hiddenBases.includes(r.id));
  const options = choices.map(r => `<option value="${e(r.id)}">${hiddenBases.includes(r.id) ? "Hidden · " : ""}${e(r.title)}</option>`).join("");
  return `<div class="studio-row studio-tools">
    ${permissions.district ? `<label class="studio-scope">Save new copies for<select data-scope><option value="school">This school</option><option value="district"${scope === "district" ? " selected" : ""}>All district schools</option></select></label>` : ""}
    ${choices.length ? `<label>Recommended worksheet<select data-base>${options}</select></label>
    ${button("copy", "Customize", "", "primary")}${permissions.school ? button("toggle-base", "Hide for school") : ""}` : ""}
    ${button("new", "Create blank")}
  </div>${permissions.school ? "<p>Hiding a recommendation affects only this school. Select a hidden title above to restore it.</p>" : ""}`;
}

const actions = {
  use: "Use in a student record", assign: "Assign to students", progress: "View progress", schedule: "Schedule"
};
function available(action, record, permissions, role) {
  if (action === "progress") return true;
  if (record.hidden) return false;
  if (action === "use") return permissions.edit;
  if (action === "assign") return permissions.assign;
  return action === "schedule" && permissions.assign && ["district_admin", "school_admin"].includes(role) && record.scope !== "personal";
}

function savedWorksheets(data, role, onAction) {
  const { permissions, versions } = data;
  const groups = new Map();
  versions.forEach((v, i) => {
    if (!groups.has(v.id)) groups.set(v.id, []);
    groups.get(v.id).push(i);
  });
  const row = ([index, ...past]) => {
    const v = versions[index];
    const manage = canManage(permissions, v.scope);
    const visibility = (v.hidden ? "Restore" : "Hide") + (v.scope === "district" ? " district-wide" : "");
    const fork = v.scope === "district" && permissions.school ? "Make school copy" :
      v.scope !== "personal" && permissions.personal ? "Make personal copy" : "";
    const links = onAction ? Object.entries(actions)
      .filter(([action]) => available(action, v, permissions, role))
      .map(([action, label]) => button(action, label, index, action === "use" ? "primary" : "")).join("") : "";
    return `<article class="studio-item">
      <div class="studio-row"><strong><small class="studio-badge">${scopes[v.scope]}</small>${e(v.title)} · v${e(v.version)}</strong>
        ${fork && !v.hidden ? button("fork", fork, index) : ""}
        ${manage ? button("edit", "Edit", v.id) + button(v.hidden ? "show" : "hide", visibility, v.id) : ""}
      </div>
      <div class="studio-row">${links}${button("preview", "Preview &amp; print", index)}</div>
      ${past.length ? `<details><summary>Earlier versions (${past.length})</summary>${past.map(i =>
        `<div class="studio-row"><span>${e(versions[i].title)} · v${e(versions[i].version)}</span>${button("preview", "Preview &amp; print", i)}${manage ? button("restore-version", "Use as new draft", i) : ""}</div>`).join("")}</details>` : ""}
    </article>`;
  };
  const active = [...groups.values()].filter(([i]) => !versions[i].hidden);
  const archived = [...groups.values()].filter(([i]) => versions[i].hidden && canManage(permissions, versions[i].scope));
  return `${active.length ? active.map(row).join("") : "<p>No custom worksheets yet. Browse the recommended collection below.</p>"}
    ${archived.length ? `<details><summary>Hidden worksheets (${archived.length})</summary>${archived.map(row).join("")}</details>` : ""}`;
}

export function mountSchoolWorksheets(library, { schools, role, demo, api, session = schools, onAction, onPreviewChange }) {
  const host = library.querySelector("[data-school-studio]");
  if (!host || !schools?.length) return;
  let state = studioSessions.get(session);
  if (!state || state.role !== role || state.demo !== demo || !schools.some(s => String(s.id) === state.schoolId)) {
    state = { schoolId: String(schools[0].id), role, demo, previewRole: role };
    studioSessions.set(session, state);
  }
  const token = state.token = Symbol();
  const current = () => studioSessions.get(session) === state && state.token === token;
  let schoolId = state.schoolId;
  let actingRole = demo ? state.previewRole : role;
  let data, draft, previous, settings, scope, busy = false;
  function remember() {
    if (current()) state.work = draft || settings ? { schoolId, draft, previous, settings } : null;
  }
  const find = selector => host.querySelector(selector);
  function catalogAccess() {
    // The catalog outside the studio uses the actual member's rights. Keep
    // writes disabled for educators until live permissions arrive.
    if (demo || role !== "staff") return;
    for (const control of library.querySelectorAll("[data-resource-card] [data-action]")) {
      if (control.dataset.action === "assign-worksheet") control.disabled = !data?.permissions.assign;
      if (control.dataset.action === "choose-worksheet-student") control.disabled = !data?.permissions.edit;
    }
  }
  function filters() {
    catalogAccess();
    const hidden = new Set(data?.hiddenBases);
    for (const card of library.querySelectorAll("[data-resource-card]")) {
      if (hidden.has(card.dataset.resourceCard)) card.dataset.schoolHidden = "yes";
      else delete card.dataset.schoolHidden;
    }
    library.querySelector("[data-resource-grade]").dispatchEvent(new Event("change", { bubbles: true }));
  }
  const status = text => {
    const area = find("[data-status]");
    area.textContent = text;
    if (text && !busy) area.scrollIntoView?.({ block: "nearest" });
  };
  function render(message = "") {
    const school = schools.find(s => String(s.id) === schoolId).name;
    const disabled = draft || settings ? " disabled" : "";
    const selector = `<label>School<select data-school${disabled}>${schools.map(s =>
      `<option value="${e(s.id)}"${String(s.id) === schoolId ? " selected" : ""}>${e(s.name)}</option>`).join("")}</select></label>`;
    const roleSelector = demo ? `<label>Preview studio as<select data-preview-role${disabled}>${Object.entries(roles).map(([value, label]) =>
      `<option value="${value}"${value === actingRole ? " selected" : ""}>${label}</option>`).join("")}</select></label>` : "";
    host.innerHTML = `<div class="studio-head">
      <div><h3>Worksheet studio</h3>${demo ? "<p>Fictional demo · Changes last until reload.</p>" : ""}</div>
      ${selector}${roleSelector}
      ${data?.canSetPermissions && !disabled ? button("permissions", "Permissions") : ""}
    </div>
    ${demo ? "<p>The role preview applies only to the worksheet studio and worksheet progress.</p>" : ""}
    ${draft || settings ? "" : '<p role="status" aria-live="polite" data-status></p>'}
    ${!data ? button("retry", "Reload school worksheets") : draft ? editForm(draft, school) :
      settings ? permissionsForm(settings, data.permissions.district, school) :
      `<p>${roleNote(actingRole, data.permissions)}</p>
      ${creatorTools(data, scope)}
      ${savedWorksheets(data, actingRole, onAction)}
      <p>Editing or hiding a worksheet leaves existing assignments unchanged.</p>`}
    ${draft || settings ? '<p role="status" aria-live="polite" data-status></p>' : ""}
    <div data-preview></div>`;
    status(message);
    updateBaseButton();
  }
  function updateBaseButton() {
    const toggle = find('[data-studio="toggle-base"]');
    if (toggle) toggle.textContent = data.hiddenBases.includes(find("[data-base]").value) ? "Restore for school" : "Hide for school";
  }
  function readDraft() {
    return { ...draft, title: find("[data-title]").value, intro: find("[data-intro]").value,
      questions: [...host.querySelectorAll("[data-prompt]")].map(group => ({
        q: group.querySelector("[data-q]").value, hint: group.querySelector("[data-hint]").value,
        opts: group.querySelector("[data-opts]").value.split("\n").map(x => x.trim()).filter(Boolean)
      })) };
  }
  async function load(values) {
    if (!current() || busy) return;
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
        const result = demo ? demoRequest(schoolId, actingRole, body) :
          await api("/api/school-worksheets" + (body ? "" : "?schoolId=" + encodeURIComponent(schoolId)), body);
        if (String(result?.schoolId) !== schoolId) throw Error("School changed. Reload school worksheets.");
        if (values) state.work = null;
        return result;
      };
      const pending = request();
      if (values) state.pending = pending;
      const result = await pending;
      if (!current()) return;
      // Older installations only support school copies. Never infer broader
      // district, permission-setting or private access from the session role.
      const legacy = !result.permissions;
      const permissions = result.permissions || {
        ...schoolWorksheetPermissions({ role, can_edit: session.canEdit }, defaults), district: false
      };
      data = {
        ...result, permissions, settings: result.settings || defaults,
        versions: result.versions.map(v => ({ ...v, scope: v.scope ?? "school" })),
        canSetPermissions: !legacy && permissions.school
      };
      scope = canManage(permissions, scope) ? scope : permissions.personal ? "personal" : "school";
      const kept = state.work?.schoolId === schoolId && state.work;
      draft = kept?.draft && canManage(permissions, kept.draft.scope) ? kept.draft : null;
      previous = draft ? kept.previous : null;
      settings = data.canSetPermissions ? kept?.settings : null;
      remember();
      filters();
      render(values ? values.action === "permissions" ? "Permissions saved for this school." : "Worksheet library updated." :
        draft || settings ? "Your unsaved changes are still here." : "");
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
      if (values && current()) find("[data-status]").scrollIntoView?.({ block: "nearest" });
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
    const { value, dataset } = event.target;
    if (settings) {
      const key = dataset.setting;
      if (["educatorsCanCustomize", "educatorsCanAssign"].includes(key) || key === "schoolCanManage" && data.permissions.district) {
        settings[key] = event.target.checked;
        remember();
      }
      return;
    }
    if (event.target.matches("[data-base]")) return updateBaseButton();
    if (event.target.matches("[data-scope]") && data && canManage(data.permissions, value)) {
      scope = value;
      return;
    }
    if (event.target.matches("[data-school]") && schools.some(s => String(s.id) === value)) {
      state.schoolId = schoolId = value;
    } else if (demo && event.target.matches("[data-preview-role]") && Object.hasOwn(roles, value)) {
      state.previewRole = actingRole = value;
    } else return;
    if (demo) onPreviewChange?.(schoolId, actingRole);
    state.work = null;
    data = scope = null;
    filters();
    render();
    return load();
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
      if (!data) return;
      const { permissions, versions } = data;
      const latest = id => versions.find(v => v.id === id);
      const source = versions[i];
      if (action === "close") return find("[data-preview]").replaceChildren();
      if (action === "print") return find("iframe").contentWindow.print();
      if (action === "cancel") {
        draft = previous = settings = null;
        remember();
        return render();
      }
      if (settings) {
        if (action !== "save-permissions" || !data.canSetPermissions) return;
        const { version, ...options } = settings;
        return load({ action: "permissions", settings: options, version });
      }
      if (draft) {
        if (!canManage(permissions, draft.scope)) return;
        draft = readDraft();
        remember();
        switch (action) {
          case "add": draft.questions.push(blankPrompt()); break;
          case "remove": draft.questions.splice(i, 1); break;
          case "up": case "down": {
            const questions = draft.questions;
            const other = action === "up" ? i - 1 : i + 1;
            [questions[i], questions[other]] = [questions[other], questions[i]];
            break;
          }
          case "draft": return preview({ ...validateSchoolWorksheet(draft, previous), scope: draft.scope });
          case "save": return load({ action: "save", scope: draft.scope, ...validateSchoolWorksheet(draft, previous),
            ...(previous ? { id: previous.id, version: previous.version } : {}) });
          default: return;
        }
      } else {
        const baseId = find("[data-base]")?.value;
        if (Object.hasOwn(actions, action)) {
          if (source && source === latest(source.id) && available(action, source, permissions, actingRole))
            await onAction?.(action, source, schoolId, actingRole, permissions);
          return;
        }
        switch (action) {
          case "preview": return preview(source);
          case "permissions":
            if (!data.canSetPermissions) return;
            settings = { ...data.settings };
            break;
          case "toggle-base":
            if (!permissions.school) return;
            return load({ baseId, scope: "school", action: data.hiddenBases.includes(baseId) ? "show" : "hide" });
          case "hide": case "show": {
            const record = latest(key);
            if (!record || !canManage(permissions, record.scope)) return;
            return load({ action, scope: record.scope, id: key, version: record.version });
          }
          case "new": case "copy":
            if (!canManage(permissions, scope)) return;
            draft = action === "new" ? { title: "", intro: "", questions: [blankPrompt()], scope } :
              { ...schoolWorksheetCopy(recommended.find(r => r.id === baseId)), scope };
            break;
          case "fork": {
            const destination = source.scope === "district" && permissions.school ? "school" : "personal";
            if (!canManage(permissions, destination) || source.hidden || source.scope === "personal") return;
            draft = { ...validateSchoolWorksheet(source), scope: destination };
            break;
          }
          case "edit": case "restore-version": {
            const record = action === "edit" ? latest(key) : source;
            if (!record || !canManage(permissions, record.scope)) return;
            previous = latest(record.id);
            draft = { ...structuredClone(record), hidden: previous.hidden };
            break;
          }
          default: return;
        }
      }
      remember();
      render();
      if (draft) {
        const fields = host.querySelectorAll("[data-q]");
        if (["add", "remove", "up", "down"].includes(action))
          fields[action === "add" ? fields.length - 1 : Math.min(fields.length - 1, i + (action === "up" ? -1 : action === "down" ? 1 : 0))].focus();
        else find("[data-title]").focus();
      }
      if (settings) find("[data-setting]:enabled")?.focus();
    } catch (error) { if (current()) status(error.message); }
  };
  catalogAccess();
  render();
  return load();
}
