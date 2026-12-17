import { mountWorksheetCamera } from "./worksheet-camera.mjs";
import { activityResource, customWorksheetResource } from "./school-worksheet-policy.mjs";
import { createDemoSwitcher, demoRoleMarkup } from "./demo-roles.mjs";
import { mountSchoolWorksheets, demoWorksheetRevision, demoWorksheetPermissions } from "./school-worksheets.mjs";
import { demoLearningPortfolios } from './demo-learning.mjs';
import { tasksMarkup, taskFormMarkup } from './task-ui.mjs';
import { validateTask, taskAcademicYear, taskOccurrence, taskStudentProgress, taskStudentDue, taskStudentMatches, taskDisplayStatus, taskDraftFromQuery } from './task-policy.mjs';
import { privacyQueueMarkup, privacyQueueResults, privacyDetailMarkup, privacyStepDialog } from "./privacy-requests.mjs";
import { advancePrivacyRequest } from "./privacy-workflow.mjs";
import { correctionDialog, lifecycleDialog } from "./privacy-maintenance.mjs";
import { mountStaffPanel } from "./staff-panel.mjs";
import {
  YEAR,
  TODAY,
  requirements,
  applicableRequirements,
  domains,
  staff,
  schools,
  fixtures,
  DEMO_DISTRICT,
  coverage,
  workload,
  nextDue,
  compareDueDates,
  studentsByNextDue,
  currentStatus,
  emptyStudent,
  blankReadiness,
  rollPortfolio,
  escapeHtml as e,
  exportStudent,
  exportResource,
  printableResources,
  documentAudiences,
  RULE_URL,
} from "./model.mjs";
import {
  requirementGuides,
  glossary,
  requirementSource,
  authorityLabel,
} from "./guidance.mjs";
import {
  tierPill,
  supportTierContent,
  createTierHelpController,
} from "./tier-help.mjs";
import { categoryBadge, categoryHelpContent, categoryName, categoryOrder, documentCategory, organizeDocuments } from "./portfolio-categories.mjs";
import { tierReviewError, tierReviewAction } from "./tier-policy.mjs";
import { evidenceEntryGuide } from "./entry-guidance.mjs";
import { guidedArea, mountGuidedEntry } from "./guided-entry.mjs";
import { workflowDetail, supplementaryResources } from "./guide-details.mjs";
import { mountAccountNavigation } from "./account-navigation.mjs";
import { accountPanel, reminderRecipientRow } from "./account.mjs";
import { AI_MODES, aiSetupMessage } from "./ai-policy.mjs";
import { accountMenuMarkup } from "./account-menu.mjs";
import { districtLogoMarkup, mountDistrictLogos, checkDistrictLogo, DISTRICT_LOGO_MAX_BYTES } from "./district-branding.mjs";
import { defaultReminders, validateReminders } from "./reminder-policy.mjs";
import { mountAIQuestions } from "./ai-assistance.mjs";
import { aiSearchMarkup, mountAISearch } from "./ai-search.mjs?v=search-evidence-approval";
import { createDisplayPrivacy, createDisplayPrivacyIdleTimer } from "./display-privacy.mjs";
import { EVIDENCE_ACCEPT, EVIDENCE_MAX_FILES, checkEvidenceFile, evidenceFileType, evidenceSignature, evidenceSize } from "./evidence-policy.mjs";
import { previewEvidenceDocument, closeEvidencePreview } from "./evidence-ui.mjs";
import { findResource } from "./resource-catalog.mjs";
import { resourceLibrary, mountResourceLibrary, qualityGuidance } from "./resource-library.mjs";
import { topicWorksheets, worksheetEditor, mountWorksheetStarters, readWorksheetForm, applyWorksheetStep, learningReviewFields } from "./learning-ui.mjs";
import { newLearningActivity, validateLearningActivities, reconcileLearningActivities, invalidateLearningReviews, worksheetAssignmentCandidates, plannedWorksheetRecord, assignPlannedWorksheets } from "./learning-policy.mjs";
import { worksheetProgress as worksheetProgressMarkup, worksheetAssignmentGroups } from "./worksheet-progress.mjs";
import { evidenceDecisionError, evidenceExplanationNeeded } from "./evidence-review-policy.mjs";

const paths = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 7 M22 21v-2a4 4 0 0 0-3-3.87",
  queue: "M9 5h10v15H5V5h4 M9 3h6v4H9z M8 12h8 M8 16h5",
  shield: "M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7z M8 12l3 3 5-6",
  chart: "M4 3v18h17 M8 16v-5 M13 16V7 M18 16v-9",
  book: "M4 3h7a3 3 0 0 1 3 3v15a3 3 0 0 0-3-3H4z M14 6a3 3 0 0 1 3-3h5v15h-5a3 3 0 0 0-3 3",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  download: "M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5",
  check: "m5 12 4 4L19 6",
  clock: "M12 8v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  close: "m6 6 12 12 M6 18 18 6",
  plus: "M12 4v16 M4 12h16",
  filter: "M4 6h16 M7 12h10 M10 18h4",
  chevron: "m9 5 7 7-7 7",
  leaf: "M20 4S8 2 5 9s5 13 10 7 5-12 5-12 M4 21 16 9",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  menu: "M3 6h18 M3 12h18 M3 18h18",
  info: "M12 11v6 M12 7h.01 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  card: "M3 5h18v14H3z M3 9h18 M6 15h4",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  eyeOff: "m3 3 18 18 M10.6 5.1A12 12 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3 3.8 M6.2 6.2A20 20 0 0 0 2 12s3.5 7 10 7a12 12 0 0 0 5.8-1.5 M9.9 9.9a3 3 0 0 0 4.2 4.2",
};
const icon = (n) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n] || paths.grid}"/></svg>`;
const labels = {
  overview: "District overview",
  guide: "ICAP guide",
  students: "Students",
  tasks: "Tasks & schedule",
  queue: "Review queue",
  compliance: "Requirements",
  reports: "Reports",
  privacy: "Privacy & access",
  account: "Account controls",
};
const quickStartPreferenceKey = "open-icap:hide-quick-start";
function quickStartHidden() {
  try {
    return window.localStorage.getItem(quickStartPreferenceKey) === "true";
  } catch {
    return false;
  }
}
const state = {
  quickStartDismissed: quickStartHidden(),
  demo: ["/demo", "/demo.html"].includes(location.pathname),
  page: ["account","tasks"].includes(new URLSearchParams(location.search).get("section")) ? new URLSearchParams(location.search).get("section") : "overview",
  accountSection: "people",
  school: "",
  grade: "",
  owner: "",
  academicYear: "",
  search: "",
  workspaceQuery: "",
  workspaceFiles: [],
  evidence: {},
  evidenceErrors: {},
  queueFilter: "",
  taskYear: YEAR,
  taskView: "active",
  tasks: { tasks: [], schools: [], members: [], canCreate: false },
  taskDetail: null,
  tasksError: "",
  demoTasks: [],
  demoTaskCompletions: {},
  worksheetProgress: { assignmentKey: "", grade: "", school: "", status: "pending", page: 0 },
  students: [],
  audit: [],
  requests: [],
  privacyFilters: { view: "open", type: "", search: "", page: 0 },
  privacySelected: null,
  privacyDetail: null,
  privacyError: "",
  demoPrivacyCases: {},
  selected: null,
  tab: "overview",
  session: {
    name: "Jordan Ellis",
    district: DEMO_DISTRICT,
    role: "district_admin",
    edition: "demo",
  },
  paid: true,
  account: { canManage: true, ai: { mode: "none", version: 0, externalConsent: false, available: { full: false, safe: false, none: true } }, billing: { edition: "hosted", status: "active", licensedStudents: 100, rosterStudents: 100, paidUntil: 0, monthlyUnitCents: 25, hasSubscription: true, hasCustomer: true, configured: false } },
  schoolOptions: schools,
  rosterPage: 0,
  history: {},
};
const root = document.querySelector("#root"),
  drawerRoot = document.querySelector("#drawer-root"),
  modal = document.querySelector("#modal");
