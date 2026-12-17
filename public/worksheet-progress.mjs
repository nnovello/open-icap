import { activityResource } from "./school-worksheet-policy.mjs";
import { escapeHtml as e } from "./model.mjs";

export const WORKSHEET_COMPLETION_LABELS = {
  completed: "Completed (Recorded)",
  not_started: "Planned",
  in_progress: "In progress",
  needs_content: "Recorded — add responses or pages",
};

export function worksheetCompletion(activity) {
  const hasContent = Object.values(activity.responses || {}).some((value) => String(value).trim()) || Boolean(activity.documentIds?.length);
  if (activity.status === "Recorded") return hasContent ? "completed" : "needs_content";
  return activity.status === "Planned" && !hasContent ? "not_started" : "in_progress";
}

export function worksheetAssignmentKey(activity, year) {
  return JSON.stringify([activity.assignment ? "bulk" : "unassigned", activity.assignment?.id || "", activity.resourceId, activity.resourceVersion, year]);
}

// Input must be the authenticated, server-scoped roster. No unscoped query,
// identity mapping, worksheet text or file metadata is needed for this view.
export function worksheetAssignmentGroups(students) {
  const groups = new Map();
  for (const student of students) for (const activity of student.learningActivities || []) {
    const resource = activityResource(activity);
    if (!resource) continue;
    const key = worksheetAssignmentKey(activity, student.year);
    if (!groups.has(key)) groups.set(key, { key, assignmentId: activity.assignment?.id || "", resource, year: student.year, assignedAt: activity.assignment?.assignedAt || "", members: new Map() });
    const group = groups.get(key);
    if (activity.assignment?.assignedAt && (!group.assignedAt || activity.assignment.assignedAt < group.assignedAt)) group.assignedAt = activity.assignment.assignedAt;
    if (!group.members.has(student.id)) group.members.set(student.id, { student, activities: [] });
    group.members.get(student.id).activities.push(activity);
  }
  return [...groups.values()].map((group) => ({ ...group, members: [...group.members.values()].map(({ student, activities }) => {
    const pending = activities.filter((activity) => worksheetCompletion(activity) !== "completed");
    const activity = pending[0] || activities[0];
    return { student, activity, copies: activities.length, completion: worksheetCompletion(activity) };
  }).sort((a, b) => a.student.name.localeCompare(b.student.name)) })).sort((a, b) => Number(Boolean(b.assignmentId)) - Number(Boolean(a.assignmentId)) || b.assignedAt.localeCompare(a.assignedAt) || a.resource.title.localeCompare(b.resource.title) || b.year.localeCompare(a.year) || a.key.localeCompare(b.key));
}

export function worksheetProgressModel(students, filters = {}) {
  const groups = worksheetAssignmentGroups(students);
  const group = filters.assignmentKey ? groups.find((group) => group.key === filters.assignmentKey) || null : groups[0] || null;
  const cohort = group ? group.members.filter(({student}) => (!filters.grade || Number(student.grade) === Number(filters.grade)) && (!filters.school || student.school === filters.school)) : [];
  const completed = cohort.filter((row) => row.completion === "completed").length;
  const status = filters.status || "pending";
  const rows = cohort.filter((row) => status === "all" || (status === "pending" ? row.completion !== "completed" : row.completion === status));
  const pages = Math.max(1, Math.ceil(rows.length / 50));
  const page = Math.max(0, Math.min(Number.isSafeInteger(filters.page) ? filters.page : 0, pages - 1));
  return { groups, group, unavailable: Boolean(filters.assignmentKey && !group), cohort, completed, pending: cohort.length - completed, rows: rows.slice(page * 50, (page + 1) * 50), matching: rows.length, page, pages };
}

