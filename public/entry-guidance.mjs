// Authored application prompts, adapted from CDE sources; not CDE-approved
// responses, additional assignments, or evidence that an activity occurred.
export const entrySources = {
  rules: {
    title: "CDE ICAP rules · §§2.6, 3.01(1) and 3.6",
    url: "https://ed.cde.state.co.us/postsecondary/icap/icap-rules",
  },
  model: {
    title: "CDE ICAP model · opportunities and supports",
    url: "https://ed.cde.state.co.us/postsecondary/icap",
  },
  conversation: {
    title: "CDE Meaningful Career Conversations · background resource",
    url: "https://ed.cde.state.co.us/postsecondary/icap/icap-background/pwrplaybookmeaningfulcareerconversations",
  },
  sequence: {
    title: "CDE Scope and Sequence · possible objectives (prior resource)",
    url: "https://www.cde.state.co.us/postsecondary/scopesequenceobjectives",
  },
};

const actions = [
  "Explore a career interest",
  "Compare education or training options",
  "Review a course plan with a counselor",
  "Explore a registered apprenticeship",
  "Discuss financial-aid options with an advisor",
];

export const entryGuides = {
  goal: {
    hint: "Describe the student’s current direction after high school and the education or training they want to explore. Still exploring is a valid starting point.",
    example: "Explore electrical work after high school and compare registered apprenticeship training with a technical-college program.",
    sources: ["rules", "sequence"],
    prompts: [
      { label: "What work or future direction interests the student?", placeholder: "Electrical work, helping others, or a direction still being explored" },
      { label: "What education or training might support that direction?", placeholder: "An apprenticeship, a certificate, college, or options to explore" },
    ],
    compose: ([direction, pathway]) => `Direction after high school: ${direction}\nEducation or training to explore: ${pathway}`,
  },
  benchmark: {
    hint: "Choose a step toward that goal for this academic year, how progress will be shown and a target date. The details are local planning choices.",
    example: "By April, compare two training programs and discuss their entry requirements with the counselor; keep the comparison in the planning record.",
    sources: ["rules", "sequence"],
    prompts: [
      { label: "What will the student do this year?", placeholder: "Choose or describe an action, then add specifics", suggestions: actions },
      { label: "What will show progress?", placeholder: "A comparison, revised course plan or conversation record" },
      { label: "What is the agreed target date or term?", placeholder: "An actual date or term agreed with the student" },
    ],
    compose: ([action, evidence, date]) => `This year’s action: ${action}\nProgress will be shown by: ${evidence}\nTarget: ${date}`,
  },
  nextStep: {
    hint: "Record the next action agreed with the student, who will take it and when. Keep it small enough to act on.",
    example: "The student will bring questions about apprenticeship entry requirements to the next advising meeting in March.",
    sources: ["conversation", "sequence"],
    prompts: [
      { label: "What action was agreed?", placeholder: "Choose or describe an action, then add specifics", suggestions: actions },
      { label: "Who will take that action?", placeholder: "The student, advisor, or another agreed person" },
      { label: "When will it happen?", placeholder: "The agreed date or next meeting" },
    ],
    compose: ([action, owner, date]) => `Agreed action: ${action}\nResponsible person: ${owner}\nWhen: ${date}`,
  },
  studentVoice: {
    hint: "Record what the student actually shared about their interests, priorities or questions. Use quotation marks only for their exact words.",
    example: "A staff paraphrase might begin: The student described an interest in… and asked about…",
    questions: ["What matters to the student about life after high school?", "Which experiences or classes have shaped their interests?", "What do they want to explore or get help with next?"],
    sources: ["conversation"],
  },
  annualChanges: {
    hint: "Capture the conversation that took place: who participated, what changed or was reaffirmed, and course or planning decisions. Record agreed next steps below.",
    example: "An advising note can identify participants, explain a revised career interest and record how the course plan will be checked.",
    sources: ["model", "conversation"],
    prompts: [
      { label: "Who took part in this conversation?", placeholder: "Record actual participants; do not assume attendance" },
      { label: "What changed or was reaffirmed in the student’s plan?", placeholder: "Goals, training options, aid questions, or no change discussed" },
      { label: "What course or planning decisions were made?", placeholder: "Describe actual decisions and any follow-up needed" },
    ],
    compose: ([participants, changes, decisions]) => `Participants: ${participants}\nPlan update: ${changes}\nCourse / planning decisions: ${decisions}`,
  },
  tierReason: {
    hint: "Explain the planning need or opportunity and why the chosen level of support fits. Base this on a staff conversation, not a missing-record percentage.",
    example: "If agreed, explain why additional advising would help compare training routes, who will provide it and when the team will review it.",
    sources: ["model"],
    questions: ["What opportunity or planning need did staff and the student identify?", "What support is agreed, and why does this level fit?", "What will staff check at the next review?"],
  },
  tierStudentInput: {
    hint: "Record the student's perspective and who participated. If student input is pending, explain why and how staff will follow up. Students can request support or a review; authorized staff approve the decision.",
    example: "Record an actual request for more advising, a preference about how support is delivered, or a plan to invite the student to the next conversation.",
    sources: ["model", "conversation"],
    questions: ["What support did the student request or find helpful?", "Who participated in this decision?", "If input is pending, who will follow up and when?"],
  },
  progress: {
    hint: "Distinguish a planned service from one actually delivered. Describe what happened, progress observed and the next action.",
    example: "For a planned advising meeting, identify its purpose and review date. After it occurs, record the actual conversation and next action.",
    sources: ["model"],
    questions: ["What was planned or delivered, and when?", "What progress or access to an opportunity was observed?", "What should happen next, and who will follow up?"],
  },
  connection: {
    hint: "Explain how this specific course or workplace opportunity supports the student’s education or career goal after high school.",
    example: "Describe how the skills practiced during the opportunity relate to a career the student is exploring and what training they want to investigate next.",
    sources: ["rules"],
    questions: ["Which student goal does this opportunity connect to?", "What skills or career knowledge does the experience develop?", "What did the student learn, or what do they plan to explore?"],
  },
};

export function evidenceEntryGuide(requirement, guide) {
  return {
    hint: `Explain the actual record or documentation gap for “${guide.title}”. Name the detail that supports your decision. Participation, student reflection and a documentation review are separate facts. A missing record alone does not make a component not applicable.`,
    example: guide.example,
    exampleLabel: "Possible supporting record",
    sources: [],
    // Cites the same authority as the existing component review, including
    // effective-dated or conditional items rather than claiming all are CDE rules.
    requirement,
    checks: guide.checks,
    prompts: [
      { label: "What record did you check, or what is currently missing?", placeholder: "Describe only the actual record or current situation" },
      { label: "How does it address this component, or why does it not apply?", placeholder: "Use the checks above and the student’s actual circumstances" },
      { label: "What follow-up is needed, if any?", placeholder: "Record an action and owner, or state that none is needed" },
    ],
    compose: ([record, connection, followup]) => `Record / current situation: ${record}\nConnection or applicability: ${connection}\nFollow-up: ${followup}`,
  };
}
