import { requirements, coverage, applicableRequirements, currentStatus } from "./model.mjs";
import { requirementGuides } from "./guidance.mjs";

const searchNormalize = (text) => String(text).normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
const searchWords = (text) => searchNormalize(text).match(/[\p{L}\p{N}]+/gu) || [];
const searchContains = (text, value) => {
  const needle = searchWords(value).join(" ");
  return needle && (` ${searchWords(text).join(" ")} `).includes(` ${needle} `);
};
const SEARCH_TOPICS = Object.freeze({
  overview: "Explain the ICAP planning workflow and the application's capabilities.",
  tier: "Explain the recorded support-tier distribution. Tiers describe support planning, not diagnoses or achievement. Authorized staff approve tier reviews with student input, a rationale and a next review date. AI cannot assign or change tiers; missing records and overdue tasks prompt follow-up.",
  annual: "Explain recorded annual-review completion and practical staff follow-up.",
  wbl: "Explain work-based learning documentation and staff follow-up. A record alone does not establish funding eligibility.",
  readiness: "Explain school-reviewed graduation demonstrations, separately from ICAP documentation coverage.",
  evidence: "Explain ICAP documentation coverage, missing records and records needing staff review. Coverage is not compliance certification.",
  student: "Explain how staff can review a student's portfolio, goals, next steps, support plan and documentation. Use the supplied student requirement statuses. Students have temporary labels; never guess their identity.",
  requirements: "Explain the supplied ICAP requirement guidance and its applicability.",
  privacy: "Explain privacy requests, scoped access, exports, retention holds and staff review before disclosure.",
  account: "Explain district AI settings, self-hosting and hosted subscription controls.",
});

const SEARCH_APP_GUIDANCE = Object.freeze({
  account: "District administrators manage AI policy and billing; schools inherit that policy. Both AI modes exclude student identities and accept only approved requirement statuses under temporary labels. Full AI uses OpenAI. Safe AI uses a Hugging Face model, from New York, privately on Cloudflare without internet access or external fallback. Identity mappings and uploaded evidence never go to either model. Self-hosted software has a $0 software fee. Managed hosting is $0.25 per licensed student per month.",
  privacy: "Privacy & access tracks requests, disclosure records and retention holds. Prepare a student planning summary, transfer evidence index or full record packet. Staff verify the recipient, purpose and disclosure basis before export. Open requests and holds prevent permanent deletion. A transfer index does not include the underlying evidence.",
  overview: "Search covers authorized student portfolios, tier counts, annual reviews, documentation, work-based learning, school-reviewed graduation demonstrations, ICAP guidance, privacy, reports and account controls. For an individual student, include a name or ID and open the matching portfolio. Ask a specific question; unrelated topics are outside this tool.",
});

