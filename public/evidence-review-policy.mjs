export function evidenceDecisionError(review, previous = null, { reaffirm = false } = {}) {
  if (review.status !== "reviewed") return "";
  if (!review.reference?.trim() || !review.date || !review.custodian?.trim()) return "Reviewed evidence needs a location, custodian and date.";
  // Existing decisions remain intact on unrelated edits. A new, changed or
  // explicitly reaffirmed review needs a real explanation; never invent one.
  const changed = !previous || ["status", "reference", "date", "custodian", "reason", "revision", "reviewedRevision"].some((key) => review[key] !== previous[key]);
  return (reaffirm || changed) && (review.reason || "").trim().length < 10
    ? "Explain what the record demonstrates for this component (at least 10 characters)."
    : "";
}
export const evidenceExplanationNeeded = (review) => review?.status === "reviewed" && (review.reason || "").trim().length < 10;