const tierHelp = createTierHelpController(document, window);
const categoryHelp = createTierHelpController(document, window, { selector: "[data-category-help]", dataKey: "categoryHelp", id: "portfolio-category-tooltip", content: categoryHelpContent });
const displayPrivacy = createDisplayPrivacy();
const studentName = (student) => e(displayPrivacy.student(student));
const staffName = (name) => e(name);
const privateText = (value) => e(displayPrivacy.text(value));
let disposeAccountNavigation = () => {};
let pendingPrivateAction = null;
let suspendedModalForm = null;
const privacyIdleTimer = createDisplayPrivacyIdleTimer(document, () => {
  if (displayPrivacy.visible) void togglePrivacy(undefined, false);
});
function privacyButton(context, compact = false) {
  const visible = displayPrivacy.visible;
  const action = visible ? "Hide" : "Reveal";
  return `<span class="privacy-toggle"><button type="button" class="icon-button privacy-button" data-action="toggle-privacy" data-privacy-context="${context}" aria-label="${action} student information" aria-pressed="${visible}" aria-describedby="privacy-tip-${context}">${icon(visible ? "eyeOff" : "eye")}${compact ? "" : `<span>${visible ? "Details visible" : "Details hidden"}</span>`}</button><span class="privacy-tooltip" id="privacy-tip-${context}" role="tooltip">Click to ${action.toLowerCase()} full student names and other student personal information. Details hide after 10 seconds without mouse, keyboard or touch activity. Student identity data is encrypted.</span></span>`;
}
function modalPrivacyBar() {
  return `<div class="modal-privacy-bar">${privacyButton("modal")}</div>`;
}
function requestStudentName(id) {
  const student = state.students.find((s) => s.id === id);
  return student ? studentName(student) : privateText(id);
}
function showPrivacyGate(resume) {
  pendingPrivateAction = resume;
  modal.innerHTML = `<div class="privacy-gate"><h2>Student information is hidden</h2><p>Reveal full student names and other student personal information to edit records, preview documents or download exports. Details hide after 10 seconds without mouse, keyboard or touch activity, when you hide them, or when you reload the page.</p>${privacyButton("gate")}<div class="actions"><button type="button" class="btn" data-action="close-modal">Cancel</button></div></div>`;
  if (!modal.open) modal.showModal();
  modal.querySelector('[data-action="toggle-privacy"]')?.focus();
}
async function togglePrivacy(context, restoreFocus = true) {
  const resume = pendingPrivateAction;
  pendingPrivateAction = null;
  displayPrivacy.visible = !displayPrivacy.visible;
  privacyIdleTimer.setVisible(displayPrivacy.visible);
  if (!displayPrivacy.visible) {
    closeEvidencePreview();
    state.search = "";
    state.privacyFilters.search = "";
    state.workspaceQuery = "";
    // Detach rather than mask input values or replace them with placeholders:
    // unsaved edits survive, and private values leave the document entirely.
    const form = modal.open && modal.querySelector("form");
    if (form) {
      suspendedModalForm = form;
      form.remove();
      showPrivacyGate(() => {
        const savedForm = suspendedModalForm;
        suspendedModalForm = null;
        modal.innerHTML = modalPrivacyBar();
        modal.append(savedForm);
        savedForm.querySelector("input,select,textarea,button")?.focus();
      });
    }
  }
  render();
  if (state.selected) drawStudent();
  if (displayPrivacy.visible && resume) {
    await resume();
    // Downloads have no subsequent form, so dismiss their reveal gate.
    if (modal.querySelector(".privacy-gate")) modal.close();
  }
  if (!restoreFocus) return;
  const scope = modal.open ? modal : state.selected ? drawerRoot : root;
  (scope.querySelector(`[data-privacy-context="${context}"]`) ||
    scope.querySelector('[data-action="toggle-privacy"]'))?.focus();
}
let toastTimer;
let disposeAIQuestions = () => {};
let disposeAISearch = () => {};
modal.addEventListener("close", () => {
  disposeAIQuestions();
  pendingPrivateAction = null;
  suspendedModalForm = null;
  modal.innerHTML = "";
});
function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("visible"), 4200);
}
async function api(path, body, method = body ? "POST" : "GET", signal) {
  if (state.demo && !path.startsWith("/api/demo/")) throw Error("This action requires a signed-in workspace.");
  const r = await fetch(path, {
    method,
    signal,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  let v;
  try {
    v = await r.json();
  } catch {
    throw Error("The server did not return a valid response.");
  }
  if (!r.ok) {
    if (r.status === 401) {
      location.href = "/login";
      throw Error("Sign in again.");
    }
    if (r.status === 402) {
      state.paid = false;
      state.page = "account";
      render();
    }
    throw Error(v.error || "Request failed.");
  }
  return v;
}
async function requestWorkspaceAI(feature, body, signal) {
  const result = await (state.demo
    ? api(`/api/demo/ai/${feature}`, { ...body, mode: state.account.ai.mode, externalConsent: state.account.ai.externalConsent }, "POST", signal)
    : api(`/api/ai/${feature}`, body, "POST", signal));
  if (state.demo && result.quota) state.account.ai.demoQuota = result.quota;
  return result;
}
async function loadRoster(endpoint) {
  let cursor = "";
  const list = [];
  do {
    const page = await api(
      endpoint + (cursor ? "?after=" + encodeURIComponent(cursor) : ""),
    );
    list.push(...page.students);
    cursor = page.cursor;
    if (list.length >= 10000 && cursor)
      throw Error(
        "This workspace exceeds the 10,000-record interactive limit. Use school-scoped deployments or an operator-assisted export.",
      );
  } while (cursor);
  return list;
}
let switchDemoRole;
async function start() {
  if (state.demo) {
    let demoInvitationsConfigured = false;
    try {
      const config = await api("/api/demo/ai/config");
      demoInvitationsConfigured = Boolean(config.invitationsConfigured);
      state.account.ai.available = config.available;
      state.account.ai.demoQuota = config.quota;
    }
    catch { /* The fictional workspace also works without an AI connection. */ }
    state.account.logo = { imageUrl: "/demo-district-logo.png" };
    state.students = demoLearningPortfolios(fixtures(), { today: TODAY });
    state.account.staff = { canManage: true, canManageAdmins: true, configured: demoInvitationsConfigured, schools: schools.map((name, i) => ({ id: String(i), name })), members: [
      { id: 'demo-school-admin', ownerName: 'Casey Morgan', email: 'casey@example.org', schoolId: '0', role: 'school_admin', active: true, canEdit: true, canReassign: true, version: 1 },
      { id: 'demo-educator', ownerName: staff[1], email: 'educator@example.org', schoolId: '0', role: 'staff', active: true, canEdit: true, canReassign: true, version: 1 },
    ], invitations: [] };
    state.account.settingsAudit = [];
    state.session.id = 'demo-admin';
    switchDemoRole = createDemoSwitcher(state);
    state.demoTasks = [
      { ...validateTask({ title:'Career exploration before December',kind:'student',grade:9,year:YEAR,schoolId:'',available:YEAR.slice(0,4)+'-09-01',due:YEAR.slice(0,4)+'-11-30',repeat:true,track:true,state:'active',resourceId:'career-conversation',resourceVersion:findResource('career-conversation').version }),id:'demo-career-schedule',authority:'district_admin',version:1,createdAt:YEAR.slice(0,4)+'-08-01 12:00:00' },
      { ...validateTask({ title:'Review ninth-grade career goals',kind:'educator',grade:9,year:YEAR,schoolId:'',available:YEAR.slice(0,4)+'-09-01',due:YEAR.slice(0,4)+'-12-10',repeat:false,track:true,state:'active',assignee:'all' }),id:'demo-educator-task',authority:'district_admin',version:1,createdAt:YEAR.slice(0,4)+'-08-01 12:00:00' },
    ];
    await refreshTasks();
    state.audit = [
      {
        created_at: TODAY + "T09:15:00Z",
        action: "Annual review recorded",
        actor: "Jordan Ellis",
        student_id: "s2",
      },
      {
        created_at: TODAY + "T08:40:00Z",
        action: "Evidence review completed",
        actor: "Morgan Chen",
        student_id: "s3",
      },
    ];
    const relativeCaseDate = (days) => { const date = new Date(TODAY + "T12:00:00Z"); date.setUTCDate(date.getUTCDate() + days); return date.toISOString().slice(0,10); };
    state.requests = [
      { id: "r1", student_id: "s1", type: "Access", received: relativeCaseDate(-50), due: relativeCaseDate(-5), status: "Identity review", requester: "Parent / guardian", note: "Verify rights-holder before disclosure.", workflow: {}, version: 1 },
      { id: "r2", student_id: "s2", type: "Correction", received: relativeCaseDate(-10), due: relativeCaseDate(35), status: "Identity review", requester: "Eligible student", note: "Review the requested factual correction.", workflow: {}, version: 1 },
      { id: "r3", student_id: "s3", type: "Access", received: relativeCaseDate(-20), due: relativeCaseDate(25), status: "Identity review", requester: "Parent / guardian", note: "Fictional completed response example.", workflow: {}, version: 1 },
    ];
    const demoActor = { id: "demo-admin", name: state.session.name };
    const demoVerify = { method: "school_record", rightsHolder: "Eligible student", reference: "Fictional restricted verification register", confirmed: true };
    state.requests[1] = advancePrivacyRequest(state.requests[1],"verify",demoVerify,demoActor);
    let completedCase = advancePrivacyRequest(state.requests[2],"verify",{ ...demoVerify, rightsHolder: "Parent / guardian" },demoActor);
    completedCase = advancePrivacyRequest(completedCase,"prepare",{ decision: "fulfilled", summary: "Fictional reviewed access response.", reviewed: true, recordVersion: 1 },demoActor);
    completedCase = advancePrivacyRequest(completedCase,"deliver",{ date: TODAY, channel: "secure_portal", reference: "Fictional delivery confirmation", recipientVerified: true },demoActor);
    const demoCaseEvents = [];
    demoCaseEvents.push({ kind: "deliver", actor: demoActor.name, request_version: completedCase.version, detail: JSON.stringify({ status: completedCase.status, workflow: completedCase.workflow }), created_at: new Date().toISOString() });
    state.requests[2] = completedCase;
    state.demoPrivacyCases.r3 = { events: demoCaseEvents, amendments: [] };
    render();
    return;
  }
  try {
    const b = await api("/api/bootstrap");
    Object.assign(state.session, b.session);
    state.paid = b.entitled;
    state.account = b.account;
    state.requests = b.requests;
    if (state.session.role !== "staff") state.requests = await loadPrivacyRequests();
    state.audit = b.audit;
    state.schoolOptions = b.schools || [];
    if (b.entitled) state.students = await loadRoster("/api/students");
    else {
      state.page = "account";
      state.students = await loadRoster("/api/recovery");
    }
    if (b.entitled) await refreshTasks().catch(error => { state.tasksError = error.message; });
    render();
  } catch (err) {
    root.innerHTML = `<main class="doc-page"><a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>Open ICAP<span class="brand-dot">.</span></a><h1>Workspace unavailable</h1><p>${e(err.message)}</p><a class="btn" href="/login">Return to login</a><a class="btn" href="/demo">Explore the demo</a></main>`;
  }
}
const badge = (s) =>
  `<span class="status ${s}"><i class="badge-dot"></i>${{ reviewed: "Reviewed", pending: "Needs review", missing: "Missing", not_applicable: "Not applicable" }[s] || e(s)}</span>`;
const select = (name, values, empty, value) =>
  `<select class="filter-select" aria-label="${empty}" data-filter="${name}"><option value="">${empty}</option>${values.map((v, index) => `<option ${String(v) === String(value) ? "selected" : ""} value="${name === "owner" ? index : e(v)}">${name === "owner" ? staffName(v) : e(v)}</option>`).join("")}</select>`;
function filtered() {
  return state.students.filter(
    (s) =>
      (!state.academicYear || s.year === state.academicYear) &&
      (!state.school || s.school === state.school) &&
      (!state.grade || s.grade === Number(state.grade)) &&
      (!state.owner || s.owner === state.owner) &&
      (!state.search ||
        `${s.name} ${s.id} ${s.goal}`
          .toLowerCase()
          .includes(state.search.toLowerCase())),
  );
}
function filterBar() {
  return `<div class="filters">${select("school", [...new Set(state.students.map((s) => s.school))], "All schools", state.school)}${select("grade", [9, 10, 11, 12], "All grades", state.grade)}${select("academicYear", [...new Set(state.students.map((s) => s.year))], "All portfolio years", state.academicYear)}${select("owner", [...new Set(state.students.map((s) => s.owner))], "All staff owners", state.owner)}<span class="filter-caption">${icon("filter")} ${filtered().length} students in this view</span>${state.school || state.grade || state.owner || state.academicYear ? '<button class="icon-button" data-action="clear-filters" aria-label="Clear filters">' + icon("close") + "</button>" : ""}</div>`;
}
function setNavigationOpen(open) {
  document.querySelector("#sidebar").classList.toggle("open", open);
  const menu = root.querySelector('[data-action="menu"]');
  menu.setAttribute("aria-expanded", String(open));
  (open ? root.querySelector('[data-action="close-menu"]') : menu)?.focus();
}
function render() {
  tierHelp.hide();
  categoryHelp.hide();
  disposeAISearch();
  // Assign aliases in roster order so sorting, filtering and navigation do not
  // change the label used to identify a masked student.
  for (const student of state.students) displayPrivacy.student(student);
  const queue = workload(state.students).filter(
    (x) => x.status === "pending",
  ).length;
  root.innerHTML = `<div class="shell"><aside class="sidebar" id="sidebar"><button type="button" class="icon-button mobile-nav-close" data-action="close-menu" aria-label="Close navigation">Close menu${icon("close")}</button><a class="brand" href="${state.demo ? "https://openicap.org" : "/"}"><span class="brand-mark" aria-hidden="true"></span><span class="brand-wordmark"><span>Open ICAP<span class="brand-dot">.</span></span><span class="brand-region">Colorado</span></span></a><section class="workspace-district" aria-label="Current district"><span>${state.demo ? "Demo district" : "Current district"}</span><strong>${e(state.session.district)}</strong></section><div class="nav-label">ADVISING</div>${[
    ["overview", "grid"],
    ["guide", "book"],
    ["students", "users"],
    ["tasks", "clock"],
    ["queue", "queue"],
    ["compliance", "shield"],
    ["reports", "chart"],
  ]
    .map(
      ([p, i]) =>
        `<button class="nav-item ${state.page === p ? "active" : ""}" data-page="${p}">${icon(i)}${labels[p]}${p === "queue" ? `<span class="count">${queue}</span>` : ""}</button>`,
    )
    .join(
      "",
    )}<div class="nav-label">OVERSIGHT</div><button class="nav-item ${state.page === "privacy" ? "active" : ""}" data-page="privacy">${icon("shield")}Privacy & access</button><button class="nav-item ${state.page === "account" ? "active" : ""}" data-page="account">${icon("card")}Account controls</button><a class="nav-item" href="/research.html" target="_blank" rel="noopener">${icon("book")}Research & sources</a><div class="sidebar-bottom"><div class="sidebar-school-logo">${districtLogoMarkup(state.session.district, state.account.logo)}</div></div></aside><div class="main-shell"><header class="topbar"><div class="topbar-heading"><button class="icon-button mobile-menu" data-action="menu" aria-label="Open navigation" aria-controls="sidebar" aria-expanded="false">${icon("menu")}</button><div class="breadcrumbs"><span>Workspace</span><span>/</span><strong>${labels[state.page]}</strong></div></div>${aiSearchMarkup(state.account.ai, state.workspaceQuery, displayPrivacy.visible, state.workspaceFiles, privacyButton("topbar", true))}<div class="top-actions">${state.demo ? demoRoleMarkup(state.session.role) : ""}<span class="year-pill">${state.academicYear || "Current portfolios"}</span><div class="topbar-school-logo">${districtLogoMarkup(state.session.district, state.account.logo)}</div><button class="icon-button" data-page="queue" aria-label="Open review queue">${icon("bell")}</button>${accountMenuMarkup(state.session, state.demo)}</div></header><main class="content" id="main">${pageContent()}</main></div></div>`;
  mountResourceLibrary(root);
  for (const library of root.querySelectorAll("[data-resource-library]")) {
    const schools = state.tasks.schools?.length ? state.tasks.schools : state.account.staff?.schools || [];
    mountSchoolWorksheets(library, { schools, role: state.session.role, demo: state.demo, api, session: state.session, onAction: studioAction });
  }
  bindWorksheetProgress();
  bindPrivacyQueue();
  mountDistrictLogos(root);
  bindAccount();
  applyStaffControls(root);
  disposeAISearch = mountAISearch(root.querySelector("[data-workspace-search]"), {
    policy: state.account.ai, getPolicy: () => state.account.ai,
    students: () => state.students, demo: state.demo, paid: state.paid,
    initialDetailsVisible: displayPrivacy.visible,
    displayResult: (result, visible) => visible ? result : {
      ...result,
      facts: result.individual ? "Matching portfolios found. Reveal personal information to view student details, or open a masked portfolio below." : result.facts,
      matches: result.matches.map((s) => ({ ...s, name: `Student ${String(state.students.findIndex((student) => student.id === s.id) + 1).padStart(3, "0")}` })),
    },
    canExplain: (_result, visible) => visible,
    files: state.workspaceFiles,
    onFiles: (files) => { state.workspaceFiles = files; },
    onEvidence: async (files, assignment, onUploaded, canView) => {
      if (!assignment.requirementId || !requirements.some((r) => r.id === assignment.requirementId)) throw Error("Choose a requirement record.");
      await uploadEvidenceFiles(files, assignment.studentId, assignment.requirementId, "", onUploaded, canView, assignment.academicYear);
      // Keep the receipt in search while refreshing the records behind it.
      if (root.querySelector("#main")) root.querySelector("#main").innerHTML = pageContent();
      if (state.selected) drawStudent();
      bindAccount();
    },
    onTaskDraft: state.paid && state.session.role !== 'staff' ? async (query,canOpen) => {
      await refreshTasks();
      if (!canOpen()) return true;
      const draft = taskDraftFromQuery(query,{ year:state.taskYear,today:TODAY,schools:state.tasks.schools,members:state.tasks.members });
      if (!draft) return false;
      state.workspaceQuery = '';
      const open = () => openTaskForm(null,draft);
      if (!displayPrivacy.visible) showPrivacyGate(open); else open();
      return true;
    } : null,
    isTaskCommand: (query) => Boolean(taskDraftFromQuery(query,{year:state.taskYear,today:TODAY})),
    onQuery: (value) => { state.workspaceQuery = value; },
    request: (body, signal) => requestWorkspaceAI("search", body, signal),
  });
}
function title(h, p, actions = "") {
  const heading = state.demo && state.session.role !== "district_admin"
    ? (state.session.role === "staff" ? "YOUR STUDENTS" : "YOUR SCHOOL")
    : "YOUR DISTRICT, AT A GLANCE";
  return `<div class="heading-row"><div><p class="greeting">${state.page === "overview" ? heading : "COLORADO ICAP · " + YEAR}</p><h1>${h}</h1><p>${p}</p></div><div class="actions">${actions}</div></div>`;
}
function pageContent() {
  const maintenanceNotice = state.account.lifecycle?.state === "retrieval" ? '<div class="notice" role="status"><strong>Service ended · retrieval and correction only.</strong> Routine planning, uploads, AI and reminders are stopped. Use Privacy & access for scoped record retrieval, verified corrections and approved retention actions.</div>' : "";
  if (!state.paid && !["privacy", "account", "guide"].includes(state.page))
    return maintenanceNotice + account();
  return maintenanceNotice + {
    overview,
    guide,
    students,
    tasks: () => tasksMarkup(state.tasks,{ year:state.taskYear,today:TODAY,visible:displayPrivacy.visible,detail:state.taskDetail,view:state.taskView,error:state.tasksError,aliasFor:(target,kind,index)=>kind==='student' ? displayPrivacy.student(state.students.find(student=>student.id===target.id) || target) : `Educator ${index+1}` }),
    queue,
    compliance,
    reports,
    privacy,
    account,
  }[state.page]();
}
function documentationHelp(r, expanded = false) {
  const g = requirementGuides[r.id];
  return `<div class="requirement-explanation"><p>${e(g.meaning)}</p><p class="applicability"><strong>When it applies:</strong> ${e(g.applies)}</p><details class="check-guidance" ${expanded ? "open" : ""}><summary>What should I check, and what do I do next?</summary><h4>What to check</h4><ul>${g.checks.map((c) => `<li>${e(c)}</li>`).join("")}</ul><h4>Suggested documentation</h4><p>${e(g.example)}</p><p class="guidance-example-note">This is an example, not a required statewide template. Use your district’s approved records and review expectations.</p><h4>If the record is missing or unclear</h4><p>${e(g.next)}</p></details></div>`;
}
function statusHelp() {
  return `<details class="status-explainer"><summary>What do the documentation statuses and percentages mean?</summary><dl><div><dt>Missing</dt><dd>No supporting record has been recorded here. Follow up with the staff owner; the student may already have completed the activity.</dd></div><div><dt>Needs review</dt><dd>A record is available or has changed, and a staff member still needs to check that it supports this component.</dd></div><div><dt>Reviewed</dt><dd>Staff checked the current record for this component. It is not state approval or a finding that the student is ready to graduate.</dd></div><div><dt>Not applicable</dt><dd>Staff documented why an allowed conditional component or exception does not apply. Missing documentation alone is not a reason to exclude a component.</dd></div></dl><p>Coverage is the number of documentation components reviewed divided by the number that apply to the selected students and portfolio years. It measures record review, not student achievement. Local graduation demonstrations are recorded separately.</p></details>`;
}
function supportPrimer() {
  return `<div class="support-primer">${supportTierContent()}</div>`;
}

function quickStart() {
  if (state.quickStartDismissed) return "";
  return `<section class="icap-start" aria-label="Welcome to ICAP"><button type="button" class="icon-button icap-start-close" data-action="dismiss-quick-start" aria-label="Close ICAP welcome notice" title="Close notice">${icon("close")}</button><div><p class="eyebrow">NEW TO ICAP? START HERE</p><h2>Help every student plan for life after high school.</h2><p>ICAP means <strong>Individual Career and Academic Plan</strong>. It is an ongoing planning process and a record of goals, courses, experiences and next steps. Your job is to make sure students receive help, staff record the work and missing documentation gets followed up.</p><p class="tiny">Planning begins no later than ninth grade. CDE guidance calls for annual review in grades 9–12. Plans can lead to college, training, apprenticeships, military service or work.</p></div><div class="icap-start-actions"><button type="button" class="btn primary" data-page="guide">Show me how ICAP works</button><button type="button" class="text-link icon-button" data-action="dismiss-quick-start" data-remember="true">Don't show me again</button></div></section>`;
}
function progressMarkup() {
  return worksheetProgressMarkup(state.students, state.worksheetProgress, {
    visible: displayPrivacy.visible, nameFor: student => displayPrivacy.student(student),
    canEdit: student => state.session.role !== "staff" || (state.session.canEdit && student.owner === state.session.ownerName),
    previewReadOnly: state.demo && state.session.role === "staff" && !state.session.canEdit,
  });
}
function bindWorksheetProgress() {
  const selected = root.querySelector('[data-worksheet-progress-filter="assignmentKey"]');
  if (selected && !state.worksheetProgress.assignmentKey) state.worksheetProgress.assignmentKey = selected.value;
  for (const input of root.querySelectorAll('[data-worksheet-progress-filter]')) input.addEventListener("change", () => {
    state.worksheetProgress[input.dataset.worksheetProgressFilter] = input.value;
    state.worksheetProgress.page = 0;
    if (input.dataset.worksheetProgressFilter === "assignmentKey") Object.assign(state.worksheetProgress, { grade: "", school: "", status: "pending" });
    updateWorksheetProgress(input.dataset.worksheetProgressFilter);
  });
}
function updateWorksheetProgress(focus = "") {
  const section = root.querySelector('[data-worksheet-progress]');
  if (!section) return;
  section.outerHTML = progressMarkup();
  bindWorksheetProgress();
  if (focus) root.querySelector(`[data-worksheet-progress-filter="${focus}"]`)?.focus({ preventScroll: true });
}
function selectWorksheetProgress(resourceId, assignmentId = "", roster = state.students) {
  const groups = worksheetAssignmentGroups(roster).filter((group) => group.resource.id === resourceId);
  const group = groups.find((group) => group.assignmentId === assignmentId && assignmentId) || groups[0];
  if (!group) return false;
  Object.assign(state.worksheetProgress, { assignmentKey: group.key, grade: "", school: "", status: "pending", page: 0 });
  return true;
}
function scrollWorksheetProgress() {
  const section = root.querySelector('[data-worksheet-progress]');
  section?.scrollIntoView({ block: "start" });
  section?.querySelector('h2')?.focus({ preventScroll: true });
}
function worksheetTopicTab(resource) {
  return !resource.components.length ? "supports" : resource.components.includes("annual") ? "overview" : resource.components.includes("wbl") ? "wbl" : "evidence";
}
function guide() {
  return (
    title(
      "ICAP, step by step.",
      "Browse the worksheet library, follow the ICAP workflow, or explore official Colorado resources.",
      `<button class="btn" data-page="compliance">Explore each requirement</button>`,
    ) +
    `<section class="panel panel-pad guide-introduction"><h2>What are you responsible for?</h2><p>Make sure every student has access to planning support, the plan stays current and the school can locate the records that explain the student’s progress. Coordinate counselors, teachers and records staff using your district’s assigned roles. Include the student and family in planning through your district’s process, and document required family information and access instructions.</p><p>ICAP includes both <strong>the planning conversations and experiences</strong> and <strong>the portfolio that documents them</strong>. A portfolio can span several approved school systems or paper files. This app helps you track where those records are and whether staff have checked them.</p><p>Start no later than ninth grade and revisit the plan throughout high school. Earlier exploration is encouraged. CDE guidance calls for at least an annual review in grades 9–12.</p><a class="text-link" href="https://ed.cde.state.co.us/postsecondary/icap/faq" target="_blank" rel="noopener">Read CDE’s introduction to ICAP</a></section>
    ${progressMarkup()}
    ${resourceLibrary()}
    <section class="guide-steps" aria-label="A practical ICAP workflow">
      <article class="panel panel-pad"><h2>Plan with the student</h2><p>Open a student’s Plan tab. Confirm their goal after high school, this year’s benchmark, their perspective and the next action. Ask the staff owner to arrange a conversation if these are missing.</p>${workflowDetail("plan")}<button class="btn" data-page="students">Open student plans</button></article>
      <article class="panel panel-pad"><h2>Record the annual review</h2><p>Use Record review to note the date, participants, goal changes, course decisions and next step. Update the course plan and supporting records when the student’s direction changes.</p>${workflowDetail("review")}<button class="btn" data-page="students">Find a student to review</button></article>
      <article class="panel panel-pad"><h2>Check the documentation</h2><p>Use Requirements to learn what each component asks for. In a student’s Documentation tab, identify the record’s location, the person who maintains it and its date before choosing a review decision.</p>${workflowDetail("documentation")}<button class="btn" data-page="compliance">Understand the requirements</button></article>
      <article class="panel panel-pad"><h2>Follow up and share the next step</h2><p>Use Review queue to find records still needing attention. Coordinate help with the staff owner, record support and prepare a student-facing summary after checking its audience and contents.</p>${workflowDetail("followup")}<button class="btn" data-page="queue">Open the review queue</button></article>
    </section>
    ${qualityGuidance()}
    ${supplementaryResources()}
    <section class="panel panel-pad guide-boundaries"><h2>Which parts are required, and which are local choices?</h2><ul><li><strong>State rules and laws</strong> establish the ICAP components and duties. Requirement cards link to their sources and explain conditional items.</li><li><strong>CDE guidance</strong> helps schools implement meaningful planning, annual review and tiered support. It is labeled separately from a state rule.</li><li><strong>District choices</strong> include accepted evidence formats, staff responsibilities, local deadlines and graduation options. Suggested records here do not create new state assignments.</li></ul><p>For a question about a local procedure or a charter-school provision, ask the district ICAP lead or authorizer. Do not use Not applicable simply because a document is missing.</p></section>
    ${statusHelp()}
    <section class="panel panel-pad guide-readiness"><h2>ICAP documentation and graduation readiness are separate checks.</h2><p>A complete documentation review does not, by itself, show that a student meets all graduation requirements. Use the school’s adopted options to review the separate Reading, Writing and Communicating and Mathematics demonstrations in the student’s Plan tab.</p><a class="text-link" href="https://ed.cde.state.co.us/postsecondary/graduationguidelines" target="_blank" rel="noopener">Read Colorado Graduation Guidelines</a></section>
    <section class="panel panel-pad">${supportPrimer()}</section>
    <details class="panel panel-pad glossary"><summary>ICAP terms in everyday language</summary><dl>${glossary.map(([term, meaning]) => `<div><dt>${e(term)}</dt><dd>${e(meaning)}</dd></div>`).join("")}</dl></details>
    <section class="panel panel-pad"><h2>Keep records useful and accessible.</h2><p>Record where evidence is kept and who maintains it. Use approved school systems and secure delivery for exports. Keep aid passwords, Social Security numbers, tax documents and clinical details out of planning notes. A short planning summary does not replace a complete response to a formal records-access request.</p><button class="btn" data-page="privacy">Manage privacy and records requests</button></section>`
  );
}
function overview() {
  const list = filtered(),
    sum = list.reduce(
      (a, s) => {
        const c = coverage(s);
        a.done += c.done;
        a.total += c.total;
        return a;
      },
      { done: 0, total: 0 },
    ),
    pct = sum.total ? Math.round((sum.done / sum.total) * 100) : 0,
    needs = list.filter((s) => coverage(s).missing > 0).length,
    pending = workload(list).filter((x) => x.status === "pending").length,
    annual = list.filter(
      (s) => currentStatus(s.reviews.annual) !== "reviewed",
    ).length;
  return (
    title(
      "A clear view of what comes next.",
      "Track readiness. Close evidence gaps. Keep every student moving forward.",
      `<button class="btn" data-page="reports">${icon("download")}Export report</button><button class="btn primary" data-page="queue">Review documentation </button>`,
    ) +
    quickStart() +
    filterBar() +
    statusHelp() +
    `<div class="metrics"><article class="metric"><div class="metric-label">Students in view ${icon("users")}</div><strong>${list.length}</strong><div class="metric-foot">Grades 9–12 · ${state.demo && state.session.role !== "district_admin" ? e(state.schoolOptions[0]) : new Set(list.map((s) => s.school)).size + " schools"}</div></article><article class="metric selected"><div class="metric-label">Documentation reviewed ${icon("shield")}</div><strong>${pct}<span style="font-size:20px">%</span></strong><div class="metric-foot">${sum.done} of ${sum.total} applicable components</div><div class="metric-track"><span style="width:${pct}%"></span></div></article><article class="metric"><div class="metric-label">Students with missing records ${icon("queue")}</div><strong>${needs}</strong><div class="metric-foot">At least one missing component</div></article><article class="metric"><div class="metric-label">Records awaiting a check ${icon("clock")}</div><strong>${pending}</strong><div class="metric-foot">Supporting records ready for a staff check</div></article></div><div class="main-grid"><section class="panel"><div class="panel-header"><div><h2>Documentation reviewed by grade</h2><p>A shared picture of portfolio documentation.</p></div><button class="text-link icon-button" data-page="compliance">View map</button></div><div class="chart"><div class="legend"><span><i class="dot"></i>Reviewed</span><span><i class="dot pending"></i>Needs review</span><span><i class="dot missing"></i>Missing</span></div>${[
      9, 10, 11, 12,
    ]
      .map((g) => {
        const ss = list.filter((s) => s.grade === g);
        const c = ss.reduce(
          (a, s) => {
            const b = coverage(s);
            for (const k of ["done", "total", "pending", "missing"])
              a[k] += b[k];
            return a;
          },
          { done: 0, total: 0, pending: 0, missing: 0 },
        );
        return `<div class="chart-row"><span>Grade ${g}</span><div class="stacked-bar" aria-label="Grade ${g}: ${c.done} reviewed, ${c.pending} pending, ${c.missing} missing"><span style="width:${c.total ? (c.done / c.total) * 100 : 0}%"></span><span style="width:${c.total ? (c.pending / c.total) * 100 : 0}%"></span><span style="width:${c.total ? (c.missing / c.total) * 100 : 0}%"></span></div><strong>${c.total ? Math.round((c.done / c.total) * 100) : 0}%</strong></div>`;
      })
      .join(
        "",
      )}</div><div class="panel-foot">${icon("info")}Coverage excludes reasoned not-applicable decisions. It is not a readiness score.</div></section><section class="panel"><div class="panel-header"><div><h2>Where your team can help</h2><p>Turn the next action into progress.</p></div>${icon("leaf")}</div>${[
      [
        "Records waiting for a staff check",
        "Check that the record supports what ICAP asks for.",
        pending,
        "clock",
        "pending",
      ],
      [
        "Annual conversations to record",
        "Capture goals, changes and next steps.",
        annual,
        "queue",
        "missing",
      ],
      [
        "Support plans to revisit",
        "Review with the responsible staff member.",
        list.reduce(
          (n, s) => n + s.supports.filter((x) => x.status === "Active").length,
          0,
        ),
        "users",
        "supports",
      ],
    ]
      .map(
        ([h, p, n, i, f]) =>
          `<button class="queue-item wide icon-button" data-action="queue-filter" data-value="${f}"><span class="queue-icon ${f === "missing" ? "red" : ""}">${icon(i)}</span><span style="text-align:left"><strong>${h}</strong><small>${p}</small></span><span class="queue-number">${n}</span>${icon("chevron")}</button>`,
      )
      .join(
        "",
      )}<div class="support-strip">${icon("shield")}<div><strong>Support is a staff decision.</strong><small>Review needs in context. Tiers never change automatically.</small></div></div></section></div><section class="panel"><div class="panel-header"><div><h2>Students to check in with</h2><p>Missing documentation is an invitation to follow up.</p></div><button class="text-link icon-button" data-page="students">View all students </button></div>${studentTable(studentsByNextDue(list).slice(0, 5))}</section>${futureNotice()}`
  );
}
function futureNotice() {
  return `<div class="notice">${icon("book")}<div><strong>Looking ahead: 2027–28 financial-aid practice</strong><p>Graduation-year aid tools, net-price calculators and FAFSA/CASFA practice, with documented exceptions. Excluded from this year's coverage.</p></div><a href="https://leg.colorado.gov/bills/hb25-1192" target="_blank" rel="noopener">View state guidance</a></div>`;
}
function dueCell(due) {
  if (!due) return '<span class="muted">Not scheduled</span>';
  const overdue = due.date < TODAY;
  return `<span class="due-date${overdue ? " overdue" : ""}"><span class="due-date-value">${overdue ? '<span class="overdue-icon" role="img" aria-label="Past due" title="Past due">!</span>' : ""}<time datetime="${e(due.date)}">${e(due.date)}</time></span><small>${e(due.label)}${due.date === TODAY ? " · Due today" : ""}</small></span>`;
}
function studentTable(list) {
  return `<div class="table-wrap"><table class="student-roster"><colgroup><col class="roster-student"><col class="roster-grade"><col class="roster-owner"><col class="roster-support"><col class="roster-due"><col class="roster-open"></colgroup><thead><tr><th scope="col"><span class="student-table-heading">Student${privacyButton("student-list", true)}</span></th><th scope="col">Grade</th><th scope="col">Staff owner</th><th scope="col">Support</th><th scope="col" aria-sort="ascending">Next action due</th><th scope="col"><span class="sr-only">Open student</span></th></tr></thead><tbody>${
    list
      .map((s) => `<tr class="student-record-row" data-student="${s.id}"><td><div class="student-cell"><span class="avatar">${e(displayPrivacy.avatar(s.name))}</span><div><button class="student-name" data-student="${s.id}">${studentName(s)}</button><small>${e(s.school)}</small></div></div></td><td>${s.grade}</td><td>${staffName(s.owner)}</td><td>${tierPill(s.tier)}</td><td>${dueCell(nextDue(s))}</td><td><button class="icon-button row-arrow" data-student="${s.id}" aria-label="Open ${studentName(s)}">${icon("chevron")}</button></td></tr>`)
      .join("") ||
    '<tr><td colspan="6" class="empty">No students match this view.</td></tr>'
  }</tbody></table></div>`;
}

function students() {
  return (
    title(
      "Every student. One connected plan.",
      "Staff-managed goals, evidence and the next conversation.",
      `<button class="btn primary" data-action="add-student">${icon("plus")}Add student</button>`,
    ) +
    filterBar() +
    `<div class="page-tools"><input class="search" id="search" aria-label="Search students" placeholder="${displayPrivacy.visible ? "Search students or goals…" : "Reveal student information to search…"}" ${displayPrivacy.visible ? "" : "disabled"} value="${displayPrivacy.visible ? e(state.search) : ""}"><span class="muted tiny">${filtered().length} students</span></div><section class="panel">${studentTable(studentsByNextDue(filtered()).slice(state.rosterPage * 100, (state.rosterPage + 1) * 100))}<div class="panel-foot"><button class="btn small" data-action="roster-prev" ${state.rosterPage === 0 ? "disabled" : ""}>Previous</button><span>Page ${state.rosterPage + 1} · ${filtered().length} records</span><button class="btn small" data-action="roster-next" ${(state.rosterPage + 1) * 100 >= filtered().length ? "disabled" : ""}>Next</button></div></section>`
  );
}
function queue() {
  let work = workload(filtered());
  if (state.queueFilter === "pending")
    work = work.filter((w) => w.status === "pending");
  if (state.queueFilter === "missing")
    work = work.filter((w) => w.requirement.id === "annual");
  work = work.map((w) => ({ ...w, due: nextDue(w.student, w.requirement.id) }))
    .sort((a, b) => compareDueDates(a.due?.date, b.due?.date));
  const supports = filtered().flatMap((student) => student.supports.map((support) => ({
    student, support,
    due: ["Planned", "Active"].includes(support.status) && support.due
      ? { date: support.due, label: "Support check-in" } : null,
  }))).sort((a, b) => compareDueDates(a.due?.date, b.due?.date));
  return (
    title(
      "A next step for your team.",
      "Review evidence and record support, one meaningful action at a time.",
    ) +
    filterBar() +
    `<div class="subtabs">${[
      ["", "All evidence"],
      ["pending", "Needs review"],
      ["missing", "Annual reviews"],
      ["supports", "Support plans"],
    ]
      .map(
        ([v, t]) =>
          `<button class="${state.queueFilter === v ? "active" : ""}" data-action="queue-filter" data-value="${v}">${t}</button>`,
      )
      .join(
        "",
      )}</div><p class="muted tiny">${state.queueFilter === "supports" ? "Support plans in the current filtered view." : `Showing up to 150 of ${work.length} evidence actions. Narrow by school, grade or owner; every component is also available in the student portfolio.`}</p><section class="panel">${
      state.queueFilter === "supports"
        ? `<div class="table-wrap"><table class="review-table"><thead><tr><th scope="col">Support plan</th><th scope="col">Student</th><th scope="col">Staff owner</th><th scope="col">Status</th><th scope="col" aria-sort="ascending">Next action due</th><th scope="col">Action</th></tr></thead><tbody>${supports.map(({ student: s, support: p, due }) =>
            `<tr><td><strong>${privateText(p.title)}</strong><p>${privateText(p.progress)}</p></td><td><button class="student-name" data-student="${s.id}">${studentName(s)}</button></td><td>${staffName(p.owner)}</td><td><span class="status">${e(p.status)}</span></td><td>${dueCell(due)}</td><td><button class="btn small" data-student="${s.id}" data-tab="supports">Review support</button></td></tr>`
          ).join("") || '<tr><td colspan="6" class="empty">No support plans in this view.</td></tr>'}</tbody></table></div>`
        : `<div class="table-wrap"><table class="review-table"><thead><tr><th scope="col">Requirement</th><th scope="col">Student</th><th scope="col">Staff owner</th><th scope="col">Status</th><th scope="col" aria-sort="ascending">Next action due</th><th scope="col">Action</th></tr></thead><tbody>${work.slice(0, 150).map(({ student: s, requirement: r, status, due }) =>
            `<tr><td><strong>${e(requirementGuides[r.id].title)}</strong><p>${e(requirementGuides[r.id].next)}</p><span class="source-tag">${e(authorityLabel(r))}</span></td><td><button class="student-name" data-student="${s.id}">${studentName(s)}</button><small>Grade ${s.grade}</small></td><td>${staffName(s.owner)}</td><td>${badge(status)}</td><td>${dueCell(due)}</td><td><button class="btn small" data-action="review" data-id="${s.id}" data-req="${r.id}">Review</button></td></tr>`
          ).join("") || '<tr><td colspan="6" class="empty">No open evidence actions in this view.</td></tr>'}</tbody></table></div>`
    }</section>`
  );
}
function compliance() {
  const list = filtered();
  return (
    title(
      "ICAP requirements, explained.",
      "For each component: understand the purpose, check when it applies and find the supporting record.",
      `<button class="btn" data-page="guide">Start with the ICAP guide</button>`,
    ) +
    filterBar() +
    `<div class="notice guide-notice"><div><strong>These are documentation components, not identical assignments for every student.</strong><p>State requirements and CDE guidance are labeled below. Suggested record types are examples. Your district sets accepted formats, local deadlines and staff responsibilities. Conditional items need an applicability decision.</p></div></div>` +
    statusHelp() +
    `<section class="panel">${requirements
      .map((r) => {
        const eligible = list.filter((s) =>
          applicableRequirements(s).some((x) => x.id === r.id),
        );
        const counts = eligible.reduce(
          (a, s) => {
            a[currentStatus(s.reviews[r.id])]++;
            return a;
          },
          { reviewed: 0, pending: 0, missing: 0, not_applicable: 0 },
        );
        const total = eligible.length - counts.not_applicable;
        const percent = total
          ? Math.round((counts.reviewed / total) * 100)
          : null;
        const scope = r.starts
          ? "Starts in 2027–28 · graduation year"
          : r.conditional
            ? "Conditional · check when it applies"
            : r.kind === "Guidance"
              ? "CDE implementation guidance"
              : "Included in the ICAP review";
        return `<article class="requirement-card guide-requirement"><div class="detail"><p class="eyebrow">${e(scope)}</p><h2>${e(requirementGuides[r.id].title)}</h2>${documentationHelp(r)}<div class="guide-source"><span class="source-tag">${e(authorityLabel(r))}</span><a href="${requirementSource(r)}" target="_blank" rel="noopener">Read the official source</a></div><p class="guide-counts">${counts.reviewed} reviewed · ${counts.pending} need a staff check · ${counts.missing} missing · ${counts.not_applicable} excluded with a reason</p></div><div class="actions"><strong>${percent === null ? "—" : percent + "%"}</strong><small class="muted">${total ? `${counts.reviewed} of ${total} applicable records` : "No applicable records in this view"}</small></div></article>`;
      })
      .join("")}</section>${futureNotice()}`
  );
}
function reports() {
  return (
    title(
      "Progress your team can explain.",
      "Review a scoped report or prepare a document for the person it is about.",
    ) +
    filterBar() +
    `<div class="split"><section class="panel panel-pad"><p class="eyebrow">DISTRICT REPORT</p><h2>Evidence coverage</h2><p class="document-audience">School Staff Use Only — Do NOT Show to Students</p><p class="muted tiny">${filtered().length} students · ${state.school || "All schools"} · ${state.grade ? "Grade " + state.grade : "All grades"}</p><p class="tiny muted">Includes reviewed/applicable counts, exclusions, staff owner and support tier. These are documentation measures, not compliance certification.</p><button class="btn primary" data-action="csv">${icon("download")}Download progress CSV</button></section><section class="panel panel-pad"><p class="eyebrow">DOCUMENTS FOR REVIEW</p><h2>A clear plan to take away.</h2><p class="tiny muted">Prepare a student plan, annual review, worksheet or meeting packet. Each document states its intended audience. Transfer indexes and full records are labeled for staff use.</p><button class="btn" data-action="choose-export">Choose a student </button></section></div><section class="panel" style="margin-top:22px"><div class="panel-header"><div><h2>School coverage</h2><p>Numerators and denominators remain visible.</p></div></div><table><thead><tr><th>School</th><th>Students</th><th>Reviewed / applicable</th><th>Excluded</th></tr></thead><tbody>${[
      ...new Set(filtered().map((s) => s.school)),
    ]
      .map((n) => {
        const ss = filtered().filter((s) => s.school === n);
        const c = ss.reduce(
          (a, s) => {
            const b = coverage(s);
            a.done += b.done;
            a.total += b.total;
            a.excluded += b.excluded;
            return a;
          },
          { done: 0, total: 0, excluded: 0 },
        );
        return `<tr><td>${e(n)}</td><td>${ss.length}</td><td>${c.done} / ${c.total}</td><td>${c.excluded}</td></tr>`;
      })
      .join("")}</tbody></table></section>`
  );
}
async function loadPrivacyRequests() {
  if (state.demo) return state.requests;
  const requests = []; let cursor = "";
  do { const page = await api("/api/privacy/requests" + (cursor ? "?after=" + encodeURIComponent(cursor) : "")); requests.push(...page.requests); cursor = page.cursor; } while (cursor);
  return requests.sort((a,b) => Number(["Responded","Closed"].includes(a.status)) - Number(["Responded","Closed"].includes(b.status)) || a.due.localeCompare(b.due));
}
function privacyUI() {
  return { students: state.students, visible: displayPrivacy.visible, today: TODAY, studentName: requestStudentName, privateText };
}
function bindPrivacyQueue() {
  if (state.page !== "privacy") return;
  const update = () => {
    const results = root.querySelector("[data-case-results]");
    if (results) results.innerHTML = privacyQueueResults(state.requests,state.privacyFilters,privacyUI());
  };
  root.querySelector("[data-case-search]")?.addEventListener("input", (event) => {
    state.privacyFilters.search = displayPrivacy.visible ? event.target.value : "";
    state.privacyFilters.page = 0; update();
  });
  root.querySelector("[data-case-type]")?.addEventListener("change", (event) => {
    state.privacyFilters.type = event.target.value; state.privacyFilters.page = 0; update();
  });
}
async function readPrivacyDetail(id, before = "") {
  if (!state.demo) return api("/api/privacy/requests/" + encodeURIComponent(id) + (before ? "?before=" + encodeURIComponent(before) : ""));
  const request = state.requests.find((r) => r.id === id);
  if (!request) throw Error("Request no longer available.");
  const saved = state.demoPrivacyCases[id] || { events: [], amendments: [] };
  return { ...saved, request: { ...structuredClone(request), record_version: state.students.find((s) => s.id === request.student_id)?.version || 1 }, assignees: [{ id: "demo-admin", name: staff[0] }, { id: "demo-school-admin", name: "Casey Morgan" }], holds: state.students.find((s) => s.id === request.student_id)?.demoHold ? [{ reason: "Fictional retention hold", created_at: TODAY }] : [], cursor: null };
}
async function selectPrivacyRequest(id) {
  state.privacySelected = id; state.privacyDetail = null; state.privacyError = ""; render(); window.scrollTo(0,0);
  try {
    const detail = await readPrivacyDetail(id);
    if (state.privacySelected === id) { state.privacyDetail = detail; render(); const heading = root.querySelector("h1"); if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); } }
  } catch (error) {
    if (state.privacySelected === id) { state.privacyError = error.message; render(); }
  }
}
async function savePrivacyStep(step, data, version) {
  if (!displayPrivacy.visible) throw Error("Reveal student information before saving.");
  const id = state.privacyDetail.request.id;
  let detail;
  if (state.demo) {
    const current = state.requests.find((r) => r.id === id);
    if ((current.version || 1) !== version) throw Error("This request changed. Refresh before saving.");
    if (step === "prepare") data.recordVersion = state.students.find((s) => s.id === current.student_id)?.version || 1;
    if (step === "assign") data.ownerName = state.privacyDetail.assignees.find((a) => a.id === data.ownerId)?.name || "";
    const actor = { id: state.session.id, name: state.session.name }, timestamp = new Date().toISOString();
    const next = advancePrivacyRequest(current,step,data,actor,timestamp);
    state.requests[state.requests.findIndex((r) => r.id === id)] = next;
    const saved = state.demoPrivacyCases[id] ||= { events: [], amendments: [] };
    saved.events.unshift({ id: crypto.randomUUID(), kind: step, actor: actor.name, request_version: next.version, detail: JSON.stringify({ status: next.status, note: next.note, workflow: next.workflow }), created_at: timestamp });
    log("Privacy request workflow: " + step,next.student_id);
    detail = await readPrivacyDetail(id);
  } else {
    detail = await api("/api/privacy/requests/" + encodeURIComponent(id),{ version, action: step, data },"PUT");
    state.requests = state.requests.map((request) => request.id === id ? detail.request : request);
  }
  if (state.privacySelected === id) state.privacyDetail = detail;
  toast("Request updated.");
}
function privacy() {
  if (state.session.role === "staff") return title("Privacy & access", "Administrators manage access and correction requests.") + '<section class="panel panel-pad"><h2>Contact your administrator</h2><p>Forward record-rights requests through your district’s approved procedure.</p></section>';
  const header = title("Privacy & access", "Manage access and correction requests from identity review through secure response.", `<button class="btn primary" data-action="privacy-request">${icon("plus")}Record a request</button>`);
  const error = state.privacyError ? `<p class="notice" role="alert">${e(state.privacyError)}</p>` : "";
  const audit = state.demo && state.session.role === "school_admin"
    ? state.audit.filter(event => state.students.some(student => student.id === event.student_id) || event.actor === state.session.name)
    : state.audit;
  const content = state.privacySelected ? state.privacyDetail ? privacyDetailMarkup(state.privacyDetail,privacyUI()) : `<div class="case-back"><button class="btn" data-action="privacy-back">← All requests</button><button class="btn" data-action="refresh-privacy">Retry request</button></div>${error || '<p role="status">Loading request…</p>'}` : header + error + privacyQueueMarkup(state.requests,state.privacyFilters,privacyUI());
  return content + `<details class="panel case-tools"><summary>Record retrieval, retention & activity</summary><p class="muted">Record retrieval remains available independently of subscription status. Exports require verified rights, a lawful basis and approved secure delivery.</p><div class="actions"><button class="btn" data-action="choose-export">Prepare a document</button>${state.session.role === "district_admin" ? '<button class="btn" data-action="retention">Retention controls</button><button class="btn" data-action="service-lifecycle">Service end & retrieval</button><button class="btn" data-action="minimize-deletions">Minimize legacy deletion records</button>' : ""}</div><a href="/privacy.html" class="text-link">Read data-use and operational policies</a><h3 class="case-subheading">Security activity</h3><p class="muted tiny">Security activity is separate from a school-maintained FERPA disclosure record.</p>${audit.slice(0,30).map((a) => `<div class="audit-row"><time>${e(a.created_at.slice(0,16).replace("T"," "))}</time><div><strong>${privateText(a.action)}</strong><div class="muted tiny">${staffName(a.actor)}${a.student_id ? " · " + requestStudentName(a.student_id) : ""}</div></div></div>`).join("") || '<p class="muted">No activity recorded yet.</p>'}</details>`;
}
function account() { return accountPanel(state.account, state.session, state.demo, displayPrivacy.visible, state.accountSection); }
async function refreshAccount(force = false) {
  if (state.demo) {
    const config = await api("/api/demo/ai/config");
    state.account.ai.available = config.available;
    state.account.ai.demoQuota = config.quota;
    disposeAIQuestions(); disposeAISearch(); render();
    return;
  }
  const latest = await api("/api/account");
  const changed = latest.ai.version !== state.account.ai.version ||
    JSON.stringify(latest.ai.available) !== JSON.stringify(state.account.ai.available);
  const logoChanged = JSON.stringify(latest.logo) !== JSON.stringify(state.account.logo);
  const billingChanged = JSON.stringify(latest.billing) !== JSON.stringify(state.account.billing);
  const staffChanged = JSON.stringify(latest.staff) !== JSON.stringify(state.account.staff) || JSON.stringify(latest.settingsAudit) !== JSON.stringify(state.account.settingsAudit);
  const remindersChanged = JSON.stringify(latest.reminders) !== JSON.stringify(state.account.reminders);
  state.account = latest;
  if (changed) { disposeAIQuestions(); disposeAISearch(); }
  if (changed || logoChanged || (state.page === "account" && (force || billingChanged || remindersChanged || staffChanged))) render();
}
function bindReminders() {
  const form = root.querySelector("#account-reminders-form");
  if (!form || !state.account.canManage) return;
  const reminders = state.account.reminders || { ...defaultReminders(), schools: state.schoolOptions.map((name, i) => ({ id: String(i), name })) };
  const directory = form.querySelector("[data-reminder-recipients]");
  form.querySelector("[data-add-recipient]")?.addEventListener("click", () => {
    directory.insertAdjacentHTML("beforeend", reminderRecipientRow({}, reminders.schools || []));
    directory.lastElementChild.querySelector("input").focus();
  });
  directory?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-recipient]");
    if (button) {
      button.closest("[data-reminder-recipient]").remove();
      form.querySelector("[data-add-recipient]").focus();
    }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    if (!button || button.disabled) return;
    button.disabled = true;
    try {
      const body = validateReminders({
        everyWeeks: Number(form.elements["reminder-frequency"].value),
        weekday: Number(form.elements["reminder-weekday"].value), hour: Number(form.elements["reminder-hour"].value),
        timeZone: form.elements["reminder-timezone"].value.trim(),
        criticalDays: [...form.querySelectorAll('[name="reminder-critical"]:checked')].map((input) => Number(input.value)),
        recipients: directory ? [...directory.querySelectorAll("[data-reminder-recipient]")].map((row) => ({
          name: row.querySelector("[data-recipient-name]").value.trim(), email: row.querySelector("[data-recipient-email]").value.trim(),
          schoolId: row.querySelector("[data-recipient-school]").value,
        })) : reminders.recipients || [], version: reminders.version,
      });
      if (state.demo) {
        state.account.reminders = { ...reminders, ...body, version: body.version + 1 };
        log("Assigned staff reminder settings changed");
      } else state.account = await api("/api/account/reminders", body, "PUT");
      render();
      root.querySelector("#reminder-save-status").textContent = state.demo ? "Demo reminder settings saved for this session. No email is sent." : "District reminder settings saved.";
      root.querySelector('#account-reminders-form [type="submit"]').focus();
    } catch (error) { form.querySelector("#reminder-error").textContent = error.message; }
    finally { button.disabled = false; }
  });
}
function bindDistrictLogo() {
  const form = root.querySelector("#district-logo-form");
  if (!form || !state.account.canManage) return;
  const input = form.querySelector('[type="file"]');
  const error = form.querySelector("#district-logo-error");
  const save = async (remove = false) => {
    const buttons = [...form.querySelectorAll("button")];
    if (buttons.some((button) => button.disabled)) return;
    buttons.forEach((button) => { button.disabled = true; });
    error.textContent = "";
    try {
      const file = input.files[0];
      if (!remove) {
        if (!file) throw Error("Choose a district logo first.");
        if (file.size > DISTRICT_LOGO_MAX_BYTES) throw Error("Choose a logo up to 512 KB.");
        checkDistrictLogo(new Uint8Array(await file.arrayBuffer()), file.type);
        // Validate decoding before replacing the existing district image.
        const image = await createImageBitmap(file);
        image.close();
      }
      if (state.demo) {
        if (state.account.logo?.previewUrl) URL.revokeObjectURL(state.account.logo.previewUrl);
        state.account.logo = remove ? null : { previewUrl: URL.createObjectURL(file) };
        log(remove ? "District logo removed" : "District logo updated");
      } else if (remove) state.account = await api("/api/account/logo", undefined, "DELETE");
      else {
        const result = await fetch("/api/account/logo", { method: "PUT", headers: { "Content-Type": file.type }, body: file });
        const value = await result.json();
        if (!result.ok) throw Error(value.error || "Could not save the district logo.");
        state.account = value;
      }
      render();
      root.querySelector("#district-logo-status").textContent = remove ? "District logo removed. District name is displayed." : state.demo ? "Demo logo saved for this session." : "District logo saved.";
      root.querySelector('#district-logo-form [type="submit"]').focus();
    } catch (problem) { error.textContent = problem.message; }
    finally { buttons.forEach((button) => { button.disabled = false; }); }
  };
  form.addEventListener("submit", (event) => { event.preventDefault(); save(); });
  form.querySelector("[data-remove-district-logo]")?.addEventListener("click", () => save(true));
}
function bindAccount() {
  disposeAccountNavigation();
  disposeAccountNavigation = mountAccountNavigation(root, { changed: (section) => { state.accountSection = section; } });
  mountStaffPanel(root, {
    save: async (path, body, method) => {
      if (!state.demo) return api(path, body, method);
      if (path === '/api/demo/invitations') {
        const sent = await api(path, body, method);
        state.account.staff.invitations.unshift(sent.invitation);
        state.account.ai.demoQuota = sent.quota;
        return { account: state.account, audit: state.audit, message: sent.message };
      }
      if (method === "DELETE") {
        const entry = state.account.staff.invitations.find((i) => path.endsWith(i.id));
        entry.state = "revoked";
        log("Staff invitation revoked: " + entry.ownerName);
      } else if (method === "PUT") {
        const member = state.account.staff.members.find((m) => path.endsWith(m.id));
        const previousRole = member.role;
        Object.assign(member, body, { version: body.version + 1 });
        log(`Staff access changed: ${member.ownerName}; role ${previousRole} → ${member.role}`);
      } else { throw Error('Use the Try It invitation email form.'); }
      state.account.settingsAudit = state.audit.filter((a) => /^(Staff |AI mode|Assigned staff reminder|District logo)/.test(a.action));
      return { account: state.account, audit: state.audit };
    },
    changed: (result) => { state.account = result.account; state.audit = result.audit; render(); root.querySelector('[data-staff-status]').textContent = state.demo ? (result.message || "Demo permissions updated in this browser only.") : "Staff access updated. Changes recorded in the audit log."; },
  });
  bindDistrictLogo();
  bindReminders();
  const form = root.querySelector("#account-ai-form");
  if (!form) return;
  const consentRow = form.querySelector("#ai-consent-row");
  form.addEventListener("change", () => {
    form.querySelector("#account-save-status").textContent = "";
    form.querySelector("#account-error").textContent = "";
    const button = form.querySelector('[type="submit"]');
    if (button && !button.disabled) button.textContent = "Save AI mode";
    const full = form.querySelector('[name="ai-mode"]:checked')?.value === "full";
    consentRow.hidden = !full;
    if (!full) form.querySelector('[name="external-consent"]').checked = false;
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    if (!button || button.disabled) return;
    button.disabled = true;
    button.textContent = "Saving…";
    form.setAttribute("aria-busy", "true");
    form.querySelector("#account-save-status").textContent = "";
    form.querySelector("#account-error").textContent = "";
    const body = { mode: form.querySelector('[name="ai-mode"]:checked').value,
      version: state.account.ai.version,
      externalConsent: form.querySelector('[name="external-consent"]').checked };
    try {
      if (body.mode === "full" && !body.externalConsent) throw Error("Acknowledge external metadata processing to enable Full AI power.");
      if (state.demo) {
        state.account.ai = { ...state.account.ai, mode: body.mode, externalConsent: body.externalConsent, version: body.version + 1 };
        log("AI mode changed: " + body.mode);
      } else state.account = await api("/api/account", body, "PUT");
      disposeAIQuestions();
      render();
      root.querySelector("#account-save-status").textContent = `AI mode saved: ${AI_MODES[state.account.ai.mode].label}. ${aiSetupMessage(state.account.ai)} ${state.demo ? "Demo only; resets on refresh." : "Applies across your district."}`;
      const savedButton = root.querySelector('#account-ai-form [type="submit"]');
      savedButton.textContent = "Saved";
      savedButton.focus();
    } catch (error) {
      form.querySelector("#account-error").textContent = error.message;
    } finally {
      button.disabled = false;
      button.textContent = "Save AI mode";
      form.removeAttribute("aria-busy");
    }
  });
}
const demoEvidenceBlobs = new Map();
const evidenceLoads = new Map();
let evidenceBusy = false;
let worksheetAssignmentBusy = false;
async function loadEvidence(id, force = false) {
  if (!force && state.evidence[id]) return;
  if (evidenceLoads.has(id)) return evidenceLoads.get(id);
  const pending = (async () => {
    delete state.evidenceErrors[id];
    if (state.demo) { state.evidence[id] ||= []; return; }
    const documents = [];
    let cursor = "";
    do {
      const result = await api(`/api/students/${encodeURIComponent(id)}/evidence${cursor ? "?after=" + encodeURIComponent(cursor) : ""}`);
      documents.push(...result.documents); cursor = result.cursor;
    } while (cursor);
    state.evidence[id] = documents;
  })();
  evidenceLoads.set(id, pending);
  try { await pending; }
  finally { evidenceLoads.delete(id); }
}
function evidenceDocumentsMarkup(s, requirementId = undefined) {
  if (!displayPrivacy.visible) return '<p class="muted tiny">Reveal personal information to view evidence documents.</p>';
  if (state.evidenceErrors[s.id]) return `<p class="form-error">${e(state.evidenceErrors[s.id])}</p><button type="button" class="btn small" data-action="evidence-reload" data-id="${e(s.id)}">Retry loading documents</button>`;
  if (!state.evidence[s.id]) return '<p class="muted tiny">Loading evidence documents…</p>';
  const documents = state.evidence[s.id].filter((d) => requirementId === undefined || d.requirement_id === requirementId && d.academic_year === s.year);
  const groups = organizeDocuments(documents, { grouped: requirementId === undefined });
  const documentRow = (d) => `<article class="evidence-document"><div><strong>${e(d.filename)}</strong><small>${e(categoryName(documentCategory(d)))} · ${e(evidenceSize(d.byte_size))} · ${e(d.academic_year)} · ${e(d.requirement_id ? requirementGuides[d.requirement_id]?.title || d.requirement_id : "Student portfolio")}</small><small>Added ${e(new Date(d.created_at).toLocaleString())} · ${e(d.uploader_name)}</small>${d.note ? `<p>${e(d.note)}</p>` : ""}</div><div class="actions"><button type="button" class="btn small" data-action="evidence-preview" data-id="${e(s.id)}" data-value="${e(d.id)}">Preview</button><button type="button" class="btn small" data-action="evidence-download" data-id="${e(s.id)}" data-value="${e(d.id)}">Download</button></div></article>`;
  return `<div class="evidence-document-list">${groups.map((group) => `<section class="document-category-group">${group.category ? `<h3>${e(group.category === "uncategorized" ? "Uncategorized" : group.category + " · " + categoryName(group.category))} <span class="muted">(${group.documents.length})</span></h3>${group.category === "uncategorized" ? '<p class="muted tiny">These documents are attached to the portfolio without a documentation category.</p>' : ""}` : ""}${group.documents.map(documentRow).join("")}</section>`).join("") || `<p class="muted tiny">No uploaded evidence yet.</p>`}</div>`;

}
async function uploadEvidenceFiles(files, studentId, requirementId = "", note = "", onUploaded = () => {}, canView = () => displayPrivacy.visible, approvedYear = "", activityId = "") {
  if (evidenceBusy) throw Error("An evidence upload is already in progress.");
  if (!state.paid) throw Error("An active account is required to add evidence.");
  if (!canView()) throw Error("Reveal personal information before uploading evidence.");
  if (!files.length || files.length > EVIDENCE_MAX_FILES) throw Error("Choose between 1 and 10 evidence files.");
  files.forEach(checkEvidenceFile);
  const initial = state.students.find((s) => s.id === studentId);
  if (!initial) throw Error("Choose a student in your workspace.");
  if (approvedYear && initial.year !== approvedYear) throw Error("The portfolio year changed. Review the attachment again.");
  evidenceBusy = true;
  let completed = 0;
  try {
    await loadEvidence(studentId);
    for (const file of [...files]) {
      if (!canView()) throw Error("Uploading paused because personal information was hidden.");
      const s = state.students.find((s) => s.id === studentId);
      if (!s || approvedYear && s.year !== approvedYear) throw Error("The portfolio year changed. Review the remaining attachments again.");
      let result;
      if (state.demo) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (!evidenceSignature(bytes, evidenceFileType(file.name))) throw Error("The file contents do not match its PDF or image extension.");
        const id = crypto.randomUUID();
        result = { document: { id, student_id: studentId, requirement_id: requirementId || null, academic_year: s.year, filename: file.name, content_type: evidenceFileType(file.name), byte_size: file.size, note, uploader_name: state.session.name, created_at: new Date().toISOString() }, student: structuredClone(s) };
        demoEvidenceBlobs.set(id, new Blob([file], { type: result.document.content_type }));
        if (requirementId) {
          const review = result.student.reviews[requirementId];
          review.revision++; review.status = "pending"; review.reviewedRevision = 0; review.reviewer = "";
          review.reference ||= "Uploaded evidence in this portfolio"; review.custodian ||= state.session.name; review.date ||= TODAY;
          result.student.version++;
        }
        if (activityId) {
          const activity = (result.student.learningActivities || []).find((item) => item.id === activityId);
          if (!activity) throw Error("Choose an existing worksheet record.");
          activity.documentIds.push(id); invalidateLearningReviews(activity);
          if (!requirementId) result.student.version++;
        }
        log("Evidence uploaded" + (requirementId ? ": " + requirementId : ""), studentId);
      } else {
        const form = new FormData();
        form.append("activity_id", activityId);
        form.append("file", file); form.append("requirement_id", requirementId); form.append("academic_year", s.year); form.append("note", note);
        const response = await fetch(`/api/students/${encodeURIComponent(studentId)}/evidence`, { method: "POST", body: form });
        result = await response.json();
        if (!response.ok) { if (response.status === 401) location.href = "/login"; throw Error(result.error || "Evidence upload failed."); }
        state.audit = result.audit;
      }
      state.students[state.students.findIndex((s) => s.id === studentId)] = result.student;
      state.evidence[studentId].push(result.document);
      state.workspaceFiles = state.workspaceFiles.filter((queued) => queued !== file);
      onUploaded(file); completed++;
    }
    toast(`${completed} evidence document${completed === 1 ? "" : "s"} added. ${requirementId ? "Requirement needs staff review." : "Saved to the student portfolio."}`);
  } catch (error) {
    throw Error(`${completed ? `${completed} file(s) saved. Remaining files are ready to retry. ` : ""}${error.message}`);
  } finally { evidenceBusy = false; }
}
function openEvidenceUpload(studentId = "", requirementId = "", initialFiles = [], assignment = null, activityId = "") {
  let files = [...initialFiles];
  openModal("Add evidence documents", "Save evidence to a student portfolio and optionally a requirement. Uploading does not mark a milestone as reached.",
    options("Student", "student_id", [["", "Choose a student…"], ...state.students.map((s) => [s.id, `${s.name} · ${s.id} · ${s.school}`])], studentId) +
    options("Requirement", "requirement_id", [["", "Student portfolio · no requirement"], ...requirements.map((r) => [r.id, requirementGuides[r.id].title])], requirementId) +
    `${assignment?.needsChoice ? '<p class="entry-hint">Choose the exact student and requirement for your instruction.</p>' : ""}<label class="evidence-drop-zone" for="evidence-files"><strong>Drop evidence here or choose files</strong><span>PDF, JPEG, PNG, HEIC and other common images · 10 MB per file · up to 10 files</span><input id="evidence-files" type="file" accept="${EVIDENCE_ACCEPT}" multiple></label><div id="evidence-selected-files" aria-live="polite"></div>` +
    `<label for="evidence-note">Evidence description (optional)</label><textarea id="evidence-note" name="note" maxlength="2000" rows="2"></textarea><p class="tiny muted">Files stay in your district’s workspace. A staff member must review the evidence before marking a requirement Reviewed.</p>`,
    async (data) => {
      try { await uploadEvidenceFiles(files, data.student_id, data.requirement_id, data.note, (file) => { files = files.filter((item) => item !== file); showFiles(); }, () => displayPrivacy.visible, "", activityId); }
      catch (error) { render(); if (state.selected) drawStudent(); throw error; }
    }, "Upload evidence");
  if (activityId) {
    modal.querySelector('[name="student_id"]').disabled = true;
    modal.querySelector('[name="requirement_id"]').disabled = true;
    const form = modal.querySelector("form");
    form.insertAdjacentHTML("beforeend", `<input type="hidden" name="student_id" value="${e(studentId)}"><input type="hidden" name="requirement_id" value="">`);
    form.querySelector("h2").textContent = "Scan or upload completed pages";
  }
  const list = modal.querySelector("#evidence-selected-files");
  const picker = modal.querySelector("#evidence-files");
  const zone = modal.querySelector(".evidence-drop-zone");
  const showFiles = () => { list.innerHTML = files.map((file, index) => `<div class="evidence-selected-file"><span>${e(file.name)} · ${e(evidenceSize(file.size))}</span><button type="button" class="icon-button" data-evidence-remove="${index}" aria-label="Remove ${e(file.name)}">×</button></div>`).join("") || '<p class="muted tiny">Choose at least one file.</p>'; };
  const addFiles = (incoming) => {
    try { if (files.length + incoming.length > EVIDENCE_MAX_FILES) throw Error("Choose up to 10 files at a time."); incoming.forEach(checkEvidenceFile); files.push(...incoming); showFiles(); modal.querySelector("#form-error").textContent = ""; }
    catch (error) { modal.querySelector("#form-error").textContent = error.message; }
  };
  picker.onchange = () => { addFiles([...picker.files]); picker.value = ""; };
  zone.ondragover = (event) => { event.preventDefault(); zone.classList.add("drag-over"); };
  zone.ondragleave = () => zone.classList.remove("drag-over");
  zone.ondrop = (event) => { event.preventDefault(); zone.classList.remove("drag-over"); addFiles([...event.dataTransfer.files]); };
  list.onclick = (event) => { const button = event.target.closest("[data-evidence-remove]"); if (button) { files.splice(Number(button.dataset.evidenceRemove), 1); showFiles(); } };
  showFiles();
  // A direct scan stays pinned to the open portfolio and year. It never
  // joins the file picker's queue or follows a change in its destination.
  const student = state.students.find(item => item.id === studentId);
  const activity = student?.learningActivities?.find(item => item.id === activityId);
  const template = activity && activityResource(activity);
  if (!student || (activityId && !template) || !student.year || assignment || initialFiles.length) return;
  const year = student.year;
  const form = modal.querySelector("form");
  const host = document.createElement("div");
  const destination = document.createElement("p");
  destination.className = "notice";
  destination.textContent = [student.name, student.school, year, template ? template.title + " · v" + template.version : "Portfolio evidence"].join(" · ");
  zone.before(destination, host);
  const select = form.querySelector('[name="student_id"]');
  const destinationOK = () => {
    const current = state.students.find(item => item.id === studentId);
    return displayPrivacy.visible && state.paid && modal.open && modal.contains(form) &&
      select.value === studentId && current?.year === year &&
      (state.session.role !== "staff" || (state.session.canEdit && current.owner === state.session.ownerName)) &&
      (!activityId || current.learningActivities.some(item => item.id === activityId &&
        item.resourceId === template.id && item.resourceVersion === template.version));
  };
  const dispose = mountWorksheetCamera(host, {
    demo: state.demo, allowed: destinationOK,
    onCapture: async file => {
      if (!destinationOK() || files.length) throw Error("Check the selected portfolio and pending files.");
      const requirement = activityId ? "" : form.querySelector('[name="requirement_id"]').value;
      const note = form.querySelector("#evidence-note").value;
      await uploadEvidenceFiles([file], studentId, requirement, note, () => {}, destinationOK, year, activityId);
      if (modal.contains(form) || suspendedModalForm === form) modal.close();
      render();
      if (state.selected) drawStudent();
    },
  });
  const removeCamera = () => { dispose(); destination.remove(); host.remove(); };
  select.addEventListener("change", removeCamera, { once: true });
  picker.addEventListener("change", () => { if (files.length) removeCamera(); });
  zone.addEventListener("drop", () => { if (files.length) removeCamera(); });
}
async function evidenceBlob(studentId, document, downloadFile = false) {
  if (!displayPrivacy.visible) throw Error("Reveal personal information to open evidence.");
  if (state.demo) return demoEvidenceBlobs.get(document.id);
  const response = await fetch(`/api/students/${encodeURIComponent(studentId)}/evidence/${encodeURIComponent(document.id)}/content${downloadFile ? "?download=1" : ""}`);
  if (!response.ok) { const result = await response.json(); if (response.status === 401) location.href = "/login"; throw Error(result.error || "Unable to retrieve evidence."); }
  return response.blob();
}
async function downloadEvidence(studentId, document) {
  const blob = await evidenceBlob(studentId, document, true);
  if (!displayPrivacy.visible) return;
  download(blob, document.filename, document.content_type);
}
function studentTopicWorksheets(s, topic) {
  return topicWorksheets(s, topic, state.evidence[s.id] || [], displayPrivacy.visible);
}
function supportAreas(s) {
  return categoryOrder.filter((domain) => domains[domain]).map((domain) => {
    const supports = s.supports.filter((support) => support.domain === domain);
    const worksheets = studentTopicWorksheets(s, { id: "support-" + domain, domain, independent: true, label: domains[domain] + " supports" });
    if (!supports.length && !worksheets) return "";
    return `<section class="support-topic" data-support-topic="${e(domain)}"><h3>${e(domains[domain])}</h3>${supports.map((p) => `<div class="panel panel-pad" style="margin-bottom:14px"><div class="domain-tier-heading"><p class="eyebrow">${e(domains[p.domain])}</p>${tierPill(p.tier)}</div><h3>${privateText(p.title)}</h3><p class="muted tiny">${staffName(p.owner)} · ${e(p.due)} · ${e(p.status)}</p><p class="muted tiny">${privateText(p.progress)}</p><button class="btn small" data-action="support-progress" data-id="${s.id}" data-value="${p.id}">Record progress</button></div>`).join("")}${worksheets}</section>`;
  }).join("");
}
function documentationRequirements(s) {
  const items = applicableRequirements(s);
  const row = (r) => `<section class="requirement-topic" data-documentation-topic="${e(r.id)}"><div class="requirement-card">${categoryBadge(r.domain)}<div class="detail"><p class="requirement-category">${e(domains[r.domain])}</p><h3>${e(requirementGuides[r.id].title)}</h3><p>${e(requirementGuides[r.id].meaning)}</p><p><strong>Record on file:</strong> ${privateText(s.reviews[r.id].reference || "No supporting record location has been recorded yet.")}</p>${evidenceExplanationNeeded(s.reviews[r.id]) ? '<p class="source-note">Existing review retained. Add an evidence explanation at the next review.</p>' : ""}<span class="source-tag">${e(authorityLabel(r))}</span></div><div class="actions">${badge(currentStatus(s.reviews[r.id]))}<button class="btn small" data-action="evidence-upload" data-id="${s.id}" data-req="${r.id}">Add evidence${displayPrivacy.visible ? ` (${(state.evidence[s.id] || []).filter((d) => d.requirement_id === r.id && d.academic_year === s.year).length})` : ""}</button><button class="btn" data-action="review" data-id="${s.id}" data-req="${r.id}">Review</button></div></div>${studentTopicWorksheets(s, { component: r.id, label: r.title })}</section>`;
  const groups = categoryOrder.map((category) => ({ category, items: items.filter((r) => r.domain === category) })).filter((group) => group.items.length);
  const savedTopics = displayPrivacy.visible ? requirements.filter((requirement) => !items.includes(requirement) && (s.learningActivities || []).some((activity) => activityResource(activity)?.components.includes(requirement.id))) : [];
  return `<h2>Documentation checklist</h2>${groups.map((group) => `${group.category ? `<h3 class="documentation-category-heading">${e(group.category)} · ${e(domains[group.category])}</h3>` : ""}<section class="panel">${group.items.map(row).join("")}</section>`).join("") || '<p class="muted tiny">No documentation checklist items in this category.</p>'}${savedTopics.map((requirement) => `<section class="panel panel-pad" data-additional-planning-topic="${e(requirement.id)}"><h3>${e(requirementGuides[requirement.id].title)}</h3><p class="source-note">Saved planning work. This topic is outside this portfolio’s current documentation checklist.</p>${studentTopicWorksheets(s, { component: requirement.id, label: requirement.title })}</section>`).join("")}`;
}
function openStudent(id, tab = "overview") {
  state.selected = id;
  state.tab = tab;
  drawStudent();
}
function drawStudent() {
  tierHelp.hide();
  categoryHelp.hide();
  const s = state.students.find((s) => s.id === state.selected);
  if (!s) return;
  const c = coverage(s);
  if (displayPrivacy.visible && !state.evidence[s.id] && !state.evidenceErrors[s.id] && !evidenceLoads.has(s.id)) {
    loadEvidence(s.id).catch((error) => { state.evidenceErrors[s.id] = error.message; }).finally(() => { if (state.selected === s.id) drawStudent(); });
  }
  drawerRoot.innerHTML = `<div class="drawer-overlay" data-action="close-drawer"></div><section class="drawer" role="dialog" aria-modal="true" aria-label="${studentName(s)} portfolio"><header class="drawer-head"><div class="actions"><span class="eyebrow" style="margin:0">STUDENT PORTFOLIO · ${privateText(s.id)}</span><div class="actions" style="margin:0">${privacyButton("portfolio")}<button class="btn small" data-action="evidence-upload" data-id="${s.id}">Add evidence</button><button class="btn small" data-action="export" data-id="${s.id}">${icon("download")}Prepare document</button><button class="icon-button" data-action="close-drawer" aria-label="Close portfolio">${icon("close")}</button></div></div><div class="drawer-title"><span class="avatar">${e(displayPrivacy.avatar(s.name))}</span><div><h1>${studentName(s)}</h1><p>Grade ${s.grade} · ${e(s.school)} · ${staffName(s.owner)} · ${e(s.year)}</p></div></div><div class="subtabs" style="margin-bottom:0">${["overview", "evidence", "supports", "wbl", "history"].map((t) => `<button data-action="student-tab" data-value="${t}" class="${state.tab === t ? "active" : ""}">${{ overview: "Plan", evidence: "Documentation", supports: "Supports", wbl: "Work-based learning", history: "History" }[t]}</button>`).join("")}</div></header><div class="drawer-body">${
    state.tab === "overview"
      ? `<div class="summary-grid" style="margin-top:22px"><div class="summary-card"><small>Evidence reviewed</small><strong>${c.done} / ${c.total} · ${c.pct}%</strong></div><div class="summary-card"><small>Support planning</small>${tierPill(s.tier)}</div></div><div class="badge-heading"><h2>Student’s plan after high school</h2><button class="btn small" data-action="export" data-id="${s.id}" data-document="student:plan">Print plan</button><button class="btn small" data-action="edit-plan" data-id="${s.id}">Edit plan</button></div><div class="panel panel-pad"><section class="plan-topic" data-plan-topic="goal"><p class="eyebrow">GOAL</p><p>${privateText(s.goal || "No goal recorded yet.")}</p>${studentTopicWorksheets(s, { id: "plan-goal", contextKey: "goal", domain: "I", label: "goal" })}</section><section class="plan-topic" data-plan-topic="benchmark"><p class="eyebrow">YEARLY BENCHMARK</p><p>${privateText(s.benchmark || "No benchmark recorded yet.")}</p>${studentTopicWorksheets(s, { id: "plan-benchmark", contextKey: "benchmark", domain: "I", label: "yearly benchmark" })}</section><section class="plan-topic" data-plan-topic="studentVoice"><p class="eyebrow">STUDENT PERSPECTIVE · RECORDED BY STAFF</p><p>${privateText(s.studentVoice || "Not yet recorded.")}</p>${studentTopicWorksheets(s, { id: "plan-studentVoice", contextKey: "studentVoice", domain: "I", label: "student perspective · recorded by staff" })}</section><section class="plan-topic" data-plan-topic="nextStep"><p class="eyebrow">NEXT STEP</p><p>${privateText(s.nextStep || "Not yet recorded.")}</p>${studentTopicWorksheets(s, { id: "plan-nextStep", contextKey: "nextStep", domain: "I", label: "next step" })}</section></div><div class="badge-heading"><h2>Graduation demonstrations</h2><button class="btn small" data-action="readiness" data-id="${s.id}">Review options</button></div><div class="summary-grid">${[
          ["rwc", "Reading, Writing & Communicating"],
          ["math", "Mathematics"],
        ]
          .map(([key, label]) => {
            const x = s.readiness?.[key] || blankReadiness()[key];
            return `<div class="summary-card"><small>${label}</small><strong>${privateText(x.option || "Planning in progress")}</strong><p class="muted tiny">${e(x.status)}</p></div>`;
          })
          .join(
            "",
          )}</div><p class="source-note">Local graduation demonstrations are reviewed separately from ICAP evidence coverage.</p><div class="badge-heading"><h2>Annual review</h2><button class="btn small" data-action="export" data-id="${s.id}" data-document="student:annual">Print annual review</button><button class="btn small" data-action="annual-review" data-id="${s.id}">Record review</button></div><div class="panel panel-pad"><p>${e(s.annualDate || "Review not recorded this year.")}</p><p class="muted tiny">${privateText(s.annualChanges || "Record participants, goal changes, course decisions and agreed next steps.")}</p>${studentTopicWorksheets(s, { component: "annual", label: "annual review" })}</div>`
      : state.tab === "evidence"
        ? `<div class="badge-heading"><h2>Evidence documents</h2><button class="btn small" data-action="evidence-upload" data-id="${s.id}">Scan or upload evidence</button></div>${evidenceDocumentsMarkup(s)}<p class="source-note">Each row is a part of the student’s ICAP documentation. Open Review for what to check, suggested records and the next action. ${c.excluded} conditional components are excluded with a reason. Updated records need a fresh staff check.</p>${documentationRequirements(s)}`
        : state.tab === "supports"
          ? `${supportPrimer()}<div class="badge-heading"><h2>Support planning</h2><button class="btn small" data-action="tier" data-id="${s.id}">Review tier</button></div><div class="panel panel-pad">${tierPill(s.tier)}<p class="muted tiny" style="margin-top:8px">${privateText(s.tierReason)}</p>${s.tierStudentInput ? `<p class="eyebrow">STUDENT INPUT / PARTICIPATION</p><p class="muted tiny">${privateText(s.tierStudentInput)}</p>` : ""}<p class="muted tiny">${s.tierReviewedAt ? `Last reviewed: ${e(s.tierReviewedAt.slice(0, 10))} · ${staffName(s.tierReviewedBy)}` : "No staff tier review recorded yet."}</p><p class="muted tiny">Next review: ${e(s.tierReview || "Not scheduled")}</p></div><div class="badge-heading"><h2>Domain supports</h2><button class="btn small" data-action="support" data-id="${s.id}">${icon("plus")}Add support</button></div>${supportAreas(s)}`
          : state.tab === "history"
            ? `<div class="badge-heading"><h2>Portfolio history</h2><button class="btn small" data-action="rollover" data-id="${s.id}">Start next academic year</button></div><p class="source-note">Current portfolio: ${e(s.year)} · Version ${s.version}. Up to 200 recent snapshots; full record export includes retained history.</p><section class="panel">${(state.history[s.id] || []).map((v) => `<div class="audit-row"><time>${e(v.year)} · v${v.version}</time><span>${e(v.created_at)}</span><button class="btn small" data-action="history-export" data-id="${s.id}" data-value="${v.version}">Prepare summary</button></div>`).join("") || '<p class="empty">No persisted snapshots in this demo. Live records retain every saved version.</p>'}</section>`
            : `<div class="badge-heading"><h2>Work-based learning course record</h2><button class="btn small" data-action="wbl" data-id="${s.id}">Edit record</button></div><p class="source-note">Work-based learning connects school to workplace experience, such as an internship. When a school counts a work-based learning course toward state school funding, it keeps evidence of the course and how it supports the student’s education or career goals after high school. Record the term, date, course or opportunity, and goal connection here; the student’s name is included automatically. The school also keeps course, schedule and applicable attendance records. Completing this record alone does not establish funding eligibility.</p><div class="panel panel-pad">${s.wbl ? `<p class="eyebrow">OPPORTUNITY</p><p>${privateText(s.wbl.opportunity)}</p><p class="eyebrow">TERM · UPDATED</p><p>${privateText(s.wbl.term)} · ${e(s.wbl.updated)}</p><p class="eyebrow">CONNECTION TO GOALS AFTER HIGH SCHOOL</p><p>${privateText(s.wbl.connection || "Needs documentation")}</p><span class="status ${s.wbl.connection ? "reviewed" : "missing"}">${s.wbl.connection ? "ICAP fields recorded" : "Goal connection missing"}</span>` : '<p class="muted">No work-based learning record.</p>'}</div>${studentTopicWorksheets(s, { id: "work-based-learning", components: ["experience", "wbl"], domain: "C", label: "work-based learning and experiences" })}`
  }</div></section>`;
  applyStaffControls(drawerRoot, s);
  document.body.style.overflow = "hidden";
  if (!modal.open) drawerRoot.querySelector('button[data-action="close-drawer"]')?.focus();
}
function applyStaffControls(container, selected) {
  if (state.session.role !== "staff") return;
  for (const button of container.querySelectorAll('[data-action]')) {
    const action = button.dataset.action;
    const student = selected || state.students.find((s) => s.id === button.dataset.id);
    const canEdit = state.session.canEdit && student?.owner === state.session.ownerName;
    if (["add-student", "privacy-request", "privacy-step", "request-export", "request-portfolio", "correct-record", "service-lifecycle", "minimize-deletions", "rollover"].includes(action) ||
        (["edit-plan", "review", "tier", "support", "annual-review", "wbl", "readiness", "evidence-upload", "start-worksheet", "edit-worksheet", "upload-worksheet", "review-learning"].includes(action) && !canEdit) ||
        (action === "support-progress" && !(state.session.canEdit && (canEdit || student?.supports.find((p) => p.id === button.dataset.value)?.owner === state.session.ownerName)))) {
      button.disabled = true; button.title = "This action is outside your staff permissions.";
    }
  }
}
function closeDrawer() {
  tierHelp.hide();
  categoryHelp.hide();
  const closed = state.selected;
  state.selected = null;
  drawerRoot.innerHTML = "";
  document.body.style.overflow = "";
  if (closed) (root.querySelector(`[data-progress-student="${closed}"] button`) || root.querySelector(`[data-student="${closed}"]`) || root.querySelector("#worksheet-progress-title"))?.focus({ preventScroll: true });
}
function openModal(title, desc, fields, onSubmit, label = "Save changes", entryOverrides = {}) {
  disposeAIQuestions();
  modal.innerHTML = `${modalPrivacyBar()}<form id="modal-form"><h2>${title}</h2><p>${desc}</p>${fields}<p class="form-error" id="form-error" role="alert"></p><div class="actions"><button type="button" class="btn" data-action="close-modal">Cancel</button><button class="btn primary" type="submit">${label}</button></div></form>`;
  modal.showModal();
  mountGuidedEntry(modal.querySelector("form"), entryOverrides);
  if (state.session.role === "staff" && !state.session.canReassign) modal.querySelectorAll('[name="owner"]').forEach((input) => { input.readOnly = true; input.title = "Changing assigned owners is disabled for this account."; });
  if (!entryOverrides.privacyCase && !entryOverrides.localOnly) disposeAIQuestions = mountAIQuestions(modal.querySelector("form"), {
    policy: state.account.ai, getPolicy: () => state.account.ai, demo: state.demo,
    request: (body, signal) => requestWorkspaceAI("questions", body, signal),
  });
  modal.querySelector("form").onsubmit = async (ev) => {
    ev.preventDefault();
    const submittedForm = ev.target;
    const btn = submittedForm.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      const closeAfterSave = await onSubmit(Object.fromEntries(new FormData(ev.target)));
      if (closeAfterSave === false) return;
      // A privacy-hidden form stays detached during an in-flight save. Do not
      // write its error into the gate or close a different, newer dialog.
      if (modal.contains(submittedForm) || suspendedModalForm === submittedForm) modal.close();
      render();
      if (state.selected) drawStudent();
    } catch (err) {
      submittedForm.querySelector("#form-error").textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  };
}
const field = (label, name, value = "", type = "text", required = true) => {
  // Only reuse names already available in this administrator's scoped workspace.
  // No student narrative or guessed district systems become suggestions.
  const choices = name === "school"
    ? state.schoolOptions
    : ["owner", "custodian"].includes(name)
      ? [state.session.name, ...state.students.map((student) => student.owner)]
      : [];
  const values = [...new Set(choices.filter(Boolean))].sort();
  const list = values.length ? ` list="choices-${e(name)}"` : "";
  const hint = name === "reference" || name.endsWith("_reference")
    ? "Use the school’s approved system or file location and a record title or identifier. Do not enter credentials or a public sharing link."
    : name === "custodian"
      ? "Name the staff member or office that actually maintains this record. You can enter a different custodian."
      : name === "owner"
        ? "Choose an existing staff owner or enter the responsible person."
        : name === "school"
          ? "Choose a school in your workspace."
          : "";
  return `<label for="field-${e(name)}">${e(label)}</label><input id="field-${e(name)}" name="${e(name)}" type="${e(type)}" value="${e(value)}" ${required ? "required" : ""} maxlength="${type === "text" ? 300 : 200}"${list}${hint ? ` aria-describedby="hint-${e(name)}"` : ""}>${values.length ? `<datalist id="choices-${e(name)}">${values.map((choice) => `<option value="${e(choice)}"></option>`).join("")}</datalist>` : ""}${hint ? `<p class="entry-hint" id="hint-${e(name)}">${e(hint)}</p>` : ""}`;
};
const area = guidedArea;
const options = (label, name, values, value) =>
  `<label>${label}<select name="${name}">${values
    .map((v) => {
      const [a, b] = Array.isArray(v) ? v : [v, v];
      return `<option value="${e(a)}" ${String(value) === String(a) ? "selected" : ""}>${e(b)}</option>`;
    })
    .join("")}</select></label>`;
