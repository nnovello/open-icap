import { AI_FIELDS, aiEnabled } from "./ai-policy.mjs";
// Only feature vocabulary is sent. Do not read a student's form values here.
export function mountAIQuestions(form, { policy, getPolicy, request, demo = false, document: doc = document }) {
  if (!aiEnabled(policy)) return () => {};
  const controller = new AbortController();
  const blocks = [];
  for (const field of form.querySelectorAll("[data-entry-field]")) {
    const context = field.dataset.entryField;
    if (!Object.hasOwn(AI_FIELDS, context)) continue;
    const block = doc.createElement("section");
    block.dataset.aiAssistance = "";
    block.className = "ai-assistance";
    const button = doc.createElement("button");
    button.type = "button"; button.className = "btn small";
    button.textContent = "Suggest planning questions";
    const note = doc.createElement("p"); note.className = "tiny muted";
    note.textContent = demo ? "Demo example · no model runs." : policy.mode === "safe" ? "Safe AI · private model, no internet access." : "Full AI · sends only the feature type to OpenAI, never your answers.";
    const output = doc.createElement("p"); output.className = "ai-suggestion"; output.setAttribute("role", "status");
    block.append(button, note, output); field.append(block); blocks.push(block);
    button.addEventListener("click", async () => {
      const current = getPolicy();
      if (!aiEnabled(current) || current.version !== policy.version) { block.remove(); return; }
      button.disabled = true; output.textContent = "Preparing questions…";
      try {
        const result = await request({ field: context, version: policy.version }, controller.signal);
        if (controller.signal.aborted || getPolicy().version !== policy.version || !aiEnabled(getPolicy())) return;
        output.textContent = `${result.suggestion}\n\n${demo ? "Illustrative example." : "AI-generated prompts."} Review before use. These do not change or save any student information.`;
      } catch (error) {
        if (!controller.signal.aborted) output.textContent = error.message;
      } finally { button.disabled = false; }
    });
  }
  return () => { controller.abort(); blocks.forEach((block) => block.remove()); };
}
