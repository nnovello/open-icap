export const TODAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Denver",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const startYear =
  Number(TODAY.slice(0, 4)) - (Number(TODAY.slice(5, 7)) < 7 ? 1 : 0);
export const YEAR = `${startYear}–${String(startYear + 1).slice(-2)}`;
export const RULE_URL =
  "https://ed.cde.state.co.us/postsecondary/icap/icap-rules";
export const requirements = [
  [
    "career",
    "Career exploration & goals",
    "3.01(1)",
    "I",
    "Written goal, yearly benchmarks, interest exploration and anticipated studies.",
  ],
  [
    "academic",
    "Academic progress",
    "3.01(2)",
    "A",
    "Courses, credit recovery, remediation and concurrent enrollment credits.",
  ],
  [
    "arts",
    "Visual & performing arts",
    "3.01(3)",
    "A",
    "Participation and grades in visual and performing arts.",
  ],
  [
    "sequence",
    "Intentional course sequence",
    "3.01(4)",
    "A",
    "A course sequence connected to the postsecondary goal.",
  ],
  [
    "assessment",
    "Assessments & interventions",
    "3.01(5), (11)",
    "A",
    "Relevant scores and intervention progress; placement components depend on district practice.",
  ],
  [
    "experience",
    "Contextual & service learning",
    "3.01(6)",
    "C",
    "Plans and experiences where applicable.",
  ],
  [
    "applications",
    "Applications & resume",
    "3.01(7)",
    "P",
    "College or alternative applications and resume as prepared and submitted.",
  ],
  [
    "studies",
    "Postsecondary studies",
    "3.01(8)",
    "P",
    "Postsecondary studies as the student progresses through high school.",
  ],
  [
    "aid",
    "Financial aid progress",
    "3.01(9)",
    "P",
    "Progress toward scholarships, work-study, grants and loans.",
  ],
  [
    "financial",
    "Financial understanding",
    "3.01(10)",
    "P",
    "Understanding the financial impact of postsecondary education.",
  ],
  [
    "apprentice",
    "Registered apprenticeship exploration",
    "3.01(12)",
    "C",
    "Assistance exploring registered apprenticeships with the student and family.",
  ],
  [
    "awareness",
    "Aid awareness & requested help",
    "3.4",
    "P",
    "Student and parent awareness of FAFSA/CASFA importance; help when requested.",
  ],
  [
    "pathways",
    "Written pathway & enrollment information",
    "C.R.S. 22-32-109(1)(oo)(III)",
    "C",
    "Written family information and student explanation: concurrent enrollment, career and teaching pathways, military options and financial aid; requested planning assistance.",
  ],
  [
    "access",
    "Portfolio access & transfer",
    "2.6, 3.2, 3.02(1)",
    "P",
    "Written access information, evidence locations and transferable records.",
  ],
  [
    "annual",
    "Annual plan review",
    "CDE guidance",
    "I",
    "Dated annual review with participant, goal changes and next steps.",
  ],
  [
    "aidPractice",
    "Graduation-year financial-aid practice",
    "HB25-1192 · 2027–28",
    "P",
    "Aid eligibility tools, net-price calculators and FAFSA/CASFA practice, or an affirmative decline / staff infeasibility exception.",
  ],
  [
    "wbl",
    "Work-based learning documentation",
    "3.6",
    "C",
    "When a school counts a work-based learning course toward state school funding, record the student’s name, term, updated date, course or opportunity and connection to education or career goals after high school.",
  ],
].map(([id, title, cite, domain, description]) => ({
  id,
  title,
  cite,
  domain,
  description,
  conditional: [
    "assessment",
    "experience",
    "applications",
    "wbl",
    "aidPractice",
  ].includes(id),
  starts: id === "aidPractice" ? 2027 : 0,
  grade: id === "aidPractice" ? 12 : 0,
  kind:
    id === "annual"
      ? "Guidance"
      : ["pathways", "aidPractice"].includes(id)
        ? "State statute"
        : "State rule",
}));
export const domains = {
  I: "Individual development",
  C: "Career exploration",
  A: "Academic planning",
  P: "Postsecondary preparedness",
};
export const staff = [
  "Jordan Ellis",
  "Morgan Chen",
  "Alex Rivera",
  "Sam Patel",
];
export const schools = [
  "Aspen Ridge High",
  "Mesa Valley High",
  "Summit Creek High",
];
// Entirely fictional names, informed by the region's diversity. Name order is
// interleaved; no race/ethnicity labels are inferred or stored in demo records.
export const DEMO_DISTRICT = "Front Range Demo School District";
const names = [
  "Amelia Torres",
  "Noah Bennett",
  "Sofía Martínez",
  "Liam Parker",
  "Isabella Chen",
  "Elijah Brooks",
  "Mía González",
  "Mateo García",
  "Ava Williams",
  "Oliver Kim",
  "Charlotte Davis",
  "Lucas Hernández",
  "Harper Wilson",
  "Ethan Nguyễn",
  "Evelyn Moore",
  "James Robinson",
  "Valentina López",
  "Benjamin Lee",
  "Camila Rodríguez",
  "Henry White",
  "Lucía Hernández-Green",
  "Theodore Clark",
  "Emilia Ramírez",
  "Jack Walker",
  "Daniela Sánchez",
  "Levi Allen",
  "Victoria Young",
  "Sebastián Morales",
  "Grace Wright",
  "Diego Pérez",
  "Chloe Hill",
  "Owen Scott",
  "Elena Flores",
  "Gabriel Adams",
  "Riley Baker",
  "Julián Vargas",
  "Zoey Carter",
  "Leo Mitchell",
  "Isabel Ortega",
  "Isaac Roberts",
  "Hannah Turner",
  "Ezra Phillips",
  "Layla Campbell",
  "Hudson Evans",
  "Ellie Edwards",
  "Caleb Collins",
  "Stella Stewart",
  "Adrián Mendoza",
  "José Luis Castillo",
  "Mariana Ruiz",
  "Andrés Navarro",
  "Abigail Thompson",
  "Carlos Domínguez",
  "Penelope Reed",
  "Ximena Cruz",
  "Mason Foster",
  "Ángel Reyes",
  "Emily Cooper",
  "Nicolás Herrera",
  "Wyatt Morgan",
  "Natalia Vega",
  "Claire Sullivan",
  "Gael Soto",
  "Jackson Hayes",
  "Alejandra Aguilar",
  "Sadie Peterson",
  "Fernando Delgado",
  "Nathan Price",
  "Paola Vázquez",
  "Audrey Sanders",
  "Dante Jiménez",
  "Lucy Griffin",
  "Renata Salazar",
  "Blake Russell",
  "Emiliano Ramos",
  "Caroline Bell",
  "Alondra Ríos",
  "Landon Ward",
  "Jesús Ibarra",
  "Peyton Murphy",
  "Ana Sofía Chávez",
  "David Nguyễn",
  "Esteban Medina",
  "Mei Lin Tran",
  "Carolina Fuentes",
  "Aarav Shah",
  "Santiago Gutiérrez",
  "Anika Patel",
  "Itzel Espinoza",
  "Minh Phạm",
  "Jada Washington",
  "Malik Johnson",
  "Amara Williams",
  "Anthony Torres-Scott",
  "Olivia García-Martin",
  "Aiden Begay",
  "Noelle Sanchez-Lee",
  "Elias Martínez-Jones",
  "Rosa Fernández",
  "Juan Pablo Acosta",
];

