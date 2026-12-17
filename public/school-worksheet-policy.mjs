import { findResource } from "./resource-catalog.mjs";

// The Worker passes the authenticated membership. The demo uses the same
// decisions with its simulated role and the selected school's settings.
export function schoolWorksheetPermissions(member, settings) {
  const district = member.role === "district_admin";
  const admin = district || member.role === "school_admin";
  const edit = admin || (member.role === "staff" && Boolean(member.can_edit));
  return {
    district,
    school: district || (admin && settings.schoolCanManage),
    personal: member.role === "staff" && edit && settings.educatorsCanCustomize,
    assign: admin || (edit && settings.educatorsCanAssign),
    edit,
  };
}

export function schoolWorksheetBase(id) {
  const resource = typeof id === "string" && findResource(id);
  if (!resource || resource.audience !== "student") throw Error("Choose a published student worksheet.");
  return resource;
}

// Keep school-authored print content separate from student responses, staff
// observations, and approved catalog material used by AI and assignment logic.
export function validateSchoolWorksheet(raw, previous = null) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error("Provide a worksheet.");
  const text = (value, limit, label, required = true) => {
    if (typeof value !== "string" || (required && !value.trim()) || value.trim().length > limit ||
        /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) {
      throw Error(`Use ${required ? "1 to" : "up to"} ${limit} characters for ${label}.`);
    }
    return value.trim();
  };
  const baseId = raw.baseId ?? previous?.baseId ?? "";
  const baseVersion = raw.baseVersion ?? previous?.baseVersion ?? "";
  if (previous) {
    if (baseId !== previous.baseId || baseVersion !== previous.baseVersion) {
      throw Error("Keep the original source for this worksheet or create a new copy.");
    }
  } else if (baseId !== "" || baseVersion !== "") {
    if (schoolWorksheetBase(baseId).version !== baseVersion) {
      throw Error("Start from the current version of the published worksheet.");
    }
  }
  const title = text(raw.title, 90, "the title");
  const intro = text(raw.intro ?? "", 400, "the introduction", false);
  if (!Array.isArray(raw.questions) || !raw.questions.length || raw.questions.length > 8) {
    throw Error("Include 1 to 8 questions.");
  }
  const questions = raw.questions.map((item, index) => {
    const q = text(item?.q, 240, `question ${index + 1}`);
    const hint = text(item.hint ?? "", 200, `hint ${index + 1}`, false);
    const choices = item.opts ?? [];
    if (!Array.isArray(choices) || choices.length > 5) throw Error("Use up to 5 options per question.");
    const opts = choices.map(value => text(value, 80, "each option"));
    return { q, hint, opts };
  });
  return { baseId, baseVersion, title, intro, questions };
}

export function isCustomWorksheetRef(resourceId, resourceVersion) {
  return typeof resourceId === "string" && /^custom-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(resourceId) &&
    typeof resourceVersion === "string" && /^[1-9][0-9]*$/.test(resourceVersion) && Number.isSafeInteger(Number(resourceVersion));
}

// This projection is local to a portfolio. Never add staff-authored text to
// the global catalog, the official learning elements or the AI prompt library.
export function customWorksheetResource(record) {
  const id = "custom-" + record?.id, version = String(record?.version);
  if (typeof record?.id !== "string" || !isCustomWorksheetRef(id, version) || !Number.isSafeInteger(record.version) ||
      !["district", "school", "personal"].includes(record.scope)) throw Error("Choose a saved worksheet version.");
  const source = { baseId: record.baseId ?? "", baseVersion: record.baseVersion ?? "" };
  if ((source.baseId !== "" || source.baseVersion !== "") &&
      (!source.baseVersion || findResource(source.baseId, source.baseVersion)?.audience !== "student")) {
    throw Error("This worksheet’s source is unavailable.");
  }
  const custom = { id: record.id, version: record.version, scope: record.scope, ...validateSchoolWorksheet(record, source) };
  return {
    id, version, custom, audience: "student", domain: "I", components: [], elements: [], status: "published",
    grades: [9, 10, 11, 12], minutes: 5, title: custom.title, sources: [],
    purpose: custom.intro || "Use these questions to guide a planning conversation.",
    evidenceNote: "Save the student’s words and agree on a next step. This worksheet does not certify a requirement.",
    questions: custom.questions.map(({ q, hint, opts }, index) => ({
      id: "step-" + (index + 1), text: q, hint, topics: opts, starter: "___", example: "",
    })),
  };
}

export function activityResource(activity) {
  if (!activity || typeof activity.resourceId !== "string") return null;
  const { resourceId, resourceVersion, template } = activity;
  if (!resourceId.startsWith("custom-")) return findResource(resourceId, resourceVersion) || null;
  if (!isCustomWorksheetRef(resourceId, resourceVersion) || resourceId !== "custom-" + template?.id ||
      resourceVersion !== String(template?.version)) return null;
  try { return customWorksheetResource(template); }
  catch { return null; }
}
