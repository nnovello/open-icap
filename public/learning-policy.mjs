import { activityResource } from "./school-worksheet-policy.mjs";

export const LEARNING_STATUSES = ["Planned", "In progress", "Recorded"];
export const LEARNING_REVIEW_STATUSES = ["Needs review", "Supports this element", "Needs more detail"];
const learningText = (value, label, max, required = false) => {
  if (typeof value !== "string" || value.length > max || value.includes("\0") || (required && !value.trim())) throw Error(`Invalid worksheet ${label}.`);
  return value.trim();
};
const learningDate = (value, required = false) => {
  if (!value && !required) return "";
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(new Date(value + "T12:00:00Z").getTime()) || new Date(value + "T12:00:00Z").toISOString().slice(0, 10) !== value) throw Error("Enter a valid worksheet date.");
  return value;
};
// A portfolio retains the exact prompts answered, even if the original is later changed or hidden.
const worksheetSnapshot = resource => resource.custom ? { template: structuredClone(resource.custom) } : {};
export function newLearningActivity(resource, { id, date, owner }) {
  return { id, resourceId: resource.id, resourceVersion: resource.version, ...worksheetSnapshot(resource), date, status: "In progress", context: "Planning conversation", responses: Object.fromEntries(resource.questions.map((question) => [question.id, ""])), shareResponses: false, reference: "", custodian: owner, evidenceDate: "", documentIds: [], revision: 1, reviews: Object.fromEntries(resource.elements.map((element) => [element, { status: "Needs review", reason: "", reviewer: "", reviewedAt: "", reviewedRevision: 0 }])) };
}
export function worksheetAssignmentCandidates(students, resource, { grade = "", school = "", year = "" }, session) {
  if (!grade) return [];
  return students.filter((student) => resource.grades.includes(Number(student.grade)) &&
    (grade === "all" || Number(student.grade) === Number(grade)) && (!school || student.school === school) && (!year || student.year === year) &&
    (session.role !== "staff" || (session.canEdit && student.owner === session.ownerName))).sort((a,b) => a.name.localeCompare(b.name));
}
export function plannedWorksheetRecord(student, resource, { id, date, assignment = null }) {
  if ((student.learningActivities || []).some((activity) => activity.resourceId === resource.id && activity.resourceVersion === resource.version && activity.status === "Planned")) throw Error("This portfolio already has this version of the worksheet planned.");
  const result = structuredClone(student);
  const activity = newLearningActivity(resource, { id, date, owner: student.owner });
  activity.status = "Planned";
  if (assignment) activity.assignment = { ...assignment };
  result.learningActivities = validateLearningActivities([...(result.learningActivities || []), activity]);
  return result;
}
export async function assignPlannedWorksheets(targets, resource, date, assignments, { getStudent, save, shouldContinue, onProgress }) {
  for (const target of targets) {
    const entry = assignments.get(target.id);
    if (["assigned", "existing"].includes(entry.status)) continue;
    try {
      if (!shouldContinue()) throw Error("Assignment stopped. Review and retry the remaining portfolios.");
      const student = getStudent(target.id);
      if (!student) throw Error("This portfolio is no longer in your access. Refresh the workspace.");
      if ((student.learningActivities || []).some((activity) => activity.id === entry.activityId && activity.resourceId === resource.id && activity.resourceVersion === resource.version)) entry.status = "assigned";
      else if ((student.learningActivities || []).some((activity) => activity.resourceId === resource.id && activity.resourceVersion === resource.version && activity.status === "Planned")) entry.status = "existing";
      else {
        await save(plannedWorksheetRecord(student, resource, { id: entry.activityId, date, assignment: entry.assignment || null }));
        entry.status = "assigned";
      }
      entry.error = "";
    } catch (error) { entry.status = "failed"; entry.error = error.message; }
    onProgress();
  }
}
export function validateLearningActivities(raw = []) {
  if (!Array.isArray(raw) || raw.length > 50) throw Error("Keep at most 50 worksheet records in one portfolio year.");
  const ids = new Set();
  const result = raw.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw Error("Invalid worksheet record.");
    const id = learningText(item.id, "identifier", 80, true);
    if (!/^[A-Za-z0-9_-]+$/.test(id) || ids.has(id)) throw Error("Worksheet identifiers must be unique.");
    ids.add(id);
    const resource = activityResource(item);
    if (!resource || typeof item.resourceVersion !== "string" || !item.resourceVersion) throw Error("Choose an available, versioned worksheet.");
    if (!LEARNING_STATUSES.includes(item.status) || !["Planning conversation", "Reflection after an activity"].includes(item.context) || typeof item.shareResponses !== "boolean") throw Error("Invalid worksheet status or sharing choice.");
    if (!item.responses || typeof item.responses !== "object" || Array.isArray(item.responses) || Object.keys(item.responses).some((key) => !resource.questions.some((question) => question.id === key))) throw Error("Worksheet responses must match this template version.");
    const responses = Object.fromEntries(resource.questions.map((question) => [question.id, learningText(item.responses[question.id] ?? "", "response", 1500)]));
    if (item.status === "Recorded" && Object.values(responses).some((value) => value.includes("___"))) throw Error("Replace answer-starter blanks with actual information or a question before marking the worksheet Recorded.");
    if (!Array.isArray(item.documentIds) || item.documentIds.length > 20 || new Set(item.documentIds).size !== item.documentIds.length || item.documentIds.some((value) => typeof value !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(value))) throw Error("Choose valid evidence documents from this portfolio.");
    if (!Number.isSafeInteger(item.revision) || item.revision < 1) throw Error("Invalid worksheet revision.");
    if (item.reviews && (typeof item.reviews !== "object" || Array.isArray(item.reviews) || Object.keys(item.reviews).some((key) => !resource.elements.includes(key)))) throw Error("Learning reviews must match the worksheet’s source elements.");
    const reviews = Object.fromEntries(resource.elements.map((element) => {
      const review = item.reviews?.[element] || {};
      if (!LEARNING_REVIEW_STATUSES.includes(review.status || "Needs review")) throw Error("Invalid learning evidence decision.");
      return [element, { status: review.status || "Needs review", reason: learningText(review.reason || "", "review explanation", 1000), reviewer: learningText(review.reviewer || "", "reviewer", 150), reviewedAt: learningText(review.reviewedAt || "", "review date", 40), reviewedRevision: Number.isSafeInteger(review.reviewedRevision) && review.reviewedRevision >= 0 ? review.reviewedRevision : 0 }];
    }));
    let assignment = null;
    if (item.assignment != null) {
      if (typeof item.assignment !== "object" || Array.isArray(item.assignment) || Object.keys(item.assignment).some((key) => !["id", "assignedAt", "assignedBy"].includes(key))) throw Error("Invalid worksheet assignment metadata.");
      const assignmentId = learningText(item.assignment.id, "assignment identifier", 80, true);
      const assignedAt = learningText(item.assignment.assignedAt, "assignment time", 40, true);
      if (!/^[A-Za-z0-9_-]+$/.test(assignmentId) || !Number.isFinite(Date.parse(assignedAt)) || new Date(assignedAt).toISOString() !== assignedAt) throw Error("Invalid worksheet assignment identifier or time.");
      assignment = { id: assignmentId, assignedAt, assignedBy: learningText(item.assignment.assignedBy, "assignment owner", 150, true) };
    }
    return { id, resourceId: resource.id, resourceVersion: resource.version, ...worksheetSnapshot(resource), date: learningDate(item.date, true), status: item.status, context: item.context, responses, shareResponses: item.shareResponses, reference: learningText(item.reference || "", "evidence location", 300), custodian: learningText(item.custodian || "", "custodian", 150), evidenceDate: learningDate(item.evidenceDate || ""), documentIds: [...item.documentIds], revision: item.revision, reviews, assignment };
  });
  if (new TextEncoder().encode(JSON.stringify(result)).length > 60000) throw Error("Worksheet notes exceed this portfolio’s limit. Keep longer work in approved evidence files and record a brief reference.");
  return result;
}
const learningContent = (activity) => JSON.stringify([activity.resourceId, activity.resourceVersion, activity.date, activity.status, activity.context, activity.responses, activity.reference, activity.custodian, activity.evidenceDate, activity.documentIds]);
export function invalidateLearningReviews(activity) {
  activity.revision++;
  for (const review of Object.values(activity.reviews)) Object.assign(review, { status: "Needs review", reviewer: "", reviewedAt: "", reviewedRevision: 0 });
}
export function reconcileLearningActivities(previous = [], updated = [], { action, actor, timestamp }) {
  if (previous.some((activity) => !updated.some((next) => next.id === activity.id))) throw Error("Preserve existing worksheet records and their history.");
  for (const activity of updated) {
    const old = previous.find((item) => item.id === activity.id);
    if (old && (activity.resourceId !== old.resourceId || activity.resourceVersion !== old.resourceVersion || JSON.stringify(activity.template) !== JSON.stringify(old.template))) throw Error("Keep a saved worksheet’s original template version; start another worksheet for a different template.");
    if (old && JSON.stringify(old.assignment || null) !== JSON.stringify(activity.assignment || null)) throw Error("Keep the worksheet’s original assignment identity. Existing records cannot be moved into a different bulk assignment.");
    if (!old && activity.assignment) activity.assignment = { id: activity.assignment.id, assignedAt: timestamp, assignedBy: actor };
    const changed = !old || learningContent(old) !== learningContent(activity);
    activity.revision = old?.revision || 1;
    if (changed) {
      if (old) activity.revision++;
      for (const [element, review] of Object.entries(activity.reviews)) Object.assign(review, { status: "Needs review", reason: old?.reviews?.[element]?.reason || "", reviewer: "", reviewedAt: "", reviewedRevision: 0 });
    } else {
      for (const [element, review] of Object.entries(activity.reviews)) {
        const before = old.reviews[element];
        const decisionChanged = review.status !== before.status || review.reason !== before.reason;
        if (decisionChanged && action !== "Learning evidence reviewed") throw Error("Use Review learning evidence to record an element decision.");
        if (decisionChanged && review.status !== "Needs review") {
          if (review.reason.length < 10) throw Error("Explain the learning evidence decision (at least 10 characters).");
          if (review.status === "Supports this element" && (activity.status !== "Recorded" || (!Object.values(activity.responses).some(Boolean) && !activity.documentIds.length) || (!activity.reference && !activity.documentIds.length) || !activity.evidenceDate || !activity.custodian)) throw Error("Supporting learning evidence needs recorded responses or an uploaded worksheet, an evidence location, date and custodian.");
          Object.assign(review, { reviewer: actor, reviewedAt: timestamp, reviewedRevision: activity.revision });
        } else Object.assign(review, { reviewer: before.reviewer, reviewedAt: before.reviewedAt, reviewedRevision: before.reviewedRevision });
      }
    }
    if (activity.shareResponses && activityResource(activity).audience !== "student") throw Error("Staff-only worksheets cannot be approved as student handouts.");
  }
  return updated;
}
