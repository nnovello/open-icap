// Shared by staff review forms and the server. No tier is inferred from records.
export function tierReviewError(student) {
  if (!student.tierReason?.trim()) return "Explain why this level of support fits the student's needs or opportunities.";
  if (!student.tierStudentInput?.trim()) return "Record the student's input, or explain why it is pending and how staff will follow up.";
  if (!student.tierReview) return "Choose the next support tier review date.";
  return "";
}

export function tierReviewChanged(previous, next) {
  return ["tier", "tierReason", "tierStudentInput", "tierReview"].some(
    (key) => (previous[key] ?? "") !== (next[key] ?? ""),
  );
}

export function tierReviewAction(previous, next) {
  return previous.tier === next.tier
    ? `Support tier reviewed: Tier ${next.tier} retained`
    : `Support tier reviewed: Tier ${previous.tier} → Tier ${next.tier}`;
}
