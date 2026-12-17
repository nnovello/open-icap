import { activityResource, isCustomWorksheetRef } from "./school-worksheet-policy.mjs";
import { resourceCatalog, findResource } from "./resource-catalog.mjs";
import { renderWorksheetBody } from "./worksheet-document.mjs";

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
// Invented schools shared by the Try It roster, filters and staff affiliations.
export const schools = [
  "Moonberry High",
  "Cloudwhistle High",
  "Sunpetal High",
];
// Entirely fictional names, informed by the region's diversity. Name order is
// interleaved; no race/ethnicity labels are inferred or stored in demo records.
export const DEMO_DISTRICT = "Colorful Colorado Schools";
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
  // Roll demo deadlines with today's district date, including across DST/year boundaries.
  const dueIn = (days) => {
    const date = new Date(`${TODAY}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };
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
    tierReview: dueIn(21 + (i % 14)),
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
              due: dueIn(i === 1 ? -7 : 3 + (i % 14)),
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
  s.learningActivities = [];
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
    tierStudentInput: "",
    tierReviewedAt: "",
    tierReviewedBy: "",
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
    learningActivities: [],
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
// Audience is derived from document content, never a caller-provided label.
export const documentAudiences = Object.freeze({
  student: "For Review With Students",
  staff: "School Staff Use Only — Do NOT Show to Students",
  transfer: "Receiving School Staff Use Only — Do NOT Show to Students",
});

// Current templates are selected from a versioned, source-backed catalog.
export const printableResources = resourceCatalog;

export function documentPage(title, audience, body, { year = "", prepared = TODAY } = {}) {
  const e = escapeHtml;
  const label = documentAudiences[audience];
  if (!label) throw Error("Choose a supported document audience.");
  const worksheetDocument = body.includes('class="worksheet"') && !body.includes('class="document-section"');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)}</title><style>
    *{box-sizing:border-box}body{font:11pt/1.5 system-ui,sans-serif;max-width:760px;margin:24px auto;padding:20px;color:#17202a;background:white}h1{font-size:22pt;line-height:1.2}h2{font-size:15pt;margin-top:24px;break-after:avoid}p{white-space:pre-wrap;overflow-wrap:anywhere}small{font-size:9pt}.audience{border:2px solid #17202a;padding:10px;font-weight:750;font-size:11pt}.metadata{font-size:9pt}.answer{min-height:72px;border-bottom:1px solid #777;margin-bottom:22px;padding:8px 0}.answer p{margin:0}.document-section{break-before:page}.document-section:first-of-type{break-before:auto}table{width:100%;border-collapse:collapse}td,th{text-align:left;vertical-align:top;padding:8px;border:1px solid #aaa;overflow-wrap:anywhere}thead{display:table-header-group}tr{break-inside:avoid}.print-footer{display:none}.print-page-frame{width:100%;border-collapse:collapse;border-spacing:0}.print-page-frame>thead>tr>td,.print-page-frame>tbody>tr>td,.print-page-frame>tfoot>tr>td{border:0;padding:0}.print-page-frame>tbody>tr{break-inside:auto}.print-page-frame>thead{display:table-header-group}.print-page-frame>tfoot{display:table-footer-group}.worksheet-document h1{font-size:17pt;margin:10px 0}.worksheet-document .audience{font-size:9pt;padding:7px}.worksheet-document .metadata{font-size:8pt;margin:6px 0}.worksheet-document .print-page-frame>tbody>tr>td>p{font-size:9pt;margin:6px 0}.worksheet-document .worksheet-question{margin:10px 0}
    .worksheet{font-size:10.5pt;line-height:1.38}.worksheet-purpose{font-weight:650;margin-bottom:7px}.worksheet-instructions,.worksheet-date{font-size:9pt;margin:7px 0}.worksheet-reading{padding:8px 10px;border:1px solid #aaa;background:#f5f7f7;font-size:9pt;margin:9px 0}.worksheet-question{margin:12px 0;break-inside:avoid}.worksheet-question h2{font-size:10.5pt;margin:0 0 4px}.worksheet-hint{font-size:9pt;margin:0 0 6px;color:#3b4650}.worksheet-answer{min-height:82px;border:1px solid #aaa;border-radius:3px;padding:8px;background:repeating-linear-gradient(white,white 23px,#e6e6e6 24px);overflow-wrap:anywhere}.worksheet-answer p{margin:0;background:white;white-space:pre-wrap}.worksheet-context{font-size:9pt;padding:7px;border-left:2px solid #777;margin:6px 0}.worksheet-sources{font-size:8pt;border-top:1px solid #888;padding-top:7px;margin-top:14px;break-inside:avoid}.worksheet-sources p{margin:4px 0}.worksheet-sources a{color:inherit}
    .worksheet-guidance{font-size:8.5pt;line-height:1.25;margin:2px 0 4px}.worksheet-guidance p{margin:2px 0;white-space:normal}.worksheet-example{color:#33434d}.worksheet[data-question-count="2"] .worksheet-answer{min-height:120px}.worksheet[data-question-count="4"] .worksheet-answer{min-height:54px}.worksheet[data-question-count="5"] .worksheet-answer,.worksheet[data-question-count="6"] .worksheet-answer,.worksheet[data-question-count="7"] .worksheet-answer,.worksheet[data-question-count="8"] .worksheet-answer{min-height:46px}.worksheet[data-question-count="4"] .worksheet-question,.worksheet[data-question-count="5"] .worksheet-question{margin:8px 0}.worksheet[data-question-count="5"] .worksheet-question h2{font-size:10.5pt}.worksheet[data-question-count="5"] .worksheet-guidance{font-size:8pt}
    .worksheet-document:has(.worksheet[data-question-count="5"]) h1{margin:6px 0}.worksheet[data-question-count="5"] .worksheet-answer{min-height:40px}.worksheet[data-question-count="5"] .worksheet-question{margin:4px 0}.worksheet[data-question-count="5"] .worksheet-reading{padding:5px 8px;margin:6px 0}.worksheet[data-question-count="5"] .worksheet-sources{margin-top:8px;padding-top:5px}
    .worksheet-document:has([data-conversation]) h1{font-size:19pt;margin:6pt 0}
    .worksheet-document:has([data-conversation]) .metadata{margin:5pt 0 0}
    .worksheet[data-conversation]{font:11pt/1.26 Arial,sans-serif;color:#15314b}
    [data-conversation] p{margin:5pt 0}
    [data-conversation] .paper-meta,[data-conversation] .paper-note{font-size:9pt;color:#135f59}
    [data-conversation] .compare{display:flex;gap:9pt;margin:6pt 0}
    [data-conversation] .compare div{flex:1;font-size:10pt;border:1px solid #859993;border-radius:4pt;padding:6pt}
    [data-conversation] .worksheet-question{margin:9pt 0 0}
    [data-conversation] .worksheet-question h2{font-size:11pt;margin:0}
    [data-conversation] .cue{font-size:9pt;color:#344751;margin:2pt 0}
    [data-conversation] .worksheet-answer{border:0;border-radius:0;border-bottom:1px solid #869899;min-height:46pt;position:relative;background:none}
    [data-conversation] .worksheet-answer:before{position:absolute;content:"";top:50%;width:100%;left:0;border-bottom:.5pt solid #a5b6b9}
    [data-conversation] .agreed{border:1pt solid #106760;padding:7pt;border-radius:4pt}
    [data-conversation] .agreed h2{color:#106760}
    [data-conversation] .agreed .worksheet-answer{min-height:24pt}
    [data-conversation] .agreed .worksheet-answer:before{display:none}
    [data-conversation] .worksheet-sources{border:none;margin:4pt 0;padding:0}
    @page{size:letter;margin:12mm 14mm 14mm}@media print{body{margin:0;padding:0;max-width:none;color:#000}.print-footer{display:block;border-top:1px solid #000;margin-top:3mm;padding:2mm 0;font-size:8pt;font-weight:700;white-space:normal}a{color:#000;text-decoration:underline}.document-section>.audience{display:none}.document-section:has(.worksheet)>h2{font-size:14pt;margin:10px 0}.document-section:has(.worksheet)>p{font-size:9pt;margin:6px 0}}
    </style></head><body class="${worksheetDocument ? "worksheet-document" : ""}"><table class="print-page-frame"><thead><tr><td><div class="audience">${e(label)}</div></td></tr></thead><tbody><tr><td><p class="metadata">OPEN ICAP${year ? ` · ${e(year)}` : ""} · Prepared ${e(prepared)}</p><h1>${e(title)}</h1>${body}</td></tr></tbody><tfoot><tr><td><footer class="print-footer">${e(label)} · OPEN ICAP${year ? ` · ${e(year)}` : ""}</footer></td></tr></tfoot></table></body></html>`;
}

function resourceBody(resource, values = {}, mode = "blank", activity = null) {
  return renderWorksheetBody(resource, { context: values, mode, date: activity?.date || "", answers: activity && (activity.shareResponses || resource.audience === "staff") ? activity.responses : {} });
}

export function exportResource(resourceId, resourceVersion = "") {
  const resource = findResource(resourceId, resourceVersion);
  if (!resource) throw Error("Choose an available ICAP resource.");
  return { html: documentPage(resource.title, resource.audience, resourceBody(resource)), audienceLabel: documentAudiences[resource.audience] };
}

export function validateDocumentOptions({ audience = "student", documentType = "plan", mode = "completed", resourceId = "annual-reflection", resourceVersion = "", activityId = "" } = {}) {
  if (!["student", "staff", "transfer", "record"].includes(audience) || !["plan", "annual", "resource", "packet"].includes(documentType) || !["blank", "completed"].includes(mode)) throw Error("Choose a supported document and version.");
  if (["transfer", "record"].includes(audience) && (documentType !== "plan" || mode !== "completed")) throw Error("Transfer and full-record exports use their own document format.");
  if (typeof resourceVersion !== "string" || typeof activityId !== "string" || activityId.length > 80) throw Error("Choose a valid worksheet version and record.");
  if (audience === "student" && ["resource", "packet"].includes(documentType)) {
    // The Worker validates options before loading the authorized portfolio.
    // A custom reference still needs its matching saved record in exportStudent.
    const custom = isCustomWorksheetRef(resourceId, resourceVersion) && /^[A-Za-z0-9_-]+$/.test(activityId);
    if (!custom && findResource(resourceId, resourceVersion)?.audience !== "student") throw Error("Choose a resource intended for review with students.");
  }
  if (audience === "staff" && (documentType !== "resource" || findResource(resourceId, resourceVersion)?.audience !== "staff")) throw Error("Choose a staff worksheet for a staff document.");
  return { audience, documentType, mode, resourceId, resourceVersion, activityId };
}

export function exportStudent(s, options = {}) {
  const { audience, documentType, mode, resourceId, resourceVersion, activityId } = validateDocumentOptions(options);
  if (audience === "record") throw Error("Full records require the authenticated staff-review export.");
  const { recipient = "", purpose = "", basis = "" } = options;
  const e = escapeHtml;
  const common = Object.fromEntries(["name", "grade", "school", "year", "goal", "benchmark", "studentVoice", "nextStep", "annualDate", "annualChanges"].map((key) => [key, s[key]]));
  const identity = documentType === "resource" ? `<p>${e(s.name)} · ${e(s.school)} · Grade ${e(s.grade)} · ${e(s.year)} · School contact: ${e(s.owner)}</p>` : `<p>${e(s.name)} · ${e(s.school)} · Grade ${e(s.grade)} · ${e(s.year)}</p><p>School contact: ${e(s.owner)}</p>`;
  const response = (heading, value, fallback) => `<h2>${heading}</h2>${mode === "blank" ? '<div class="answer"></div>' : `<p>${e(value || fallback)}</p>`}`;
  const plan = response("Where I want to go", common.goal, "Discuss your next goal with your advisor.") + response("My next benchmark", common.benchmark, "Set a benchmark with your advisor.") + response("My perspective", common.studentVoice, "Ready to add during your next conversation.") + response("My next step", common.nextStep, "Schedule a planning conversation.");
  const annual = response("Review date", common.annualDate, "Not recorded") + response("Participants, progress, goal changes and course decisions", common.annualChanges, "Ready to discuss during the annual review.") + response("Agreed next step", common.nextStep, "Agree on a next step together.");
  const activity = activityId ? (s.learningActivities || []).find((item) => item.id === activityId) : null;
  const resource = activity ? activityResource(activity) : findResource(resourceId, resourceVersion);
  if (activityId && (!activity || activity.resourceId !== resourceId || (resourceVersion && activity.resourceVersion !== resourceVersion) || audience !== resource?.audience || !["resource", "packet"].includes(documentType))) throw Error("Choose a worksheet recorded in this student’s portfolio.");
  if (["resource", "packet"].includes(documentType) && (resource?.audience !== audience || (audience === "student" && activity && mode === "completed" && activity.shareResponses !== true))) throw Error("Review and approve this worksheet’s responses for a student handout, or choose a blank worksheet.");
  const titles = { plan: "Student planning summary", annual: "Annual review", resource: resource?.title, packet: "Student meeting packet" };
  let title = audience === "transfer" ? "Portfolio transfer index" : titles[documentType];
  if (mode === "blank") title += " · Blank worksheet";
  const graduation = mode === "completed" && s.readiness ? `<h2>Graduation demonstrations</h2><p>Reading, Writing and Communicating: ${e(s.readiness.rwc?.option || "Planning in progress")} · ${e(s.readiness.rwc?.status || "Planned")}<br>Mathematics: ${e(s.readiness.math?.option || "Planning in progress")} · ${e(s.readiness.math?.status || "Planned")}</p>` : "";
  const worksheetIdentity = `<p>${e(s.name)} · ${e(s.school)} · Grade ${e(s.grade)} · ${e(s.year)} · School contact: ${e(s.owner)}</p>`;
  const section = (heading, body) => `<section class="document-section"><div class="audience">${e(documentAudiences.student)}</div><h2>${e(heading)}</h2>${body.includes('class="worksheet"') ? worksheetIdentity : identity}${body}</section>`;
  let body = identity;
  if (documentType === "packet") body = section("Student plan", plan + graduation) + section("Annual review", annual) + section(resource.title, resourceBody(resource, common, mode, activity));
  else if (documentType === "annual") body += annual;
  else if (documentType === "resource") body += resourceBody(resource, common, mode, activity);
  else body += plan + response("Latest annual review", `${common.annualDate || "Not recorded"}${common.annualChanges ? " · " + common.annualChanges : ""}`, "Not recorded");
  if (documentType === "plan") body += graduation;
  if (audience === "transfer") {
    body += `<h2>Evidence location index</h2><p>This index must travel with the approved evidence or access arrangements; it is not a complete portfolio by itself.</p><table><thead><tr><th>Component</th><th>Location / custodian</th><th>Review</th></tr></thead><tbody>${requirements.map((r) => `<tr><td>${e(r.title)} (§${e(r.cite)})</td><td>${e(s.reviews[r.id].reference)}<br>${e(s.reviews[r.id].custodian)}</td><td>${e(currentStatus(s.reviews[r.id]))}</td></tr>`).join("")}</tbody></table><h2>Transfer controls</h2><p>Recipient: ${e(recipient)}<br>Purpose: ${e(purpose)}<br>Basis recorded: ${e(basis)}</p>`;
  }
  body += documentType === "resource" ? "<p><small>Prepared by school staff. Ask your school about record access or corrections.</small></p>" : "<p><small>Prepared by school staff. This document supports planning; it is not a diploma, readiness certification or funding determination. Ask the school how to access or correct the underlying education record.</small></p>";
  const audienceLabel = documentAudiences[audience];
  return { html: documentPage(title, audience, body, { year: s.year }), data: common, audienceLabel };
}
