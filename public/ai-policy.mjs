// Shared policy vocabulary. Individual records never go to external AI.
export const AI_MODES = Object.freeze({
  full: { label: "Full AI power", description: "Get AI explanations of search results and suggested questions to guide student planning conversations, powered by OpenAI.", privacy: "Student names, IDs, individual records and your original question stay in ICAP. OpenAI receives only general topics, ICAP's written guidance and summary counts.", boundary: "Search explanations and planning support" },
  safe: { label: "Safe AI", description: "Get basic AI help with simple searches and planning questions. Best for straightforward tasks; staff should review every response.", privacy: "Your question and matching student information you have permission to view are processed by a private AI service hosted on Cloudflare. That service has no internet access and cannot send data to outside AI providers.", boundary: "Basic AI help in a private environment" },
  none: { label: "No AI", description: "Manage student portfolios, enter information, use planning guidance and draft templates, review evidence and export records. Your team handles the work with no AI assistance.", privacy: "Student data is not processed by AI or sent to an AI provider. Your district's usual access controls still apply.", boundary: "Core planning tools, led by your team" },
});
export const AI_FIELDS = Object.freeze({
  goal: "exploring goals after high school",
  benchmark: "setting a measurable yearly planning benchmark",
  nextStep: "agreeing on a practical next planning step",
  annualChanges: "preparing an annual career and academic planning conversation",
  reason: "checking whether an evidence review rationale is clear",
});
export function aiEnabled(ai) {
  return Boolean(ai && ai.mode !== "none" && ai.available?.[ai.mode]);
}