function log(action, id) {
  state.audit.unshift({
    created_at: new Date().toISOString(),
    action,
    actor: state.session.name,
    student_id: id,
  });
  if (/^(Staff |AI mode|Assigned staff reminder|District logo)/.test(action)) state.account.settingsAudit = state.audit.filter((a) => /^(Staff |AI mode|Assigned staff reminder|District logo)/.test(a.action));
}
async function saveStudent(s, action) {
  if (!state.demo) {
    const b = await api(
      "/api/students/" + encodeURIComponent(s.id),
      { student: s, version: s.version, action },
      "PUT",
    );
    state.audit = b.audit;
    if (b.removedId) {
      state.students = state.students.filter((student) => student.id !== b.removedId);
      delete state.evidence[b.removedId]; delete state.history[b.removedId];
      closeDrawer();
      toast("Owner changed. This portfolio is no longer assigned to you.");
      return;
    }
    s = b.student;
  } else {
    const previous = state.students.find((student) => student.id === s.id);
    const changes = [];
    if (action === "Support tier reviewed") {
      s.tierReviewedAt = new Date().toISOString();
      s.tierReviewedBy = state.session.name;
      action = tierReviewAction(previous, s);
    }
    if (previous?.owner !== s.owner) changes.push(`Portfolio owner changed: ${previous.owner} → ${s.owner}`);
    for (const support of previous?.supports || []) {
      const next = s.supports.find((item) => item.id === support.id);
      if (next && next.owner !== support.owner) changes.push(`Support owner changed (${support.id}): ${support.owner} → ${next.owner}`);
    }
    s.version++;
    log([action, ...changes].join("; "), s.id);
  }
  const i = state.students.findIndex((x) => x.id === s.id);
  if (i >= 0) state.students[i] = s;
  else state.students.push(s);
  await refreshTasks().catch(error => { state.tasksError = error.message; });
  toast("Saved. Your workspace is up to date.");
}
let taskLoadSerial = 0;
function demoTaskData() {
  const { role, id, schoolId, ownerName, canEdit } = state.session;
  const district = role === "district_admin", educator = role === "staff";
  const directory = { schools: state.account.staff.schools, members: state.account.staff.members.filter(member =>
    member.active && (district || member.schoolId === schoolId) && (!educator || member.id === id)) };
  const groups = state.demoTasks.flatMap(task => {
    if (!district && task.schoolId && task.schoolId !== schoolId) return [];
    const occurrence=taskOccurrence(task,state.taskYear); if (!occurrence) return [];
    const targets=task.kind==='student' ? state.students.filter(student=>(!educator || student.owner === ownerName) && taskStudentMatches(task,student,state.taskYear) && (!task.schoolId || directory.schools.find(school=>school.id===task.schoolId)?.name===student.school)).map(student=>{
      const progress=taskStudentProgress(task,student), activity=student.learningActivities?.find(activity=>activity.resourceId===task.resourceId && activity.resourceVersion===task.resourceVersion && activity.status==='Recorded') || student.learningActivities?.find(activity=>activity.resourceId===task.resourceId && activity.resourceVersion===task.resourceVersion);
      return {id:student.id,name:student.name,school:student.school,grade:student.grade,owner:student.owner,progress,due:occurrence.due,status:taskDisplayStatus(progress,occurrence,occurrence.due,TODAY,task.state==='archived'),activityId:activity?.id || '',canAct:(!educator || canEdit) && TODAY>=occurrence.available && task.state==='active'};
    }) : directory.members.filter(member=>(!task.schoolId || member.schoolId===task.schoolId) && (task.assignee==='all' ? member.role==='staff' : member.id===task.assignee)).map(member=>{
      const completion=state.demoTaskCompletions[[task.id,state.taskYear,member.id].join(':')],progress=completion?.completed ? 'completed' : 'not_started';
      return {id:member.id,name:member.ownerName,school:directory.schools.find(school=>school.id===member.schoolId)?.name,progress,due:occurrence.due,status:taskDisplayStatus(progress,occurrence,occurrence.due,TODAY,task.state==='archived'),version:completion?.version || 0,canAct:(district || member.id === id || member.role === 'staff') && TODAY>=occurrence.available && task.state==='active'};
    });
    if (educator && (!targets.length || task.state === "archived")) return [];
    if (!district && task.kind === "educator" && task.assignee !== "all" && !targets.length) return [];
    const canManage = district || (!educator && task.authority === "school_admin" && task.schoolId === schoolId);
    return [{task:{...task,occurrence,canManage,scheduled:TODAY<occurrence.available,counts:{total:targets.length,applicable:targets.filter(t=>t.progress!=='not_applicable').length,completed:targets.filter(t=>t.progress==='completed').length,excluded:targets.filter(t=>t.progress==='not_applicable').length,overdue:targets.filter(t=>t.status==='overdue').length,inProgress:targets.filter(t=>t.progress==='in_progress').length}},targets}];
  });
  return {...directory,groups};
}
async function refreshTasks() {
  const serial=++taskLoadSerial,year=state.taskYear,selected=state.taskDetail?.task.id,page=state.taskDetail?.page || 0;
  const data=state.demo ? (()=>{const demo=demoTaskData();return {tasks:demo.groups.map(group=>group.task),schools:demo.schools,members:demo.members,canCreate:state.session.role !== "staff",district:state.session.role === "district_admin"};})() : await api('/api/tasks?year='+encodeURIComponent(year));
  if (serial!==taskLoadSerial || year!==state.taskYear) return;
  state.tasks=data;state.tasksError='';
  if (selected) await openTaskDetail(selected,page);
}
async function openTaskDetail(id,page=0) {
  if (state.demo) {
    const group=demoTaskData().groups.find(group=>group.task.id===id);
    if (!group) throw Error('This task is unavailable in the selected year.');
    state.taskDetail={task:group.task,targets:group.targets.slice(page*50,(page+1)*50),page,pages:Math.max(1,Math.ceil(group.targets.length/50))};
  } else state.taskDetail=await api('/api/tasks/'+encodeURIComponent(id)+'?year='+encodeURIComponent(state.taskYear)+'&page='+page);
}
function openTaskForm(id=null,preset={},role=state.session.role) {
  if (!state.tasks.canCreate) throw Error('Only school and district administrators schedule tasks.');
  const old=id ? state.tasks.tasks.find(task=>task.id===id) : null;
  if (id && !old?.canManage) throw Error('Your district administrator manages this schedule.');
  const draft={kind:'student',grade:9,year:state.taskYear,schoolId:state.tasks.district ? '__choose__' : state.tasks.schools[0]?.id,available:TODAY,due:'',title:'',track:true,repeat:false,state:'active',assignee:'all',...preset,...old};
  const taskDirectory = state.demo && role === "school_admin" ? { ...state.tasks, district: false, schools: state.tasks.schools.filter(school => school.id === draft.schoolId) } : state.tasks;
  if (!taskDirectory.district) draft.schoolId=taskDirectory.schools[0]?.id;
  openModal(old ? 'Edit schedule' : 'Add task',old ? 'Adjust the title, dates or tracking. The original group and completion rule stay attached.' : 'Choose a group, an activity and a deadline. ICAP includes the group automatically.',taskFormMarkup(taskDirectory,draft,{today:TODAY,editing:Boolean(old)}),async raw=>{
    if (!displayPrivacy.visible) throw Error('Reveal details before saving this schedule.');
    const activity=(raw.activity || '').split(':');
    const value=validateTask({...draft,...raw,resourceId:old?.resourceId || (activity[0]==='worksheet' ? activity[1] : ''),resourceVersion:old?.resourceVersion || (activity[0]==='worksheet' ? activity[2] : ''),requirementId:old?.requirementId || (activity[0]==='requirement' ? activity[1] : ''),track:raw.track==='on',repeat:raw.repeat==='on'});
    if (state.demo) {
      if (!old && value.resourceId.startsWith("custom-")) {
        const revision = demoWorksheetRevision(value.schoolId, value.resourceId, value.resourceVersion);
        if (!revision || revision.hidden || revision.scope === "personal" ||
            (role !== "district_admin" && value.schoolId !== draft.schoolId) ||
            (revision.scope !== "district" && !value.schoolId)) throw Error("Choose a shared worksheet for this school.");
      }
      if (value.kind==='educator' && value.assignee!=='all' && !state.tasks.members.some(member=>member.id===value.assignee && (!value.schoolId || member.schoolId===value.schoolId))) throw Error('Choose a recipient in the selected schools.');
      const saved={...value,id:old?.id || crypto.randomUUID(),version:(old?.version || 0)+1,authority:old?.authority || role,createdAt:old?.createdAt || new Date().toISOString().replace('T',' ').slice(0,19)};
      if (old) state.demoTasks[state.demoTasks.findIndex(task=>task.id===old.id)]=saved; else state.demoTasks.unshift(saved);
      log('Task schedule '+(old ? 'updated' : 'created')+': '+saved.id);
    } else await api('/api/tasks'+(id ? '/'+encodeURIComponent(id) : ''),{...value,version:old?.version || 0},id ? 'PUT' : 'POST');
    state.page='tasks';state.taskDetail=null;state.taskView=value.state==='archived' ? 'archived' : 'active';state.taskYear=value.year;
    await refreshTasks();toast('Schedule saved.');
  },old ? 'Save schedule' : 'Save & schedule',{localOnly:true});
  const form=modal.querySelector('form');
  const update=()=>{ const kind=form.elements.kind.value; form.querySelector('[data-task-student]').hidden=kind!=='student';form.querySelector('[data-task-educator]').hidden=kind!=='educator'; };
  form.elements.kind.addEventListener('change',update);
  form.elements.activity.addEventListener('change',()=>{
    if (form.elements.title.value && form.elements.title.value!==draft.title) return;
    const selected=form.elements.activity.selectedOptions[0]; if(selected?.value) form.elements.title.value=selected.textContent.replace(/ · (worksheet|documentation review)$/,'');
  });
}
function clone(id) {
  return structuredClone(state.students.find((s) => s.id === id));
}
function worksheetRoster(record, schoolId, role) {
  const districtWide = record.scope === "district" && role === "district_admin";
  const school = (state.tasks.schools.length ? state.tasks.schools : state.account.staff?.schools || []).find(item => item.id === schoolId);
  const roster = state.students.filter(student => districtWide || (school && student.school === school.name));
  return role === "staff" ? roster.filter(student => student.owner === state.session.ownerName) : roster;
}

