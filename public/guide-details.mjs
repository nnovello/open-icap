import { escapeHtml as e, printableResources, documentAudiences } from "./model.mjs";

// Application-authored guidance. Supplementary destinations are Colorado
// government .gov pages, reviewed November 20, 2026 (see research.html).
const workflowDetails = {
  plan: {
    summary: "More detail: turn interests into a next step",
    steps: [
      "Ask what the student enjoys, what they want to try and what matters to them after high school. Record their words or a clearly labeled paraphrase.",
      "Connect one possible pathway to courses, training or an experience the student can explore. An undecided student can choose an exploration goal.",
      "Agree on a manageable action, a staff owner and a check-in date. Revisit the goal when the student learns something new.",
    ],
    example: "An interested student could compare two healthcare roles, identify a useful course with their counselor and choose one question to ask a professional before the next check-in.",
  },
  review: {
    summary: "More detail: prepare for the annual conversation",
    steps: [
      "Look at the prior goal, course plan and last agreed action before meeting. Invite the student to explain what changed and what they still want to explore.",
      "Discuss course choices, pathway entry requirements, costs and access to experiences. Confirm local deadlines with the counselor or program contact.",
      "Record the date, participants, decisions and next action in Record review. Update the plan and identify any supporting records that need a new check.",
    ],
    example: "If a student changes direction from a four-year degree to a technical certificate, review the new program’s prerequisites and costs together, then record the agreed course-plan change and follow-up.",
  },
  documentation: {
    summary: "More detail: decide whether a record supports a component",
    steps: [
      "Read the component’s explanation and applicability for the student’s grade and portfolio year. Check its state, CDE or local source before deciding.",
      "Locate the actual work, reflection or staff record in an approved system. Confirm its date, custodian and connection to the component; a filename alone is not a review.",
      "Use Needs review while a record awaits checking. Mark Reviewed only after checking the current record, and explain the decision. Request an update when the connection is unclear.",
    ],
    example: "One course-planning conversation may support more than one component, but staff still need to explain how the record supports each decision. Missing work does not establish a Not applicable exception.",
  },
  followup: {
    summary: "More detail: make follow-up actionable",
    steps: [
      "Distinguish a missing record from a missing opportunity. Ask the staff owner whether the student needs help doing the activity, locating the evidence or both.",
      "Agree on who will help, what will happen and when to check back. Consider access needs such as scheduling, transportation, language or an accessible format.",
      "Review the next action with the student. Before exporting a summary, check the intended recipient, contents and district sharing process.",
    ],
    example: "If a career experience is delayed, arrange an accessible alternative with the student and staff owner, record the next check-in and review the reflection after the experience.",
  },
};

