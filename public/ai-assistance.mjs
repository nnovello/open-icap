import { AI_FIELDS, aiEnabled, WORKSHEET_AI_GUIDANCE, WORKSHEET_HELP_FOCUS, worksheetHelpField } from "./ai-policy.mjs";
export function worksheetAnswerStarter(suggestion) {
  const line = String(suggestion).match(/(?:^|[.!?]\s+)\s*Starter:\s*([^\r\n]+)/im)?.[1]?.trim();
  return line && line.length <= 450 && line.includes("___") && !/[<>]|https?:\/\//i.test(line) ? line : "";
}
// Requests contain only authored feature keys. Answer insertion reads the
// target locally; form values are never included in an inference request.
export function mountAIQuestions(form, { policy, getPolicy, request, demo = false, document: doc = document }) {
  if (!aiEnabled(policy)) return () => {};
  const controller = new AbortController();
  const blocks = [];
  for (const field of form.querySelectorAll("[data-entry-field]")) {
    const context = field.dataset.entryField;
    if (!Object.hasOwn(AI_FIELDS, context)) continue;
    const worksheet = context.startsWith("worksheet:");
    const block = doc.createElement("section");
    block.dataset.aiAssistance = "";
    block.className = "ai-assistance";
    const button = doc.createElement("button");
    button.type = "button"; button.className = "btn small";
    button.textContent = worksheet ? "Help me answer" : "Suggest planning questions";
    const guidance = WORKSHEET_AI_GUIDANCE[context];
    let focus;
    if (worksheet && guidance) {
      const controls = doc.createElement("div"); controls.className = "ai-help-focus";
      const label = doc.createElement("label"); label.textContent = "What would help? ";
      focus = doc.createElement("select"); focus.dataset.worksheetAiFocus = "";
      focus.setAttribute("aria-label", "AI help for: " + guidance.question);
      for (const [key, item] of Object.entries(WORKSHEET_HELP_FOCUS)) {
        const option = doc.createElement("option"); option.value = key; option.textContent = item.label; focus.append(option);
      }
      label.append(focus); controls.append(label); block.append(controls);
    }
    const note = doc.createElement("p"); note.className = "tiny muted";
    note.textContent = `${demo ? "Live demo · " : ""}${policy.mode === "safe" ? "Safe AI · private model, no internet access. Your answers stay in Open ICAP." : "Full AI · authored guidance only; your answers stay in Open ICAP."}`;
    const output = doc.createElement("p"); output.className = "ai-suggestion"; output.setAttribute("role", "status");
    block.append(button, note, output); field.append(block); blocks.push(block);
    const use = worksheet ? doc.createElement("button") : null;
    let starter = "";
    if (use) {
      use.type = "button"; use.className = "btn small"; use.textContent = "Use AI answer starter"; use.hidden = true;
      block.append(use);
      use.addEventListener("click", () => {
        const current = getPolicy();
        if (!starter || controller.signal.aborted || current.version !== policy.version || current.mode !== policy.mode || !aiEnabled(current)) return;
        const target = field.querySelector("textarea");
        // Append rather than replace an existing response. Staff must complete
        // the blanks and deliberately save the form themselves.
        if (!target || target.value.length + starter.length + 2 > target.maxLength) { output.textContent = "There is not enough room to add the starter. Shorten your response first."; return; }
        target.value = target.value ? `${target.value}\n${starter}` : starter;
        target.dispatchEvent(new Event("input", { bubbles: true }));
        target.focus(); use.hidden = true;
      });
    }
    if (focus) focus.addEventListener("change", () => {
      starter = ""; if (use) use.hidden = true; output.textContent = "";
    });
    button.addEventListener("click", async () => {
      const current = getPolicy();
      if (!aiEnabled(current) || current.version !== policy.version || current.mode !== policy.mode) { block.remove(); return; }
      if (use) use.hidden = true;
      button.disabled = true; if (focus) focus.disabled = true; output.textContent = worksheet ? "Preparing a small starting point…" : "Preparing questions…";
      try {
        const result = await request({ field: worksheetHelpField(context, focus?.value || "starter"), version: policy.version }, controller.signal);
        if (controller.signal.aborted || getPolicy().version !== policy.version || getPolicy().mode !== policy.mode || !aiEnabled(getPolicy())) return;
        const suggestion = worksheet ? String(result.suggestion).replace(/([.!?])\s+(Starter:)/i, "$1\n$2") : result.suggestion;
        output.textContent = `${suggestion}\n\n${worksheet ? "AI coaching. Complete the blanks with actual information and review before saving." : "AI-generated prompts. Review before use. These do not change or save any student information."}`;
        starter = worksheet ? worksheetAnswerStarter(result.suggestion) : "";
        if (use) {
          use.textContent = "Use AI answer starter";
          if (!starter && guidance?.starter) {
            starter = worksheetAnswerStarter("Starter: " + guidance.starter);
            output.textContent += "\n\nThe AI did not return a usable blank starter. You can use the built-in starter instead.";
            use.textContent = "Use built-in answer starter";
          }
          use.hidden = !starter;
        }
      } catch (error) {
        if (!controller.signal.aborted) output.textContent = error.message;
      } finally { button.disabled = false; if (focus) focus.disabled = false; }
    });
  }
  return () => { controller.abort(); blocks.forEach((block) => block.remove()); };
}