function studioAction(action, record, schoolId, simulatedRole, permissions) {
  if (!displayPrivacy.visible) {
    showPrivacyGate(() => studioAction(action, record, schoolId, simulatedRole, permissions));
    return;
  }
  const role = state.session.role;
  const resource = customWorksheetResource(record);
  const roster = worksheetRoster(record, schoolId, role);
  if (action === "progress") {
    if (!selectWorksheetProgress(resource.id, "", roster)) return toast("Save or assign this worksheet to see its progress.");
    updateWorksheetProgress();
    scrollWorksheetProgress();
    return;
  }
  if (record.hidden || !permissions.edit) throw Error("This worksheet is available for review only.");
  if (action === "use") return chooseWorksheetStudent(resource, roster, permissions);
  if (!permissions.assign) throw Error("Worksheet assignments are disabled for your account.");
  if (action === "assign") return assignWorksheet(resource, roster);
  if (action === "schedule" && ["district_admin", "school_admin"].includes(role) && record.scope !== "personal") {
    return openTaskForm(null, { schoolId, resourceId: resource.id, resourceVersion: resource.version,
      template: resource.custom, title: resource.title }, role);
  }
  throw Error("This action is unavailable for your role.");
}

function chooseWorksheetStudent(resource, roster = state.students, permissions = null) {
  if (!resource) throw Error("Choose an available worksheet.");
  const students = roster.filter(student => state.session.role !== "staff" || (state.session.canEdit && student.owner === state.session.ownerName));
  if (!students.length) throw Error("There are no editable student portfolios in your assigned workspace.");
  openModal("Choose a student", e(resource.title),
    options("Student portfolio", "worksheetStudent", [["", "Choose a student…"], ...students.map((student) => [student.id, `${student.name} · Grade ${student.grade} · ${student.school} · ${student.year}`])], ""),
    async (data) => {
      if (!displayPrivacy.visible) throw Error("Reveal student information before choosing a portfolio.");
      const student = students.find((item) => item.id === data.worksheetStudent);
      if (!student) throw Error("Choose an editable student portfolio.");
      state.page = "students";
      render();
      openStudent(student.id, worksheetTopicTab(resource));
      await editWorksheet(student.id, resource.id, "", resource.version, resource, permissions);
      return false;
    }, "Open worksheet", { localOnly: true });
}

