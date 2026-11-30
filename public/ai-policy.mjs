import { resourceRevisions, worksheetAIField } from "./resource-catalog.mjs";

// Both modes exclude identities and accept only allowlisted requirement states under temporary labels.
export const AI_MODES = Object.freeze({
  full: { label: "Full AI power", description: "Get AI explanations, planning questions and worksheet coaching with editable answer starters, powered by OpenAI.", privacy: "Student names, real IDs and other identifying details stay in ICAP. OpenAI receives general topics, written guidance, summary counts and requirement statuses labeled “Student 003.” The name mapping and uploaded evidence never go to the model.", boundary: "Search explanations and planning support" },
  safe: { label: "Safe AI", source: "Model sourced from Hugging Face · New York", model: "SmolLM2-135M-Instruct", description: "Get basic AI help with simple searches, planning questions and worksheet answer starters. Best for straightforward tasks; staff should review every response.", privacy: "Student names, real IDs and other identifying details stay in ICAP. A private Cloudflare model receives requirement statuses labeled “Student 003.” The name mapping and uploaded evidence never go to the model. Internet access and external AI fallback are disabled.", boundary: "Basic AI help in a private environment" },
  none: { label: "No AI", description: "Manage student portfolios, enter information, use planning guidance and draft templates, review evidence and export records. Your team handles the work with no AI assistance.", privacy: "Student data is not processed by AI or sent to an AI provider. Your district's usual access controls still apply.", boundary: "Core planning tools, led by your team" },
});
export const WORKSHEET_HELP_FOCUS = Object.freeze({
  starter: { label: "Build a sentence", instruction: "Help build one short response with the supplied blank scaffold." },
  ideas: { label: "Choose a topic", instruction: "Help choose one of the supplied topic ideas, or an own idea, without choosing for the person." },
  steps: { label: "Break it into steps", instruction: "Break this prompt into two tiny actions using information already available." },
});
export const WORKSHEET_AI_GUIDANCE = Object.freeze(Object.fromEntries(resourceRevisions.filter((r) => r.status !== "draft").flatMap((r) => r.questions.map((q) => [worksheetAIField(r, q), Object.freeze({ audience: r.audience, title: r.title, purpose: r.purpose, question: q.text, hint: q.hint, topics: q.topics || [], example: q.example || "", starter: q.starter })]))));
export const worksheetHelpField = (field, focus = "starter") => focus === "starter" ? field : `${field}:${focus}`;
const worksheetAIFields = Object.fromEntries(Object.entries(WORKSHEET_AI_GUIDANCE).flatMap(([field, q]) => Object.entries(WORKSHEET_HELP_FOCUS).map(([focus, help]) => [worksheetHelpField(field, focus), `Open ICAP ${q.audience} worksheet: ${q.title}. Question: ${q.question}. Topic ideas: ${q.topics.join("; ") || q.hint}. Example only, fictional: ${q.example || "Use the blank scaffold"}. Blank scaffold: ${q.starter}. Help requested: ${help.instruction}`])));
export const AI_FIELDS = Object.freeze({
  goal: "exploring goals after high school",
  benchmark: "setting a measurable yearly planning benchmark",
  nextStep: "agreeing on a practical next planning step",
  annualChanges: "preparing an annual career and academic planning conversation",
  reason: "checking whether an evidence review rationale is clear",
  ...worksheetAIFields,
});
export function aiEnabled(ai) {
  return Boolean(ai && ai.mode !== "none" && ai.available?.[ai.mode]);
}
export function aiSetupMessage(ai) {
  return ai && ai.mode !== "none" && AI_MODES[ai.mode] && !aiEnabled(ai)
    ? `${AI_MODES[ai.mode].label} setup is required before AI assistance can run. You can still write responses and use the authored answer starters.`
    : "";
}