export function fixtures() {
  return names.map((name, i) => ({
    id: `s${i + 1}`,
    name,
    school: schools[i % 3],
    grade: 9 + (i % 4),
    owner: staff[i % 4],
    year: "2026–27",
    version: 1,
    goal: [
      "Explore nursing and a community-college pathway",
      "Pursue engineering through college and applied learning",
      "Compare skilled trades and registered apprenticeships",
      "Prepare for a business degree and local work experience",
    ][i % 4],
    benchmark:
      "Review course choices and compare two pathway options by spring.",
    tier: 1 + (i % 3),
    tierReason: [
      "Universal annual advising",
      "Small-group pathway and financial planning",
      "Individualized advising and coordinated opportunities",
    ][i % 3],
    tierReview: "2026-12-01",
    annualDate: i % 4 === 0 ? "" : "2026-10-21",
    annualChanges:
      i % 4 === 0 ? "" : "Updated goal and discussed next-year course choices.",
    studentVoice: "I want to understand the steps and costs of my next option.",
    nextStep:
      "Compare two programs and review the course plan with my advisor.",
    reviews: Object.fromEntries(
      requirements.map((r, j) => {
        let state = (i * 7 + j * 3) % 11;
        let status = state < 7 ? "reviewed" : state < 9 ? "pending" : "missing";
        if (r.id === "wbl" && i % 3 !== 0) status = "not_applicable";
        if (r.id === "wbl" && i % 3 === 0 && i % 2 === 0) status = "pending";
        if (r.id === "annual") status = i % 4 === 0 ? "missing" : "reviewed";
        return [
          r.id,
          {
            status,
            reference:
              status === "missing"
                ? ""
                : `${r.id === "academic" ? "SIS course record" : "Counseling portfolio"} / ${r.title}`,
            custodian: staff[i % 4],
            date: status === "missing" ? "" : "2026-10-21",
            reviewer: status === "reviewed" ? "Jordan Ellis" : "",
            reason:
              status === "not_applicable"
                ? "No work-based learning course submitted for funding this year."
                : "",
            revision: 1,
            reviewedRevision: status === "reviewed" ? 1 : 0,
          },
        ];
      }),
    ),
    supports:
      i % 3 === 0
        ? []
        : [
            {
              id: `p${i}`,
              domain: i % 2 ? "P" : "A",
              tier: 1 + (i % 3),
              title:
                i % 2
                  ? "Financial planning small group"
                  : "Course planning check-in",
              owner: staff[i % 4],
              due: "2026-11-24",
              status: "Active",
              progress:
                "Initial conversation completed; next review scheduled.",
            },
          ],
    wbl:
      i % 3 === 0
        ? {
            term: "Fall 2026",
            updated: "2026-10-20",
            opportunity: "Community health job shadow",
            connection:
              i % 2 ? "Explore nursing and compare training routes." : "",
            funding: true,
          }
        : null,
  }));
}
export function applicableRequirements(s) {
  return requirements.filter(
    (r) =>
      (!r.starts || Number(s.year.slice(0, 4)) >= r.starts) &&
      (!r.grade || s.grade === r.grade),
  );
}
export function currentStatus(r) {
  return r?.status === "reviewed" && r.reviewedRevision !== r.revision
    ? "pending"
    : r?.status || "missing";
}
export function coverage(s) {
  let total = 0,
    done = 0,
    pending = 0,
    missing = 0,
    excluded = 0;
  for (const r of applicableRequirements(s)) {
    const v = currentStatus(s.reviews[r.id]);
    if (v === "not_applicable") {
      excluded++;
      continue;
    }
    total++;
    if (v === "reviewed") done++;
    else if (v === "pending") pending++;
    else missing++;
  }
  return {
    total,
    done,
    pending,
    missing,
    excluded,
    pct: total ? Math.round((done / total) * 100) : 0,
  };
}
// ISO calendar dates sort chronologically. Undated work always follows dated work.
export function compareDueDates(a, b) {
  return a && b ? a.localeCompare(b) : a ? -1 : b ? 1 : 0;
}
export function nextDue(student, requirementId = null) {
  const dates = [];
  const add = (date, label) => {
    if (date) dates.push({ date, label });
  };
  add(student.tierReview, "Tier check-in");
  for (const support of student.supports || []) {
    if (["Planned", "Active"].includes(support.status))
      add(support.due, "Support check-in");
  }
  for (const requirement of applicableRequirements(student)) {
    if (requirementId && requirement.id !== requirementId) continue;
    const review = student.reviews[requirement.id];
    if (["missing", "pending"].includes(currentStatus(review)))
      add(review?.due, "Requirement completion");
  }
  return dates.sort((a, b) => compareDueDates(a.date, b.date))[0] || null;
}
export function studentsByNextDue(list) {
  return list.map((student) => ({ student, due: nextDue(student)?.date }))
    .sort((a, b) => compareDueDates(a.due, b.due))
    .map(({ student }) => student);
}
export function workload(list) {
  return list.flatMap((s) =>
    applicableRequirements(s)
      .filter((r) =>
        ["pending", "missing"].includes(currentStatus(s.reviews[r.id])),
      )
      .map((r) => ({
        student: s,
        requirement: r,
        status: currentStatus(s.reviews[r.id]),
      })),
  );
}
export function blankReadiness() {
  return {
    rwc: { option: "", status: "Planned", date: "", reference: "" },
    math: { option: "", status: "Planned", date: "", reference: "" },
  };
}
export function rollPortfolio(student, newYear) {
  const s = structuredClone(student);
  s.year = newYear;
  s.annualDate = "";
  s.annualChanges = "";
  s.wbl = null;
  for (const r of requirements) {
    const v = s.reviews[r.id];
    v.status = v.reference ? "pending" : "missing";
    v.reviewer = "";
    v.due = "";
    v.revision++;
    v.reviewedRevision = 0;
  }
  Object.assign(s.reviews.annual, {
    status: "missing",
    reference: "",
    date: "",
    reason: "",
  });
  Object.assign(s.reviews.wbl, {
    status: "missing",
    reference: "",
    date: "",
    reason: "",
  });
  if (s.readiness)
    for (const v of Object.values(s.readiness)) v.status = "Planned";
  return s;
}
export function emptyStudent({ name, school, grade, owner, id }) {
  return {
    id,
    name,
    school,
    grade: Number(grade),
    owner,
    year: "2026–27",
    version: 1,
    readiness: blankReadiness(),
    goal: "",
    benchmark: "",
    tier: 1,
    tierReason: "Universal planning access",
    tierReview: "",
    annualDate: "",
    annualChanges: "",
    studentVoice: "",
    nextStep: "",
    reviews: Object.fromEntries(
      requirements.map((r) => [
        r.id,
        {
          status: "missing",
          reference: "",
          custodian: owner,
          date: "",
          reviewer: "",
          reason: "",
          revision: 1,
          reviewedRevision: 0,
        },
      ]),
    ),
    supports: [],
    wbl: null,
  };
}
export function escapeHtml(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
export function exportStudent(
  s,
  { audience = "student", recipient = "", purpose = "", basis = "" } = {},
) {
  const e = escapeHtml;
  const common = {
    name: s.name,
    grade: s.grade,
    school: s.school,
    year: s.year,
    goal: s.goal,
    benchmark: s.benchmark,
    studentVoice: s.studentVoice,
    nextStep: s.nextStep,
    annualDate: s.annualDate,
    annualChanges: s.annualChanges,
  };
  let html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${e(s.name)} · ICAP summary</title><style>body{font:16px/1.6 system-ui;max-width:820px;margin:50px auto;padding:24px;color:#1c2e49}h1{font-size:32px}h2{margin-top:30px}td,th{text-align:left;padding:10px;border-bottom:1px solid #ddd}small{color:#53657c}@media print{body{margin:0}}</style><small>OPEN ICAP · ${e(s.year)} · ${audience === "student" ? "STUDENT PLANNING SUMMARY" : "PORTFOLIO TRANSFER INDEX"}</small><h1>${e(s.name)}</h1><p>${e(s.school)} · Grade ${s.grade}</p><h2>Where I want to go</h2><p>${e(s.goal || "Discuss your next goal with your advisor.")}</p><h2>My next benchmark</h2><p>${e(s.benchmark || "Set a benchmark with your advisor.")}</p><h2>My perspective</h2><p>${e(s.studentVoice || "Ready to add during your next conversation.")}</p><h2>My next step</h2><p>${e(s.nextStep || "Schedule a planning conversation.")}</p><p>School contact: ${e(s.owner)}</p><h2>Latest annual review</h2><p>${e(s.annualDate || "Not recorded")} · ${e(s.annualChanges)}</p>`;
  if (audience === "transfer") {
    html += `<h2>Evidence location index</h2><p>This index must travel with the approved evidence or access arrangements; it is not a complete portfolio by itself.</p><table><tr><th>Component</th><th>Location / custodian</th><th>Review</th></tr>${requirements.map((r) => `<tr><td>${e(r.title)} (§${e(r.cite)})</td><td>${e(s.reviews[r.id].reference)}<br>${e(s.reviews[r.id].custodian)}</td><td>${e(currentStatus(s.reviews[r.id]))}</td></tr>`).join("")}</table><h2>Transfer controls</h2><p>Recipient: ${e(recipient)}<br>Purpose: ${e(purpose)}<br>Basis recorded: ${e(basis)}</p>`;
  }
  if (s.readiness) {
    html += `<h2>Graduation demonstrations</h2><p>Reading, Writing and Communicating: ${e(s.readiness.rwc.option || "Planning in progress")} · ${e(s.readiness.rwc.status)}<br>Mathematics: ${e(s.readiness.math.option || "Planning in progress")} · ${e(s.readiness.math.status)}</p>`;
  }
  html +=
    "<p><small>Prepared by school staff. This summary supports planning; it is not a diploma, readiness certification or funding determination. Ask the school how to access or correct the underlying education record.</small></p></html>";
  return { html, data: common };
}