async function scheduledWorksheet(task, target) {
  const schoolId = target.schoolId || state.tasks.schools.find(school => school.name === target.school)?.id;
  if (!schoolId) throw Error("Refresh the school roster before opening this worksheet.");
  const record = state.demo ? demoWorksheetRevision(schoolId, task.resourceId, task.resourceVersion)
    : (await api("/api/school-worksheets?schoolId=" + encodeURIComponent(schoolId))).versions.find(
      item => "custom-" + item.id === task.resourceId && String(item.version) === task.resourceVersion);
  if (!record || record.scope === "personal") throw Error("This scheduled worksheet is unavailable in your school.");
  return customWorksheetResource(record);
}

function assignWorksheet(resource, roster = state.students) {
  if (!resource) throw Error("Choose an available worksheet.");
  if (state.demo && state.session.role === "staff") roster = roster.filter(s => s.owner === state.session.ownerName);
  if (state.session.role === "staff" && !state.session.canEdit) throw Error("Your account cannot assign worksheets.");
  let phase = "select", targets = [], stopped = false, assignment = null;
  const assignments = new Map();
  if (!roster.length) throw Error("There are no editable students in this group.");
  const schools = [...new Set(roster.map((student) => student.school))].sort();
  const years = [...new Set(roster.map((student) => student.year))].sort().reverse();
  openModal("Assign worksheet to students", `${e(resource.title)} · Each selected student gets an independent planned worksheet record beside its topic.`,
    `<fieldset data-assignment-selection><legend>Choose a group, then uncheck any exceptions</legend><div class="worksheet-assignment-filters">${options("Grade", "assignmentGrade", [["", "Choose a grade…"], ["all", "All suitable grades"], ...resource.grades.map((grade) => [String(grade), "Grade " + grade])], "")}${options("School", "assignmentSchool", [["", "All schools in your access"], ...schools], "")}${options("Portfolio year", "assignmentYear", years, years.includes(YEAR) ? YEAR : years[0])}<div class="worksheet-assignment-date">${field("Worksheet date", "assignmentDate", TODAY, "date")}</div></div><div class="actions"><button type="button" class="btn small" data-assignment-select-all>Select all eligible students</button><button type="button" class="btn small" data-assignment-clear>Clear selection</button></div><p class="tiny" data-assignment-count role="status"></p><label>Find a student in this group<input type="search" data-assignment-search maxlength="120" placeholder="Student name or school"></label><p class="tiny muted">Checked students stay selected while you filter the list.</p><div class="worksheet-assignment-roster" data-assignment-roster></div></fieldset><section data-assignment-review hidden></section><p class="tiny" data-assignment-progress role="status" aria-live="polite"></p><p class="source-note">This assigns a planning activity. It does not mark documentation or learning elements reviewed. Successful assignments stay saved if another record needs a retry. Confirmed assignments continue when details hide automatically; use Stop remaining to pause.</p>`,
    async () => {
      if (phase === "done") { setTimeout(scrollWorksheetProgress, 0); return; }
      if (phase === "select") {
        const ids = [...form.querySelectorAll('[data-assignment-student]:checked')].map((input) => input.value);
        if (!ids.length) throw Error("Select at least one eligible student.");
        const candidates = getCandidates();
        targets = ids.map((id) => candidates.find((student) => student.id === id)).filter(Boolean);
        if (targets.length !== ids.length) throw Error("The selection changed. Choose the students again.");
        assignment = { id: crypto.randomUUID(), assignedAt: new Date().toISOString(), assignedBy: state.session.name };
        for (const student of targets) {
          const activityId = crypto.randomUUID();
          plannedWorksheetRecord(student, resource, { id: activityId, date: date(), assignment });
          assignments.set(student.id, { activityId, assignment, status: "pending", error: "" });
        }
        phase = "review";
        selection.disabled = true; selection.hidden = true;
        const excluded = candidates.filter((student) => !ids.includes(student.id));
        review.hidden = false;
        review.innerHTML = `<h3>Assign to ${targets.length} student${targets.length === 1 ? "" : "s"}?</h3><p>${e(resource.title)} · Version ${e(resource.version)} · ${e(date())}</p><p>${e(resource.audience === "staff" ? "Staff preparation worksheet" : "Worksheet for review with students")}</p><details open><summary>Selected students (${targets.length})</summary><ul>${targets.map((student) => `<li>${e(student.name)} · Grade ${e(student.grade)} · ${e(student.school)} · ${e(student.year)}</li>`).join("")}</ul></details>${excluded.length ? `<details><summary>Exceptions and ineligible students (${excluded.length})</summary><ul>${excluded.map((student) => `<li>${e(student.name)}</li>`).join("")}</ul></details>` : ""}<button type="button" class="btn small" data-assignment-back>Change selection</button>`;
        review.querySelector('[data-assignment-back]').onclick = () => {
          phase = "select"; selection.disabled = false; selection.hidden = false; review.hidden = true;
          assignments.clear(); form.querySelector('[type="submit"]').textContent = "Review assignment";
        };
        form.querySelector('[type="submit"]').textContent = `Assign to ${targets.length} students`;
        return false;
      }
      if (!displayPrivacy.visible) throw Error("Reveal student information before assigning worksheets.");
      worksheetAssignmentBusy = true;
      stopped = false;
      review.insertAdjacentHTML("beforeend", '<button type="button" class="btn small" data-assignment-stop>Stop remaining</button>');
      review.querySelector('[data-assignment-stop]').onclick = (event) => { stopped = true; event.currentTarget.disabled = true; event.currentTarget.textContent = "Stopping after the current portfolio…"; };
      review.querySelector('[data-assignment-back]')?.remove();
      form.querySelector('[data-action="close-modal"]').textContent = "Close";
      try {
        if (phase === "retry" && !state.demo) state.students = await loadRoster("/api/students");
        await assignPlannedWorksheets(targets, resource, date(), assignments, {
          getStudent: (id) => state.students.find((student) => student.id === id),
          shouldContinue: () => !stopped,
          save: async (updated) => {
            let saved;
            if (state.demo) {
              reconcileLearningActivities(state.students.find((student) => student.id === updated.id).learningActivities || [], updated.learningActivities, { action: "Learning activity saved", actor: state.session.name, timestamp: new Date().toISOString() });
              updated.version++; log("Learning activity saved", updated.id); saved = updated;
            }
            else {
              const result = await api("/api/students/" + encodeURIComponent(updated.id), { student: updated, version: updated.version, action: "Learning activity saved" }, "PUT");
              if (!result.student) throw Error("Refresh the workspace to check this portfolio’s access.");
              saved = result.student; state.audit = result.audit;
            }
            state.students[state.students.findIndex((item) => item.id === updated.id)] = saved;
          },
          onProgress: () => {
            const complete = [...assignments.values()].filter((entry) => entry.status === "assigned" || entry.status === "existing").length;
            progress.textContent = `${complete} of ${targets.length} portfolios assigned or already planned.`;
          },
        });
      } finally { worksheetAssignmentBusy = false; }
      const failures = targets.filter((student) => !["assigned", "existing"].includes(assignments.get(student.id).status));
      const assigned = [...assignments.values()].filter((entry) => entry.status === "assigned").length;
      const existing = [...assignments.values()].filter((entry) => entry.status === "existing").length;
      phase = failures.length ? "retry" : "done";
      selectWorksheetProgress(resource.id, assignment.id);
      progress.textContent = `${assigned} assigned${existing ? ` · ${existing} already planned` : ""}${failures.length ? ` · ${failures.length} need a retry` : "."}`;
      review.innerHTML = `<h3>${failures.length ? "Some portfolios need a retry" : "Worksheets assigned"}</h3><p>Open each student’s relevant topic to complete, edit, upload or print their worksheet.</p>${failures.length ? `<ul>${failures.map((student) => `<li>${e(student.name)}: ${e(assignments.get(student.id).error)}</li>`).join("")}</ul>` : ""}`;
      form.querySelector('[type="submit"]').textContent = failures.length ? `Retry ${failures.length} remaining` : "View assignment progress";
      return false;
    }, "Review assignment", { localOnly: true });
  const form = modal.querySelector('form');
  const selection = form.querySelector('[data-assignment-selection]'), review = form.querySelector('[data-assignment-review]'), progress = form.querySelector('[data-assignment-progress]');
  const date = () => form.querySelector('[name="assignmentDate"]').value;
  const getCandidates = () => worksheetAssignmentCandidates(roster, resource, { grade: form.querySelector('[name="assignmentGrade"]').value, school: form.querySelector('[name="assignmentSchool"]').value, year: form.querySelector('[name="assignmentYear"]').value }, state.session);
  const count = () => {
    const eligible = form.querySelectorAll('[data-assignment-student]:not([disabled])').length;
    const selected = form.querySelectorAll('[data-assignment-student]:checked').length;
    form.querySelector('[data-assignment-count]').textContent = `${selected} selected · ${eligible - selected} exceptions · ${eligible} eligible`;
  };
  const search = () => {
    const query = form.querySelector('[data-assignment-search]').value.trim().toLowerCase();
    for (const row of form.querySelectorAll('[data-assignment-entry]')) row.hidden = Boolean(query && !row.textContent.toLowerCase().includes(query));
  };
  const choose = (preserve = false) => {
    const previous = preserve ? new Map([...form.querySelectorAll('[data-assignment-student]:not([disabled])')].map((input) => [input.value, input.checked])) : new Map();
    form.querySelector('[data-assignment-roster]').innerHTML = getCandidates().map((student) => {
      let error = "";
      try { plannedWorksheetRecord(student, resource, { id: "assignment-preview", date: date() }); } catch (problem) { error = problem.message; }
      return `<label class="checkbox-label" data-assignment-entry><input type="checkbox" data-assignment-student value="${e(student.id)}" ${error ? "disabled" : previous.get(student.id) === false ? "" : "checked"}><span>${e(student.name)} · Grade ${e(student.grade)} · ${e(student.school)}${error ? `<small>${e(error)}</small>` : ""}</span></label>`;
    }).join("") || '<p class="muted">Choose a grade and portfolio year with editable students in your access.</p>';
    count(); search();
  };
  form.querySelector('[data-assignment-search]').addEventListener("input", search);
  for (const input of selection.querySelectorAll("select")) input.addEventListener("change", () => choose());
  selection.querySelector('input[type="date"]').addEventListener("change", () => choose(true));
  selection.addEventListener('change', (event) => { if (event.target.matches('[data-assignment-student]')) count(); });
  form.querySelector('[data-assignment-select-all]').onclick = () => { form.querySelectorAll('[data-assignment-student]:not([disabled])').forEach((input) => input.checked = true); count(); };
  form.querySelector('[data-assignment-clear]').onclick = () => { form.querySelectorAll('[data-assignment-student]').forEach((input) => input.checked = false); count(); };
  choose();
}
async function educatorWorksheetPermissions() {
  if (state.demo) return demoWorksheetPermissions(state.session);
  return (await api("/api/school-worksheets")).permissions;
}
async function editWorksheet(studentId, resourceId, activityId, resourceVersion = "", selectedResource = null, permissions = null) {
  if (!displayPrivacy.visible) throw Error("Reveal student information to edit a worksheet.");
  if (state.session.role === "staff" && !permissions) permissions = await educatorWorksheetPermissions();
  await loadEvidence(studentId);
  if (!displayPrivacy.visible) throw Error("Reveal student information to edit a worksheet.");
  const s = clone(studentId);
  s.learningActivities ||= [];
  const activity = activityId ? s.learningActivities.find((item) => item.id === activityId) : null;
  const resource = activity ? activityResource(activity) : selectedResource || findResource(resourceId, resourceVersion);
  if (!resource || (activityId && !activity)) throw Error("Choose an available worksheet in this portfolio.");
  const record = activity || newLearningActivity(resource, { id: crypto.randomUUID(), date: TODAY, owner: s.owner });
  if (!activity) s.learningActivities.push(record);
  const documents = (state.evidence[studentId] || []).filter((document) => document.academic_year === s.year);
  openModal(e(resource.title), resource.custom ? "Custom worksheet · Save responses or attach handwritten pages to this portfolio. The questions stay with the record." : "Open ICAP worksheet · Write short responses, or save a record for completed handwritten pages. Official sources are linked below.",
    worksheetEditor(record, resource, documents, state.account.ai, s.nextStep), async (data) => {
      if (!displayPrivacy.visible) throw Error("Reveal student information before saving.");
      const current = state.students.find((item) => item.id === studentId);
      if (!current || current.version !== s.version) throw Error("The portfolio changed. Reopen the worksheet to check the current plan.");
      // Always retry from the snapshot that staff actually saw. A failed save
      // must not keep an earlier confirmation or a stale worksheet response.
      const updated = structuredClone(s);
      readWorksheetForm(data, updated.learningActivities.find((item) => item.id === record.id), resource);
      updated.learningActivities = validateLearningActivities(updated.learningActivities);
      reconcileLearningActivities(current.learningActivities || [], updated.learningActivities, { action: "Learning activity saved", actor: state.session.name, timestamp: new Date().toISOString() });
      applyWorksheetStep(updated, data);
      await saveStudent(updated, "Learning activity saved");
    }, "Save worksheet", { localOnly: Boolean(resource.custom) });
  if (permissions && !permissions.assign && record.status !== "Planned") {
    [...modal.querySelectorAll('[name="worksheetStatus"] option')].find(option => option.textContent === "Planned")?.remove();
  }
  mountWorksheetStarters(modal.querySelector("form"), record, resource);
}
function reviewLearning(studentId, activityId) {
  const s = clone(studentId), activity = (s.learningActivities || []).find((item) => item.id === activityId);
  if (!activity) throw Error("Choose a saved worksheet.");
  const resource = activityResource(activity);
  openModal("Review learning evidence", e(resource.title),
    learningReviewFields(activity, resource), async (data) => {
      if (!displayPrivacy.visible) throw Error("Reveal student information before saving.");
      for (const element of resource.elements) Object.assign(activity.reviews[element], { status: data["learningDecision:" + element], reason: data["learningReason:" + element] });
      s.learningActivities = validateLearningActivities(s.learningActivities);
      reconcileLearningActivities(state.students.find((item) => item.id === studentId).learningActivities || [], s.learningActivities, { action: "Learning evidence reviewed", actor: state.session.name, timestamp: new Date().toISOString() });
      await saveStudent(s, "Learning evidence reviewed");
    }, "Save learning review");
}
function review(id, rid) {
  const s = clone(id),
    r = requirements.find((x) => x.id === rid),
    v = s.reviews[rid],
    reasonGuide = evidenceEntryGuide(r, requirementGuides[r.id]);
  openModal(
    requirementGuides[r.id].title,
    authorityLabel(r),
    documentationHelp(r, true) +
      evidenceDocumentsMarkup(s, rid) +
      options(
        "What is the status of this supporting record?",
        "status",
        [
          ["pending", "Needs review"],
          ["reviewed", "Reviewed — I checked the supporting record"],
          ["missing", "Missing — follow up for documentation"],
          ...(r.conditional
            ? [["not_applicable", "Not applicable — document why"]]
            : []),
        ],
        currentStatus(v),
      ) +
      field(
        "Where is the supporting record stored?",
        "reference",
        v.reference,
        "text",
        false,
      ) +
      field(
        "Who maintains this record?",
        "custodian",
        v.custodian || s.owner,
        "text",
        false,
      ) +
      field(
        "When was the record created or updated?",
        "date",
        v.date || TODAY,
        "date",
        false,
      ) +
      field(
        "Requirement completion due date (optional)",
        "due",
        v.due || "",
        "date",
        false,
      ) +
      area(
        "Evidence explanation · required for Reviewed or Not applicable",
        "reason",
        v.reason,
        false,
        reasonGuide,
      ) +
      `<p class="tiny muted">Record a system location, not a public sharing link. Do not enter passwords, SSNs, tax information or clinical details.</p>`,
    async (d) => {
      const explanationError = evidenceDecisionError(d, v, { reaffirm: true });
      if (explanationError) throw Error(explanationError);
      if (d.status === "reviewed" && (!d.reference || !d.date || !d.custodian))
        throw Error(
          "To mark this Reviewed, provide the supporting record’s location, date and the person who maintains it.",
        );
      if (d.status === "not_applicable" && d.reason.trim().length < 10)
        throw Error(
          "Explain why this component does not apply (at least 10 characters).",
        );
      if (v.reference !== d.reference || v.date !== d.date) v.revision++;
      Object.assign(v, d, {
        reviewer: d.status === "reviewed" ? state.session.name : "",
        reviewedRevision: d.status === "reviewed" ? v.revision : 0,
      });
      await saveStudent(s, "Evidence decision: " + r.id);
    },
    "Save changes",
    { reason: reasonGuide },
  );
}
function download(content, name, type = "text/html") {
  const u = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
}
function documentPreviewFrame() {
  // No scripts or external documents execute in a preview. Same-origin access
  // permits the explicit Print button; allow-modals permits the print dialog.
  return '<iframe class="document-preview-frame" title="Print document preview" sandbox="allow-same-origin allow-modals"></iframe>';
}
function prepareResource(resourceId) {
  const resource = printableResources.find((item) => item.id === resourceId);
  if (!resource) throw Error("Choose an available ICAP resource.");
  const output = exportResource(resourceId);
  openModal(resource.title, "Blank ICAP resource. No student record is included. Use your browser’s print dialog to print or save as PDF.",
    `<p class="document-audience">${e(output.audienceLabel)}</p>${documentPreviewFrame()}<button type="button" class="btn" data-download-resource>Download document</button>`,
    () => { modal.querySelector("iframe").contentWindow.print(); return false; }, "Print / Save PDF");
  modal.querySelector("iframe").srcdoc = output.html;
  modal.querySelector("[data-download-resource]").addEventListener("click", () => download(output.html, `icap-resource-${resourceId}.html`));
}
async function prepareExport(id, historical = null, initialDocument = "student:plan", selectedActivity = null) {
  if (!displayPrivacy.visible) {
    showPrivacyGate(() => prepareExport(id, historical, initialDocument, selectedActivity));
    return;
  }
  const s = historical || state.students.find((s) => s.id === id);
  let prepared = null;
  const selectedResource = selectedActivity ? activityResource(selectedActivity) : findResource("annual-reflection");
  if (!selectedResource) throw Error("This worksheet version is unavailable.");
  const documentResources = [selectedResource];
  const settings = (d) => {
    const [audience, documentType] = d.document.split(":");
    const { document, ...details } = d;
    return { ...details, resourceId: selectedActivity?.resourceId || d.resourceId, audience, documentType, resourceVersion: selectedActivity?.resourceVersion || "", activityId: ["resource", "packet"].includes(documentType) ? selectedActivity?.id || "" : "", mode: ["student", "staff"].includes(audience) ? d.mode : "completed", version: historical?.version };
  };
  openModal(
    "Prepare a document",
    "Choose who the document is for. The audience notice is included in the document and on printed pages. Student handouts exclude staff evidence notes, tier rationale and support notes.",
    options("Document and intended audience", "document", [
      ["student:plan", "Student plan — for review with students"],
      ["student:annual", "Annual review — for review with students"],
      ...(selectedActivity ? [[selectedResource.audience + ":resource", "Selected worksheet — " + (selectedResource.audience === "staff" ? "school staff only" : "for review with students")]] : []),
      ["student:packet", "Meeting packet — for review with students"],
      ["transfer:plan", "Transfer index — receiving school staff only"],
      ["record:plan", "Full record JSON — school staff review only"],
    ], initialDocument) +
    options("Version", "mode", [["completed", "Recorded information"], ["blank", "Blank worksheet with space for handwriting"]], selectedActivity && selectedResource.audience === "student" && !selectedActivity.shareResponses ? "blank" : "completed") +
    options("Selected worksheet", "resourceId", documentResources.map((item) => [item.id, item.title + (item.audience === "staff" ? " · Staff only" : "")]), selectedActivity?.resourceId || "annual-reflection") +
    '<p class="tiny muted" data-packet-note hidden>Includes the student plan, annual review and selected ICAP worksheet. Recorded information uses the current selected portfolio version; blank worksheets leave responses empty.</p>' +
    field("Recipient / verified rights-holder", "recipient", "", "text") +
    field("Purpose", "purpose", "Planning conversation") +
    options("Disclosure / access basis to verify", "basis", [
      ["parent_eligible", "Parent / eligible-student access"],
      ["school_official", "School official — legitimate educational interest"],
      ["transfer", "Transfer to receiving school"], ["consent", "Documented consent"],
    ], "parent_eligible") +
    '<label class="checkbox-label"><input type="checkbox" name="verified" required> I have verified the recipient and the legal basis, and will use approved secure delivery.</label><p class="document-audience" role="status" data-document-audience></p><p class="tiny muted" data-document-status role="status">Review the preview, then prepare the document for printing or download.</p><div id="export-preview">' + documentPreviewFrame() + '</div><button type="button" class="btn" data-download-document hidden>Download document</button>',
    async (formData) => {
      if (!displayPrivacy.visible) throw Error("Reveal student information before preparing a document.");
      const d = settings(formData);
      if (!d.verified) throw Error("Verify the recipient before preparing the document.");
      if (prepared) {
        if (prepared.format === "json") download(prepared.html, `icap-${s.id}-record.json`, "application/json");
        else form.querySelector("iframe").contentWindow.print();
        return false;
      }
      const revision = JSON.stringify(formData);
      let output;
      if (state.demo) {
        output = d.audience === "record" ? {
          html: JSON.stringify({ audienceLabel: documentAudiences.staff, notice: "Staff review required before disclosure. This handling label does not limit student or parent access rights. Review and redact third-party information as required; obtain referenced evidence separately.", student: s }, null, 2), format: "json",
        } : { ...exportStudent(s, d), format: "html" };
        log("Document prepared: " + d.audience + " / " + d.documentType, s.id);
      } else output = await api("/api/exports/" + s.id, d);
      // A changed or privacy-detached form must never trigger output using an
      // earlier selection. Preparing alone does not print or download anything.
      if (revision !== JSON.stringify(Object.fromEntries(new FormData(form)))) return false;
      prepared = output;
      form.querySelector("[data-download-document]").hidden = false;
      form.querySelector('[type="submit"]').textContent = output.format === "json" ? "Download staff review JSON" : "Print / Save PDF";
      form.querySelector("[data-document-status]").textContent = "Document prepared. Review the audience notice, then print or download.";
      if (output.format === "html") form.querySelector("iframe").srcdoc = output.html;
      return false;
    }, "Prepare reviewed document",
  );
  const form = modal.querySelector("form");
  const update = () => {
    prepared = null;
    const raw = Object.fromEntries(new FormData(form));
    raw.mode = form.querySelector('[name="mode"]').value;
    const d = settings(raw);
    form.querySelector('[name="mode"]').disabled = !["student", "staff"].includes(d.audience);
    form.querySelector('[name="resourceId"]').disabled = Boolean(selectedActivity) || !["student", "staff"].includes(d.audience) || !["resource", "packet"].includes(d.documentType);
    form.querySelector('[name="resourceId"]').closest("label").hidden = !["resource", "packet"].includes(d.documentType);
    // Read the selected resource even when its control is disabled.
    d.resourceId = selectedActivity?.resourceId || form.querySelector('[name="resourceId"]').value;
    form.querySelector('[data-packet-note]').hidden = d.documentType !== "packet";
    form.querySelector("[data-download-document]").hidden = true;
    form.querySelector('[type="submit"]').textContent = "Prepare reviewed document";
    const label = documentAudiences[d.audience === "record" ? "staff" : d.audience];
    form.querySelector("[data-document-audience]").textContent = label;
    form.querySelector("[data-document-status]").textContent = d.audience === "record"
      ? "This JSON packet contains staff notes and history. Review before any disclosure; the handling notice does not limit student or parent access rights. Evidence originals are obtained separately."
      : "Review the preview, then prepare the document for printing or download.";
    const frame = form.querySelector("iframe");
    frame.hidden = d.audience === "record";
    try { frame.srcdoc = d.audience === "record" ? "" : exportStudent(s, d).html; }
    catch (error) { frame.srcdoc = ""; form.querySelector("[data-document-status]").textContent = error.message; }
  };
  form.addEventListener("input", (event) => {
    if (event.target.name === "verified") return;
    form.querySelector('[name="verified"]').checked = false;
    update();
  });
  form.addEventListener("change", (event) => {
    if (event.target.name !== "verified") form.querySelector('[name="verified"]').checked = false;
    update();
  });
  form.querySelector("[data-download-document]").addEventListener("click", () => {
    if (!displayPrivacy.visible || !prepared) return;
    download(prepared.html, `icap-${s.id}-${form.querySelector('[name="document"]').value.replace(":", "-")}.${prepared.format}`, prepared.format === "json" ? "application/json" : "text/html");
  });
  update();
}
const privateActions = new Set([
  "review", "export", "history-export", "rollover", "choose-export", "add-student",
  "edit-plan", "readiness", "annual-review", "tier", "support", "support-progress",
  "evidence-upload", "evidence-preview", "evidence-download", "evidence-reload",
  "wbl", "retention", "privacy-request", "privacy-step", "request-export", "request-portfolio", "correct-record", "service-lifecycle", "minimize-deletions", "csv",
  "start-worksheet", "edit-worksheet", "upload-worksheet", "review-learning", "print-worksheet",
  "choose-worksheet-student", "assign-worksheet",
  "task-add", "task-edit", "task-complete", "task-work",
  "open-assigned-worksheet", "open-assigned-record",
]);
async function handle(action, el) {
  if (action === "toggle-privacy") {
    await togglePrivacy(el.dataset.privacyContext);
    return;
  }
  if (!displayPrivacy.visible && privateActions.has(action)) {
    showPrivacyGate(() => handle(action, el));
    return;
  }
  const id = el.dataset.id;
  switch (action) {
    case "task-add":
      openTaskForm(null,el.dataset.preset === 'career' ? { resourceId:'career-conversation',resourceVersion:findResource('career-conversation').version,title:'Career exploration' } : {}); break;
    case "task-edit":
      openTaskForm(id); break;
    case "task-open":
      await openTaskDetail(id,0); render(); break;
    case "task-back":
      state.taskDetail=null; render(); break;
    case "task-page":
      if (state.taskDetail) { await openTaskDetail(state.taskDetail.task.id,Math.max(0,Number(el.dataset.value))); render(); } break;
    case "task-view":
      state.taskView=el.dataset.value === 'archived' ? 'archived' : 'active'; state.taskDetail=null; render(); break;
    case "task-year":
      state.taskYear=taskAcademicYear(root.querySelector('[data-task-year]').value); state.taskDetail=null; await refreshTasks(); render(); break;
    case "task-refresh":
      el.disabled=true;
      try { if (!state.demo) state.students=await loadRoster('/api/students'); await refreshTasks(); render(); }
      catch(error) { state.tasksError=error.message; render(); }
      break;
    case "task-complete": {
      el.disabled=true;
      try {
        if (state.demo) state.demoTaskCompletions[[id,state.taskYear,el.dataset.target].join(':')]={completed:el.dataset.value==='true',version:Number(el.dataset.version)+1};
        else await api('/api/tasks/'+encodeURIComponent(id)+'/completion',{year:state.taskYear,membershipId:el.dataset.target,completed:el.dataset.value==='true',version:Number(el.dataset.version)},'PUT');
        await refreshTasks(); render(); toast('Task updated.');
      } finally { el.disabled=false; }
      break;
    }
    case "task-work": {
      const task=state.tasks.tasks.find(task=>task.id===id), target=state.taskDetail?.targets.find(target=>target.id===el.dataset.target);
      if (!task || !target?.canAct) throw Error('Refresh the task before opening this work.');
      if (task.resourceId) {
        const resource = !target.activityId && task.resourceId.startsWith("custom-") ? await scheduledWorksheet(task, target) : null;
        await editWorksheet(target.id,task.resourceId,target.activityId,task.resourceVersion,resource);
      }
      else { await loadEvidence(target.id); review(target.id,task.requirementId); }
      break;
    }
    case "privacy-back":
      state.privacySelected = null; state.privacyDetail = null; state.privacyError = ""; render(); break;
    case "privacy-view":
      if (["open","overdue","completed","all"].includes(el.dataset.value)) state.privacyFilters.view = el.dataset.value;
      state.privacyFilters.page = 0; render(); break;
    case "privacy-clear-filters":
      state.privacyFilters = { view: "all", type: "", search: "", page: 0 }; render(); break;
    case "privacy-page":
      state.privacyFilters.page = Math.max(0,Number(el.dataset.value) || 0); render(); break;
    case "request-detail":
      await selectPrivacyRequest(id); break;
    case "refresh-privacy":
      el.disabled = true;
      try {
        state.requests = await loadPrivacyRequests();
        if (state.privacySelected) await selectPrivacyRequest(state.privacySelected);
        else { state.privacyError = ""; render(); }
      } catch (error) { state.privacyError = error.message; render(); }
      break;
    case "privacy-earlier": {
      el.disabled = true;
      try {
        const prior = state.privacyDetail, earlier = await readPrivacyDetail(id,prior.cursor);
        if (state.privacySelected === id && state.privacyDetail === prior) { state.privacyDetail = { ...prior, events: [...prior.events,...earlier.events], cursor: earlier.cursor }; render(); }
      } finally { el.disabled = false; }
      break;
    }
    case "privacy-step":
      if (state.privacyDetail?.request.id === id) privacyStepDialog(state.privacyDetail,el.dataset.step,{ field, area, options, today: TODAY, open: openModal, save: savePrivacyStep });
      break;
    case "request-export":
      await prepareExport(id,null,"record:plan"); break;
    case "request-portfolio":
      openStudent(id); break;
    case "view-worksheet-progress":
      if (!selectWorksheetProgress(el.dataset.resource)) { toast("Assign this worksheet to a group, or save a worksheet record, to see its progress."); break; }
      if (modal.open) modal.close();
      closeDrawer();
      state.page = "guide"; render(); scrollWorksheetProgress();
      break;
    case "worksheet-progress-page":
      state.worksheetProgress.page = Math.max(0, Number(el.dataset.value) || 0);
      updateWorksheetProgress();
      break;
    case "refresh-worksheet-progress":
      el.disabled = true;
      try { if (!state.demo) state.students = await loadRoster("/api/students"); updateWorksheetProgress(); if (state.selected) drawStudent(); }
      finally { el.disabled = false; }
      break;
    case "open-assigned-worksheet":
    case "open-assigned-record": {
      const student = state.students.find((student) => student.id === id);
      const activity = student?.learningActivities?.find((activity) => activity.id === el.dataset.value);
      const resource = activity && activityResource(activity);
      if (!resource) throw Error("This worksheet is no longer in your loaded access. Refresh progress.");
      await loadEvidence(student.id);
      openStudent(student.id, worksheetTopicTab(resource));
      drawerRoot.querySelector(`[data-learning-activity="${activity.id}"]`)?.scrollIntoView({ block: "center" });
      if (action === "open-assigned-worksheet") {
        if (state.session.role === "staff" && (!state.session.canEdit || student.owner !== state.session.ownerName)) { toast("This portfolio is available for viewing. Your administrator manages editing access."); break; }
        await editWorksheet(student.id, resource.id, activity.id);
      }
      break;
    }
    case "assign-worksheet":
      if (state.session.role === "staff" && !(await educatorWorksheetPermissions()).assign) {
        throw Error("Worksheet assignments are disabled for your account.");
      }
      if (displayPrivacy.visible) assignWorksheet(findResource(el.dataset.resource));
      break;
    case "choose-worksheet-student":
      chooseWorksheetStudent(findResource(el.dataset.resource));
      break;
    case "start-worksheet":
    case "edit-worksheet":
      await editWorksheet(id, el.dataset.resource || "", el.dataset.value || "");
      break;
    case "upload-worksheet":
      openEvidenceUpload(id, "", [], null, el.dataset.value);
      break;
    case "review-learning":
      reviewLearning(id, el.dataset.value);
      break;
    case "print-worksheet": {
      const s = state.students.find((student) => student.id === id);
      const activity = s.learningActivities.find((item) => item.id === el.dataset.value);
      await prepareExport(id, null, activityResource(activity).audience + ":resource", activity);
      break;
    }
    case "print-resource":
      prepareResource(el.dataset.resource);
      break;
    case "dismiss-quick-start":
      state.quickStartDismissed = true;
      if (el.dataset.remember === "true") {
        try {
          window.localStorage.setItem(quickStartPreferenceKey, "true");
        } catch {
          toast("Notice hidden for this visit. Your browser couldn't save this preference.");
        }
      }
      el.closest(".icap-start")?.remove();
      root.querySelector("[data-filter]")?.focus({ preventScroll: true });
      break;
    case "roster-next":
      state.rosterPage++;
      render();
      break;
    case "roster-prev":
      state.rosterPage = Math.max(0, state.rosterPage - 1);
      render();
      break;
    case "menu":
      setNavigationOpen(!document.querySelector("#sidebar").classList.contains("open"));
      break;
    case "close-menu":
      setNavigationOpen(false);
      break;
    case "logout":
      if (state.demo) location.href = "/";
      else {
        const result = await api("/auth/logout", {});
        state.students = []; state.requests = []; state.audit = []; state.evidence = {}; state.history = {};
        drawerRoot.replaceChildren(); modal.close(); root.replaceChildren();
        location.href = result.logoutUrl || "/login";
      }
      break;
    case "close-drawer":
      closeDrawer();
      break;
    case "close-modal":
      if (worksheetAssignmentBusy) { toast("Please wait for the current worksheet assignment to finish."); break; }
      if (evidenceBusy) { toast("Please wait for the current evidence upload to finish."); break; }
      modal.close();
      break;
    case "clear-filters":
      state.school = state.grade = state.owner = state.academicYear = "";
      render();
      break;
    case "queue-filter":
      state.queueFilter = el.dataset.value;
      state.page = "queue";
      render();
      break;
    case "student-tab":
      state.tab = el.dataset.value;
      if (state.tab === "history" && !state.demo)
        state.history[state.selected] = (
          await api("/api/history/" + state.selected)
        ).versions;
      drawStudent();
      break;
    case "evidence-upload":
      openEvidenceUpload(id, el.dataset.req || "");
      break;
    case "evidence-reload":
      await loadEvidence(id, true); drawStudent();
      break;
    case "evidence-preview":
    case "evidence-download": {
      const document = state.evidence[id]?.find((d) => d.id === el.dataset.value);
      if (!document) throw Error("Evidence document not found. Reload this portfolio.");
      if (action === "evidence-download") await downloadEvidence(id, document);
      else await previewEvidenceDocument(document, () => evidenceBlob(id, document), () => downloadEvidence(id, document));
      break;
    }
    case "review":
      await loadEvidence(id);
      review(id, el.dataset.req);
      break;
    case "export":
      await prepareExport(id, null, el.dataset.document || "student:plan");
      break;
    case "history-export": {
      const h = (
        await api(
          "/api/history/" +
            id +
            "?version=" +
            encodeURIComponent(el.dataset.value),
        )
      ).student;
      await prepareExport(id, h);
      break;
    }
    case "rollover": {
      const s = clone(id),
        y = Number(s.year.slice(0, 4)) + 1,
        next = `${y}–${String(y + 1).slice(-2)}`;
      openModal(
        "Start the next academic year",
        "Retain the previous portfolio in version history. Evidence requires a fresh review. Annual review and work-based learning records reset; goals and supports carry forward for staff review.",
        field("Next academic year", "year", next) +
          '<label class="checkbox-label"><input type="checkbox" name="confirm" required> I have reviewed the rollover and will check carried goals, supports and local graduation options.</label>',
        async (d) => {
          if (d.year !== next)
            throw Error("Use the next academic year: " + next);
          if (state.demo) {
            const updated = rollPortfolio(s, next);
            await saveStudent(updated, "Academic year rolled forward");
          } else {
            const out = await api("/api/rollover/" + s.id, {
              year: next,
              version: s.version,
              confirm: !!d.confirm,
            });
            state.students[state.students.findIndex((x) => x.id === s.id)] =
              out.student;
            state.audit = out.audit;
            state.history[s.id] = (await api("/api/history/" + s.id)).versions;
          }
          toast("The next academic year is ready for review.");
        },
      );
      break;
    }
    case "choose-export":
      openModal(
        "Choose a student",
        "Select the record for your reviewed document.",
        options(
          "Student",
          "id",
          state.students.map((s) => [s.id, s.name]),
          state.students[0]?.id,
        ),
        async (d) => {
          modal.close();
          setTimeout(() => prepareExport(d.id), 0);
        },
        "Preview document",
      );
      break;
    case "add-student":
      openModal(
        "Add a student",
        "Create a minimal record. Keep sensitive documents in their approved system.",
        field("Student name", "name") +
          field(
            "School",
            "school",
            state.school || state.schoolOptions[0] || "",
          ) +
          options("Grade", "grade", [9, 10, 11, 12], 9) +
          field(
            "Staff owner",
            "owner",
            state.demo ? staff[0] : state.session.name,
          ),
        async (d) => {
          const s = emptyStudent({ ...d, id: crypto.randomUUID() });
          s.year = state.academicYear || YEAR;
          if (state.demo) {
            state.students.push(s);
            log("Student record created", s.id);
          } else {
            const b = await api("/api/students", { student: s });
            state.students.push(b.student);
          }
          toast("Student added.");
        },
      );
      break;
    case "edit-plan": {
      const s = clone(id);
      openModal(
        "Update the plan",
        "Student-facing fields appear in the planning summary.",
        field("Staff owner", "owner", s.owner) +
          area("Postsecondary goal", "goal", s.goal) +
          area("Yearly benchmark", "benchmark", s.benchmark) +
          area(
            "Student perspective · recorded by staff",
            "studentVoice",
            s.studentVoice,
            false,
          ) +
          area("Agreed next step", "nextStep", s.nextStep, false),
        async (d) => {
          Object.assign(s, d);
          s.reviews.career.status = "pending";
          s.reviews.career.revision++;
          await saveStudent(s, "Plan updated");
        },
      );
      break;
    }
    case "readiness": {
      const s = clone(id),
        r = s.readiness || blankReadiness();
      openModal(
        "Review graduation demonstrations",
        "Record your locally adopted Menu of Options. Verified means a school review; the app does not determine eligibility from scores.",
        [
          ["rwc", "Reading, Writing & Communicating"],
          ["math", "Mathematics"],
        ]
          .map(
            ([k, label]) =>
              `<h3>${label}</h3>` +
              field("Local option", k + "_option", r[k].option, "text", false) +
              options(
                "Status",
                k + "_status",
                ["Planned", "Verified by school"],
                r[k].status,
              ) +
              field("Evidence date", k + "_date", r[k].date, "date", false) +
              field(
                "Evidence reference",
                k + "_reference",
                r[k].reference,
                "text",
                false,
              ),
          )
          .join(""),
        async (d) => {
          s.readiness = {};
          for (const k of ["rwc", "math"]) {
            const v = {
              option: d[k + "_option"],
              status: d[k + "_status"],
              date: d[k + "_date"],
              reference: d[k + "_reference"],
            };
            if (
              v.status === "Verified by school" &&
              (!v.option || !v.date || !v.reference)
            )
              throw Error(
                "Verified demonstrations need an option, date and evidence reference.",
              );
            s.readiness[k] = v;
          }
          await saveStudent(s, "Graduation demonstrations updated");
        },
      );
      break;
    }
    case "annual-review": {
      const s = clone(id);
      openModal(
        "Record the annual conversation",
        "Record participation and what changed. This text appears in the student planning summary.",
        field("Review date", "annualDate", s.annualDate || TODAY, "date") +
          area(
            "Participants, goal changes and course decisions",
            "annualChanges",
            s.annualChanges,
          ) +
          area("Agreed next step", "nextStep", s.nextStep),
        async (d) => {
          Object.assign(s, d);
          const v = s.reviews.annual;
          Object.assign(v, {
            status: "reviewed",
            reference: "Annual conversation record",
            custodian: s.owner,
            date: d.annualDate,
            reviewer: state.session.name,
            reason: `The dated annual conversation on ${d.annualDate} records participation and plan decisions in this portfolio, with the agreed next step recorded alongside it.`,
            revision: v.revision + 1,
            reviewedRevision: v.revision + 1,
          });
          await saveStudent(s, "Annual review recorded");
        },
      );
      break;
    }
    case "tier": {
      const s = clone(id);
      openModal(
        "Review the support tier",
        "Staff approve this decision with student input. AI cannot assign or change tiers. Missing records and overdue tasks prompt follow-up, not an automatic tier change. Universal access continues at every tier.",
        options(
          "Current planning tier",
          "tier",
          [
            [1, "Tier 1 · Universal"],
            [2, "Tier 2 · Targeted"],
            [3, "Tier 3 · Intensive"],
          ],
          s.tier,
        ) +
          area("Rationale", "tierReason", s.tierReason) +
          area("Student input / participation", "tierStudentInput", s.tierStudentInput || "") +
          field("Next review", "tierReview", s.tierReview || TODAY, "date"),
        async (d) => {
          Object.assign(s, d, { tier: Number(d.tier) });
          const error = tierReviewError(s);
          if (error) throw Error(error);
          await saveStudent(s, "Support tier reviewed");
        },
        "Approve tier review",
      );
      break;
    }
    case "support": {
      const s = clone(id);
      openModal(
        "Add a domain support",
        "Identify what will happen, who owns it and when to review.",
        field("Support / objective", "title") +
          options("Domain", "domain", Object.entries(domains), "A") +
          options(
            "Support tier",
            "tier",
            [
              [1, "Universal"],
              [2, "Targeted"],
              [3, "Intensive"],
            ],
            s.tier,
          ) +
          field("Staff owner", "owner", s.owner) +
          field("Next review", "due", "2026-12-01", "date") +
          area("Initial progress / planned service", "progress", "", false),
        async (d) => {
          s.supports.push({
            ...d,
            tier: Number(d.tier),
            id: crypto.randomUUID(),
            status: "Active",
          });
          await saveStudent(s, "Support added");
        },
      );
      break;
    }
    case "support-progress": {
      const s = clone(id),
        p = s.supports.find((p) => p.id === el.dataset.value);
      openModal(
        "Record support progress",
        "Keep service delivery separate from evidence review.",
        options(
          "Status",
          "status",
          ["Planned", "Active", "Completed", "Paused"],
          p.status,
        ) +
          field("Staff owner", "owner", p.owner) +
          area("Progress and next action", "progress", p.progress) +
          field("Next review", "due", p.due, "date"),
        async (d) => {
          Object.assign(p, d);
          await saveStudent(s, "Support progress recorded");
        },
      );
      break;
    }
    case "wbl": {
      const s = clone(id),
        w = s.wbl || {};
      openModal(
        "Work-based learning record",
        "School funding documentation is the evidence a school keeps when counting a work-based learning course toward state school funding. Record the course and how it supports the student’s education or career goals after high school. The student’s name is included automatically. The school must also keep supporting course, schedule and applicable attendance records; completing this form alone does not establish funding eligibility.",
        field("Term", "term", w.term || "Fall 2026") +
          field("Last updated", "updated", w.updated || TODAY, "date") +
          field("Course or workplace opportunity", "opportunity", w.opportunity || "") +
          area(
            "Connection to education or career goals after high school",
            "connection",
            w.connection || "",
          ) +
          options(
            "Used to support school funding for this course?",
            "funding",
            [
              ["true", "Yes"],
              ["false", "No"],
            ],
            String(w.funding || false),
          ),
        async (d) => {
          s.wbl = { ...d, funding: d.funding === "true" };
          s.reviews.wbl.status = "pending";
          s.reviews.wbl.revision++;
          await saveStudent(s, "WBL record updated");
        },
      );
      break;
    }
    case "correct-record": {
      const request = state.requests.find((item) => item.id === id);
      if (!request || request.type !== "Correction" || request.status !== "Verified · in progress") throw Error("Select a verified correction request.");
      const student = clone(request.student_id);
      await loadEvidence(student.id);
      await correctionDialog(request, student, state.evidence[student.id] || [], {
        field, area, options, open: openModal, next: (fn) => { modal.close(); setTimeout(fn,0); },
        submit: async (body) => {
          if (!displayPrivacy.visible) throw Error("Reveal student information before saving.");
          let result;
          if (state.demo) {
            const updated = structuredClone(student);
            if (body.operation === 'corrected-copy') {
              checkEvidenceFile(body.file); const bytes = new Uint8Array(await body.file.arrayBuffer()); if (!evidenceSignature(bytes, evidenceFileType(body.file.name))) throw Error('The corrected file contents do not match its extension.');
              const documentId = crypto.randomUUID(); demoEvidenceBlobs.set(documentId, new Blob([body.file], { type: evidenceFileType(body.file.name) })); state.evidence[student.id].push({ id: documentId, student_id: student.id, academic_year: student.year, filename: body.file.name, content_type: evidenceFileType(body.file.name), byte_size: body.file.size, note: '', uploader_name: state.session.name, created_at: new Date().toISOString() });
            } else if (body.kind === "fields") Object.assign(updated, body.patch);
            else if (body.kind === "worksheet") updated.learningActivities = updated.learningActivities.filter((item) => item.id !== body.activityId);
            else if (body.operation === "metadata") Object.assign(state.evidence[student.id].find((d) => d.id === body.documentId), body.patch);
            else { state.evidence[student.id] = state.evidence[student.id].filter((d) => d.id !== body.documentId); demoEvidenceBlobs.delete(body.documentId); for (const a of updated.learningActivities || []) a.documentIds = a.documentIds.filter((value) => value !== body.documentId); }
            updated.version = (updated.version || 1) + 1; result = { student: updated }; log("Verified factual correction: " + body.kind, student.id);
          } else {
            if (body.operation === 'corrected-copy') {
              const form = new FormData(); form.append('file', body.file); form.append('academic_year', student.year); form.append('request_id', body.requestId); form.append('version', String(body.version)); form.append('replacement_for', body.documentId); form.append('correction_note', body.note);
              const response = await fetch('/api/corrections/' + student.id + '/evidence', { method: 'POST', body: form }); result = await response.json(); if (!response.ok) throw Error(result.error || 'Corrected evidence could not be added.');
            } else result = await api("/api/corrections/" + student.id, body);
            state.audit = result.audit;
            state.requests = await loadPrivacyRequests(); delete state.history[student.id];
            delete state.evidence[student.id]; await loadEvidence(student.id);
          }
          state.students[state.students.findIndex((item) => item.id === student.id)] = result.student;
          if (state.demo) {
            const saved = state.demoPrivacyCases[request.id] ||= { events: [], amendments: [] };
            saved.amendments.unshift({ kind: body.kind, note: body.note, actor: state.session.name, created_at: new Date().toISOString() });
          }
          if (state.privacySelected === request.id) state.privacyDetail = await readPrivacyDetail(request.id);
          toast("Correction recorded. Review the request before closing it.");
        },
      });
      break;
    }
    case "service-lifecycle": {
      const current = state.account.lifecycle || { state: "active", version: 0, ended_at: "", retrieval_until: "", destruction_due: "", authority_reference: "" };
      lifecycleDialog(current, { field, area, options, open: openModal, submit: async (data) => {
        if (state.demo) { state.account.lifecycle = { state: data.state, version: current.version + 1, ended_at: data.endedAt, retrieval_until: data.retrievalUntil, destruction_due: data.destructionDue, authority_reference: data.authorityReference }; state.paid = data.state === "active"; }
        else { state.account = await api("/api/account/lifecycle", data, "PUT"); location.reload(); }
        toast("Service state recorded.");
      } });
      break;
    }
    case "minimize-deletions":
      openModal("Minimize legacy deletion records", "Replace old student identifiers and narrative in deletion records with keyed restore-suppression fingerprints. Student-linked audit entries for those already deleted records are removed. Backups still require separate disposal. Preserve the stable deletion key with recovery material.", '<label class="checkbox-label"><input name="confirm" type="checkbox" required> I reviewed the district’s retention authority for these legacy records.</label>', async () => {
        if (!state.demo) { let more; do { const result = await api("/api/privacy/minimize-deletions", {}); more = result.more; } while (more); }
        toast("Legacy deletion records minimized.");
      }, "Minimize legacy records");
      break;
    case "retention":
      openModal(
        "Record retention controls",
        "District administrator only. Open privacy requests and active holds prevent permanent deletion.",
        options(
          "Student",
          "student_id",
          state.students.map((s) => [s.id, s.name]),
          state.students[0]?.id,
        ) +
          options(
            "Action",
            "operation",
            [
              ["place", "Place a retention hold"],
              ["release", "Release retention holds"],
              ["purge", "Permanently delete under approved retention policy"],
            ],
            "place",
          ) +
          area("Authority and reason", "reason") +
          field(
            "For deletion: type the exact student name",
            "confirmName",
            "",
            "text",
            false,
          ) +
          '<label class="checkbox-label"><input type="checkbox" name="confirm"> For deletion, I confirm the approved retention authority, absence of outstanding requests and permanent removal from the active database. Backups require separate handling.</label>',
        async (d) => {
          const s = state.students.find((s) => s.id === d.student_id);
          if (state.demo) {
            if (
              d.operation === "purge" &&
              (d.confirmName !== s.name || !d.confirm)
            )
              throw Error(
                "Confirm the exact student name and deletion authority.",
              );
            if (
              d.operation === "purge" &&
              state.requests.some(
                (r) =>
                  r.student_id === s.id &&
                  !["Responded", "Closed"].includes(r.status),
              )
            )
              throw Error("An open privacy request prevents deletion.");
            if (d.operation === "place") s.demoHold = true;
            if (d.operation === "release") s.demoHold = false;
            if (d.operation === "purge") {
              if (s.demoHold) throw Error("An active hold prevents deletion.");
              state.students = state.students.filter((x) => x.id !== s.id);
            }
            log("Retention control: " + d.operation, s.id);
          } else if (d.operation === "purge") {
            await api(
              "/api/records/" + s.id,
              {
                reason: d.reason,
                confirmName: d.confirmName,
                confirm: !!d.confirm,
              },
              "DELETE",
            );
            state.students = state.students.filter((x) => x.id !== s.id);
          } else
            await api("/api/holds/" + s.id, {
              action: d.operation,
              reason: d.reason,
            });
          if (d.operation === "purge") {
            state.requests = state.requests.filter((r) => r.student_id !== s.id);
            if (state.privacyDetail?.request.student_id === s.id) { state.privacyDetail = null; state.privacySelected = null; }
          }
          toast("Retention action recorded.");
        },
      );
      break;
    case "privacy-request":
      openModal(
        "Record a privacy request",
        "Verify identity and rights before disclosure. An open request prevents record deletion.",
        options(
          "Student",
          "student_id",
          state.students.map((s) => [s.id, s.name]),
          state.students[0]?.id,
        ) +
          options("Request type", "type", ["Access", "Correction"], "Access") +
          field("Received", "received", TODAY, "date") +
          options(
            "Requester",
            "requester",
            [
              "Parent / guardian",
              "Eligible student",
              "Authorized representative",
            ],
            "Parent / guardian",
          ) +
          area(
            "Process note (no sensitive details)",
            "note",
            "Verify rights-holder before disclosure.",
          ),
        async (d) => {
          const due = new Date(d.received + "T12:00:00Z");
          due.setUTCDate(due.getUTCDate() + 45);
          const r = {
            ...d,
            id: crypto.randomUUID(),
            due: due.toISOString().slice(0, 10),
            status: "Identity review",
          };
          if (state.demo) {
            r.version = 1; r.workflow = {}; state.requests.unshift(r);
            log("Privacy request recorded", r.student_id);
          } else
            { await api("/api/privacy", { request: r }); state.requests = await loadPrivacyRequests(); }
          state.privacySelected = r.id; state.privacyDetail = await readPrivacyDetail(r.id);
          toast("Request recorded.");
        }, "Record request", { privacyCase: true },
      );
      break;
    case "csv": {
      let rows;
      if (state.demo) {
        rows = filtered().map((s) => {
          const c = coverage(s);
          return [
            s.id,
            s.name,
            s.school,
            s.grade,
            s.owner,
            c.done,
            c.total,
            c.excluded,
            s.tier,
            documentAudiences.staff,
          ];
        });
        log("Progress CSV exported");
      } else
        rows = (
          await api("/api/reports", {
            school: state.school,
            grade: state.grade,
            owner: state.owner,
            year: state.academicYear,
          })
        ).rows;
      const safe = (v) => {
        let x = String(v ?? "");
        if (/^[=+\-@\t\r\n]/.test(x)) x = "'" + x;
        return '"' + x.replaceAll('"', '""') + '"';
      };
      download(
        [
          [
            "Record",
            "Student",
            "School",
            "Grade",
            "Staff owner",
            "Reviewed",
            "Applicable",
            "Excluded",
            "Support tier",
            "Document audience — " + documentAudiences.staff,
          ],
          ...rows,
        ]
          .map((r) => r.map(safe).join(","))
          .join("\r\n"),
        "icap-progress.csv",
        "text/csv",
      );
      toast("Progress report downloaded.");
      break;
    }
    case "refresh-account":
      await refreshAccount(true);
      toast(state.demo ? "Demo settings are held in this session only." : "Account settings refreshed.");
      break;
    case "checkout":
      if (state.demo) {
        toast("Demo only. Checkout requires configured hosting and pricing.");
        break;
      }
      if (state.session.edition === "self_hosted") {
        toast("No hosted subscription is required for self-hosting.");
        break;
      }
      {
        const quantity = Number(
          document.querySelector("#billing-quantity").value,
        );
        const r = await api("/api/billing/checkout", { quantity });
        location.href = r.url;
      }
      break;
    case "portal":
      if (state.demo) {
        toast("Demo only. No subscription is attached.");
        break;
      }
      {
        const r = await api("/api/billing/portal", {});
        location.href = r.url;
      }
      break;
  }
}
// Prevent a dropped document from replacing the workspace with a browser file view.
document.addEventListener("dragover", (event) => {
  if (Array.from(event.dataTransfer?.types || []).includes("Files")) event.preventDefault();
});
document.addEventListener("drop", (event) => {
  const files = [...(event.dataTransfer?.files || [])];
  if (!files.length) return;
  event.preventDefault();
});
modal.addEventListener("cancel", (event) => { if (evidenceBusy || worksheetAssignmentBusy) { event.preventDefault(); toast("Please wait for the current upload or worksheet assignment to finish."); } });
document.addEventListener("click", (ev) => {
  const accountMenu = root.querySelector("[data-account-menu][open]");
  if (accountMenu && !accountMenu.contains(ev.target)) accountMenu.open = false;
  const categoryClick = categoryHelp.click(ev.target);
  if (tierHelp.click(ev.target) || categoryClick) return;
  const el = ev.target.closest("[data-action],[data-page],[data-student]");
  if (!el) return;
  if (el.dataset.page) {
    closeDrawer();
    state.page = el.dataset.page;
    if (state.page === 'tasks') {
      void refreshTasks().then(() => { if (state.page === 'tasks') render(); }).catch(error => { state.tasksError=error.message; if (state.page === 'tasks') render(); });
    }
    if (state.page === "account" && el.dataset.section === "ai-settings-title") state.accountSection = "ai";
    render();
    const section = el.dataset.section && root.querySelector(`#${el.dataset.section}`);
    if (section) {
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: "start" });
    } else window.scrollTo(0, 0);
  } else if (el.dataset.student)
    openStudent(el.dataset.student, el.dataset.tab || "overview");
  else
    Promise.resolve(handle(el.dataset.action, el)).catch((err) =>
      toast(err.message),
    );
});
document.addEventListener("change", (ev) => {
  const el = ev.target;
  if (state.demo && el.dataset.demoRole !== undefined && switchDemoRole?.(el.value)) {
    closeDrawer();
    void refreshTasks().then(() => {
      render();
      root.querySelector("[data-demo-role]")?.focus({ preventScroll: true });
    });
    return;
  }
  if (el.dataset.filter) {
    state[el.dataset.filter] = el.dataset.filter === "owner" && el.value !== ""
      ? [...new Set(state.students.map((s) => s.owner))][Number(el.value)] || ""
      : el.value;
    state.rosterPage = 0;
    render();
  }
});
document.addEventListener("input", (ev) => {
  if (ev.target.id === "billing-quantity") {
    const n = Number(ev.target.value);
    const output = document.querySelector("#billing-estimate");
    if (output) output.textContent = Number.isInteger(n) && n >= 1 && n <= 10000 ? `Estimated monthly hosting: $${(n * 0.25).toFixed(2)} before tax.` : "Choose a whole student quantity from 1 to 10,000.";
  }
  if (ev.target.id === "search") {
    const pos = ev.target.selectionStart;
    state.search = ev.target.value;
    state.rosterPage = 0;
    render();
    const el = document.querySelector("#search");
    el.focus();
    el.setSelectionRange(pos, pos);
  }
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") {
    const accountMenu = root.querySelector("[data-account-menu][open]");
    if (accountMenu) {
      accountMenu.open = false;
      accountMenu.querySelector("summary").focus();
      ev.preventDefault();
      return;
    }
  }
  if (ev.key === "Escape" && (categoryHelp.escape() || tierHelp.escape())) {
    ev.preventDefault();
    return;
  }
  if (ev.key === "Escape" && !modal.open) closeDrawer();
  if (ev.key === "Tab" && state.selected && !modal.open) {
    const els = [
      ...drawerRoot.querySelectorAll("button,a,input,select,textarea"),
    ];
    if (ev.shiftKey && document.activeElement === els[0]) {
      ev.preventDefault();
      els.at(-1)?.focus();
    } else if (!ev.shiftKey && document.activeElement === els.at(-1)) {
      ev.preventDefault();
      els[0]?.focus();
    }
  }
});
// Reconcile policy changes from other administrators/tabs. Server enforcement is
// authoritative on every inference request, including while this tab is stale.
window.addEventListener("focus", () => refreshAccount().catch(() => disposeAIQuestions()));
window.setInterval(() => {
  if (!document.hidden) refreshAccount().catch(() => disposeAIQuestions());
}, 30000);
start();