// Detection is entirely inside ICAP. Neither model receives the original or
// redacted query. Prompts are reconstructed from authored guidance, numeric
// counts and allowlisted requirement states; identity mappings stay in ICAP.
export function scanSearchPII(query, students) {
  const identities = new Set(students.flatMap((s) => [s.name, s.id, s.owner, s.school, ...searchWords(s.name)]).filter(Boolean));
  let redacted = query;
  for (const value of [...identities].sort((a, b) => b.length - a.length)) {
    const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    redacted = redacted.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "giu"), "[private]");
  }
  redacted = redacted
    .replace(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu, "[private]")
    .replace(/(?:https?:\/\/|www\.)\S+/gi, "[private]")
    .replace(/\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/g, "[private]")
    .replace(/(?:\+?\d[\d(). -]{7,}\d)/g, "[private]")
    .replace(/\b\d+\s+[\p{L}\d .'-]+\s(?:street|st|avenue|ave|road|rd|drive|dr|lane|ln|court|ct)\b/giu, "[private]");
  return { redacted, detected: redacted !== query };
}

export function buildSearchContext(query, students) {
  const scan = scanSearchPII(query, students);
  const text = searchNormalize(scan.redacted);
  const named = students.filter((s) => searchContains(query, s.name) || searchContains(query, s.id) ||
    searchWords(s.name).some((part) => part.length > 2 && searchContains(query, part)));
  const unmatchedPerson = !named.length && /tell me (?:everything|all) (?:about|i need to know about)|student (?:named|id)|(?:portfolio|record) for/i.test(query);
  const grade = text.match(/\b(?:grade|grader?s?)\s*(9|10|11|12)\b|\b(9|10|11|12)(?:th)?\s+grad/);
  const tier = text.match(/\btier\s*([123])\b/);
  let cohort = named.length ? named : students;
  const schoolMatches = [...new Set(students.map((s) => s.school))].filter((school) => searchContains(query, school));
  const ownerMatches = [...new Set(students.map((s) => s.owner))].filter((owner) => searchContains(query, owner));
  if (schoolMatches.length) cohort = cohort.filter((s) => schoolMatches.includes(s.school));
  if (ownerMatches.length) cohort = cohort.filter((s) => ownerMatches.includes(s.owner));
  if (grade) cohort = cohort.filter((s) => s.grade === Number(grade[1] || grade[2]));
  if (tier) cohort = cohort.filter((s) => s.tier === Number(tier[1]));
  let topic = named.length || unmatchedPerson ? "student" : /\btier|support/.test(text) ? "tier" : /annual|yearly review/.test(text) ? "annual" :
    /work.based|\bwbl\b|internship/.test(text) ? "wbl" : /graduat|readiness|diploma/.test(text) ? "readiness" :
    /missing|evidence|coverage|pending|needs review/.test(text) ? "evidence" : /privacy|export|transfer|retention|delet|access request/.test(text) ? "privacy" :
    /billing|subscription|account|ai mode|hosting/.test(text) ? "account" : /require|icap|fafsa|casfa|financial|apprentice|career|academic|arts|course|assessment|resume|application|postsecondary/.test(text) ? "requirements" : "overview";
  const words = searchWords(scan.redacted).filter((w) => w.length > 3 && !["what", "which", "students", "about", "requirements", "everything", "need", "know", "tell", "does", "have", "with", "icap"].includes(w));
  const ranked = requirements.map((r) => ({ r, score: words.filter((w) => searchNormalize(JSON.stringify([r.title, r.description, requirementGuides[r.id]])).includes(w)).length })).sort((a, b) => b.score - a.score);
  const guides = ranked.filter((x) => x.score > 0).slice(0, 3).map((x) => x.r);
  const stats = {
    students: cohort.length,
    tiers: [1, 2, 3].map((n) => cohort.filter((s) => s.tier === n).length),
    annualRecorded: cohort.filter((s) => s.annualDate).length,
    wblRecorded: cohort.filter((s) => s.wbl).length,
    graduationDemonstrationsVerified: cohort.filter((s) => ["rwc", "math"].every((k) => s.readiness?.[k]?.status === "Verified by school")).length,
    ...cohort.reduce((a, s) => { const c = coverage(s); a.reviewed += c.done; a.applicable += c.total; a.missing += c.missing; a.pending += c.pending; return a; }, { reviewed: 0, applicable: 0, missing: 0, pending: 0 }),
  };
  const scope = `${cohort.length} student${cohort.length === 1 ? "" : "s"}${tier ? ` in tier ${tier[1]}` : ""}${grade ? ` in grade ${grade[1] || grade[2]}` : ""} in your authorized roster`;
  let facts = `${scope}.`;
  if (topic === "tier") facts += ` Tier 1: ${stats.tiers[0]}. Tier 2: ${stats.tiers[1]}. Tier 3: ${stats.tiers[2]}.`;
  if (topic === "annual") facts += ` Annual review date recorded: ${stats.annualRecorded}. No date recorded: ${cohort.length - stats.annualRecorded}. A recorded date does not establish review quality.`;
  if (topic === "wbl") facts += ` Work-based learning record present: ${stats.wblRecorded}. No record: ${cohort.length - stats.wblRecorded}. Applicability requires school review.`;
  if (topic === "evidence") {
    facts += ` Reviewed documentation: ${stats.reviewed} / ${stats.applicable} applicable components.`;
    facts += ` Missing: ${stats.missing}. Needs review: ${stats.pending}. Coverage measures documentation, not achievement or compliance.`;
  }
  if (topic === "readiness") facts += ` Both literacy and math demonstrations verified by school: ${cohort.filter((s) => ["rwc", "math"].every((k) => s.readiness?.[k]?.status === "Verified by school")).length}. This tool does not issue diplomas or determine all graduation eligibility.`;
  const recordFacts = (named.length ? cohort : []).slice(0, 5).map((s) => {
    const c = coverage(s);
    return `${s.name} · Grade ${s.grade} · ${s.school} · ${s.year}\nTier ${s.tier}. Documentation reviewed: ${c.done}/${c.total}.\nGoal: ${s.goal || "Not recorded"}\nBenchmark: ${s.benchmark || "Not recorded"}\nNext step: ${s.nextStep || "Not recorded"}\nAnnual review: ${s.annualDate || "Not recorded"}\nStaff owner: ${s.owner}`;
  }).join("\n\n");
  if (recordFacts) facts += `\n\n${recordFacts}${named.length > 5 ? "\nMore matches exist. Refine the student's name or ID." : ""}`;
  if (unmatchedPerson) facts = "No matching student was found in your authorized roster. Try a full name or student ID. Search cannot access students outside your school or district scope.";
  const guidance = guides.map((r) => `${r.title} (${r.cite}; ${r.kind})\n${requirementGuides[r.id].meaning}\nApplies: ${requirementGuides[r.id].applies}\nNext: ${requirementGuides[r.id].next}`).join("\n\n");
  if (topic === "requirements") facts = guidance || "ICAP is an ongoing Individual Career and Academic Plan. Begin by ninth grade; CDE guidance calls for annual review in grades 9–12. Review goals, coursework, career exploration, postsecondary options, financial planning and supporting records. Requirements vary by applicability and portfolio year. Financial-aid practice begins for grade 12 in 2027–28.";
  if (topic === "privacy") facts = SEARCH_APP_GUIDANCE.privacy;
  if (topic === "account") facts = SEARCH_APP_GUIDANCE.account;
  if (topic === "overview") facts += " " + SEARCH_APP_GUIDANCE.overview;
  const wantsList = /\bwhich|\bwho|\blist|\bshow/.test(text);
  const localMatches = named.length ? cohort : wantsList ? cohort.filter((s) => topic === "annual" ? /missing|without|need|no review/.test(text) ? !s.annualDate : Boolean(s.annualDate) :
    topic === "evidence" ? /pending|needs review/.test(text) ? coverage(s).pending > 0 : coverage(s).missing > 0 :
    topic === "wbl" ? /missing|without|no record/.test(text) ? !s.wbl : Boolean(s.wbl) : topic === "tier") : [];
  // Build both providers' prompts from approved values, never arbitrary text.
  // Request-local aliases are deliberately unrelated to real IDs/roster order.
  // Notes, evidence locations/filenames, dates, grade, school and staff stay local.
  const selected = localMatches.slice(0, 5);
  const aliases = selected.map((student, index) => ({ label: `Student ${String(index + 1).padStart(3, "0")}`, id: student.id }));
  const records = selected.map((student, index) => ({
    student: aliases[index].label,
    requirements: applicableRequirements(student).map((requirement) => {
      const status = currentStatus(student.reviews?.[requirement.id]);
      return { requirement: requirement.id, status: ["missing", "pending", "reviewed", "not_applicable"].includes(status) ? status : "missing" };
    }),
  }));
  const modelContext = JSON.stringify({ topic: SEARCH_TOPICS[topic],
    ...(named.length || scan.detected ? {} : ["tier", "annual", "wbl", "evidence", "readiness"].includes(topic) ? { aggregates: stats } : {}),
    ...(records.length ? { records } : {}),
    guidance: ["requirements", "wbl", "annual", "readiness", "evidence"].includes(topic) ? guidance : SEARCH_APP_GUIDANCE[topic] || "Staff review records and make all decisions. Requirement statuses describe documentation review, not achievement or compliance.",
  });
  return { facts, modelContext, aliases,
    individual: named.length > 0,
    matches: localMatches.slice(0, 5).map((s) => ({ id: s.id, name: s.name })),
    sources: guides.map((r) => ({ title: r.title, page: "compliance" })),
    page: ({ student: "students", tier: "students", annual: "queue", wbl: "compliance", evidence: "queue", readiness: "students", requirements: "compliance", privacy: "privacy", account: "account", overview: "guide" })[topic],
  };
}
