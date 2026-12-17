import { findResource } from "./resource-catalog.mjs";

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