const resourceTopics = [
  {
    title: "Career exploration and course planning",
    guidance: "Use these during a planning conversation to compare a student’s interests with possible roles, education and course choices. Confirm admissions expectations and local course availability before changing the plan.",
    resources: [
      ["My Colorado Journey", "State of Colorado", "https://www.mycoloradojourney.gov/", "Explore Colorado industries, career roles, training needs and possible next steps."],
      ["Admissions eligibility", "Colorado Department of Higher Education", "https://highered.colorado.gov/admissions-eligibility", "Review college admission guidance; admission and high school graduation are separate decisions."],
      ["Concurrent and dual enrollment", "Colorado Department of Higher Education", "https://fafsa.highered.colorado.gov/concurrent-and-dual-enrollment", "Learn about earning college credit during high school, then ask the school counselor about local options and approval."],
    ],
  },
  {
    title: "Work-based learning and apprenticeships",
    guidance: "Help the student identify what they want to learn from a workplace experience, then discuss preparation and a reflection afterward. Apprenticeship is one possible pathway; confirm the program’s age, entry and participation requirements with its provider.",
    resources: [
      ["Apprenticeship for students and youth", "Apprenticeship Colorado · Department of Labor and Employment", "https://apprenticeship.colorado.gov/career-seekers/apprenticeship-for-students-youth", "Introduce students and families to registered apprenticeship and where to explore opportunities."],
      ["Apprenticeship for school districts", "Apprenticeship Colorado · Department of Labor and Employment", "https://apprenticeship.colorado.gov/partners/apprenticeship-for-school-districts", "Help staff understand registered apprenticeship and connect with partners."],
    ],
  },
  {
    title: "Paying for education and financial-aid practice",
    guidance: "Discuss the full cost of a pathway and where to get financial-aid help. For grade 12 portfolios from 2027–28 onward, the financial-aid practice component includes exposure to eligibility tools and net price calculators plus FAFSA or CASFA practice, subject to the documented exceptions. Practice and submitting an actual aid application are separate actions. Keep passwords, tax information and Social Security numbers out of ICAP notes.",
    resources: [
      ["Financial aid for students", "Colorado Department of Higher Education", "https://highered.colorado.gov/financial-aid-for-students", "Learn about aid types, education costs and sources of help."],
      ["College Opportunity Fund", "Colorado Department of Higher Education", "https://highered.colorado.gov/college-opportunity-fund-cof-stipend", "Explore the stipend, current eligibility, application and separate institutional authorization."],
      ["CASFA information and next steps", "Colorado Department of Higher Education", "https://highered.colorado.gov/colorado-application-for-state-financial-aid", "Use current aid terminology and identify questions for the financial-aid office."],
      ["CASFA eligibility and data security", "Colorado Department of Higher Education", "https://highered.colorado.gov/casfa-eligibility", "Check current CASFA eligibility guidance with a financial-aid professional before choosing an application."],
      ["Financial-aid practice law · HB25-1192", "Colorado General Assembly", "https://leg.colorado.gov/bills/hb25-1192", "Read the enacted-law summary, including the 2027–28 start and the practice exceptions."],
    ],
  },
  {
    title: "Accessible planning and postsecondary supports",
    guidance: "Ask what would make the next planning step accessible. Coordinate with the student and appropriate school staff, and identify a contact at the intended college when needed. ICAP notes can document the agreed next action without copying clinical or disability records.",
    resources: [
      ["Higher education services for students with disabilities", "Colorado Department of Higher Education", "https://highered.colorado.gov/students-with-disabilities", "Learn about postsecondary disability services and contacting an institution about available supports and accommodations."],
    ],
  },
  {
    title: "Protecting planning records",
    guidance: "Use approved school systems, record the custodian and share only through the district’s authorized process. Bring questions about retention, access or an incident to the district’s records or privacy lead.",
    resources: [
      ["Colorado data protection guidance", "Colorado Attorney General", "https://coag.gov/resources/data-protection-laws/", "Read general Colorado guidance on protecting and disposing of identifying information. Use the district’s student-records procedures for education-specific duties."],
    ],
  },
];

export function workflowDetail(key) {
  const detail = workflowDetails[key];
  return `<details class="guide-detail"><summary>${e(detail.summary)}</summary><div class="guide-detail-body"><ol>${detail.steps.map((step) => `<li>${e(step)}</li>`).join("")}</ol><p class="guide-example"><strong>Optional example:</strong> ${e(detail.example)}</p></div></details>`;
}

export function supplementaryResources() {
  return `<section class="panel panel-pad guide-resources" aria-labelledby="guide-resources-title"><h2 id="guide-resources-title">Go deeper with Colorado resources</h2><p>Expand a topic for practical guidance and supplementary resources. All links below lead to Colorado government .gov websites and open in a new tab.</p><div class="guide-resource-topics">${resourceTopics.map((topic) => `<details class="guide-detail"><summary>${e(topic.title)}</summary><div class="guide-detail-body"><p>${e(topic.guidance)}</p><ul class="guide-resource-list">${topic.resources.map(([title, agency, url, description]) => `<li><a href="${e(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${e(title)}<span class="sr-only"> (opens in a new tab)</span></a><span class="guide-resource-agency">${e(agency)} · ${e(new URL(url).hostname)}</span><p>${e(description)}</p></li>`).join("")}</ul></div></details>`).join("")}</div><p class="guide-resource-note">Resources checked November 30, 2026. Practical steps and examples are optional guidance, not additional statewide assignments. Confirm current program details with the agency and local procedures with your district ICAP lead. State rules and CDE source citations are available in Requirements.</p></section>`;
}