const assignmentDate = (value) => value ? new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value)) : "Earlier records";
export function worksheetProgress(students, filters, { visible, nameFor, canEdit = () => true, previewReadOnly = false }) {
  const view = worksheetProgressModel(students, filters);
  const { groups, group, cohort, completed, pending, rows, page, pages, matching } = view;
  const select = (label, key, values, selected) => `<label>${e(label)}<select data-worksheet-progress-filter="${e(key)}">${values.map(([value,title]) => `<option value="${e(value)}" ${value === selected ? "selected" : ""}>${e(title)}</option>`).join("")}</select></label>`;
  const titleFor = resource => resource.custom && !visible ? "Custom worksheet" : resource.title;
  const options = groups.map((item) => [item.key, `${titleFor(item.resource)} · ${item.assignmentId ? assignmentDate(item.assignedAt) : "Worksheet records (no bulk ID)"} · ${item.year} · ${item.members.length} student${item.members.length === 1 ? "" : "s"} · v${item.resource.version}`]);
  const schools = [...new Set(group?.members.map(({student}) => student.school) || [])].sort();
  const emptyState = view.unavailable
    ? `<div class="worksheet-progress-filters">${select("Assignment / portfolio year", "assignmentKey", [[filters.assignmentKey, "Selected assignment unavailable"], ...options], filters.assignmentKey)}</div><p class="notice" role="status">The selected assignment has no records in your current accessible portfolios. Refresh progress or choose another assignment.</p>`
    : '<p class="empty">Assign a worksheet from the library below to track the group here.</p>';
  return `<section class="panel panel-pad worksheet-progress" data-worksheet-progress aria-labelledby="worksheet-progress-title"><div class="badge-heading"><h2 id="worksheet-progress-title" tabindex="-1">Worksheet assignment progress</h2><button type="button" class="btn small" data-action="refresh-worksheet-progress">Refresh progress</button></div><p>Track saved worksheet assignments within your access. Completed means staff marked the worksheet Recorded and saved responses or uploaded pages. Learning evidence reviews and documentation decisions stay separate.</p>${!group ? emptyState : `<div class="worksheet-progress-filters">${select("Assignment / portfolio year", "assignmentKey", options, group.key)}${select("Grade", "grade", [["", "All grades"], ...[9,10,11,12].map((grade) => [String(grade), "Grade " + grade])], filters.grade || "")}${select("School", "school", [["", "All schools in your access"], ...schools.map((school) => [school,school])], filters.school || "")}${select("Show students", "status", [["pending", "Needs completion"], ["all", "All students"], ...Object.entries(WORKSHEET_COMPLETION_LABELS)], filters.status || "pending")}</div>${!group.assignmentId ? '<p class="notice">These records do not have a saved bulk assignment ID. This group includes individually created worksheets and earlier bulk copies in this portfolio year; it does not reconstruct a past bulk selection.</p>' : ""}<p class="tiny muted">${e(titleFor(group.resource))} · Template version ${e(group.resource.version)} · ${e(group.year)}${group.resource.audience === "staff" ? " · Staff preparation worksheet" : ""}</p><div class="summary-grid worksheet-progress-summary" aria-live="polite"><div class="summary-card"><small>${group.assignmentId ? "Assigned students in this view" : "Students with saved records"}</small><strong data-progress-total>${cohort.length}</strong></div><div class="summary-card"><small>Completed (Recorded)</small><strong data-progress-completed>${completed}</strong></div><div class="summary-card"><small>Needs completion</small><strong data-progress-pending>${pending}</strong></div></div>${!visible ? '<p class="tiny muted">Student names are hidden. Reveal details to view names or open a worksheet.</p>' : ""}<div class="table-wrap"><table class="worksheet-progress-table"><thead><tr><th>Student</th><th>Grade / school</th><th>Worksheet status</th><th>Open record</th></tr></thead><tbody>${rows.map(({student,activity,completion,copies}) => `<tr data-progress-student="${e(student.id)}"><td><strong>${e(visible ? nameFor(student) : `Student ${String(students.indexOf(student) + 1).padStart(3, "0")}`)}</strong></td><td>Grade ${e(student.grade)}<small>${e(student.school)}</small></td><td><span class="status ${completion === "completed" ? "reviewed" : "pending"}">${e(WORKSHEET_COMPLETION_LABELS[completion])}</span>${copies > 1 ? `<small>${copies} saved copies · all must be Recorded with content</small>` : ""}</td><td><div class="actions">${canEdit(student) ? `<button type="button" class="btn small" data-action="open-assigned-worksheet" data-id="${e(student.id)}" data-value="${e(activity.id)}">Open worksheet</button>` : ""}${previewReadOnly ? "Read-only preview" : `<button type="button" class="btn small" data-action="open-assigned-record" data-id="${e(student.id)}" data-value="${e(activity.id)}">Open student record</button>`}</div></td></tr>`).join("") || '<tr><td colspan="4" class="empty">No students match these filters. Choose All students to include completed worksheets.</td></tr>'}</tbody></table></div><div class="actions worksheet-progress-pages"><p class="tiny muted" data-progress-matching>${matching} matching students · Page ${page + 1} of ${pages}</p><button type="button" class="btn small" data-action="worksheet-progress-page" data-value="${page - 1}" ${page === 0 ? "disabled" : ""}>Previous</button><button type="button" class="btn small" data-action="worksheet-progress-page" data-value="${page + 1}" ${page + 1 === pages ? "disabled" : ""}>Next</button></div>`}</section>`;
}
