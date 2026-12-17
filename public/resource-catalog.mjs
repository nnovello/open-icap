import { qualityElements } from "./quality-elements.mjs";

// Open ICAP authored five-minute worksheets. Sources are references, not an
// endorsement or a claim that a worksheet completes a legal duty. Retain every
// published (id, version) when adding revisions; see docs/resource-authoring.md.
export const resourceSources = {
  "hs-quality": {
    "title": "High School ICAP Quality Indicators",
    "publisher": "Colorado Department of Education prior resources",
    "url": "https://resources.finalsite.net/images/v1776781116/cdestatecous/grufsqzbi0qxirpvxthh/HSQualityIndicatorsAndElements.pdf",
    "edition": "Undated prior guidance",
    "kind": "prior",
    "checked": "2026-11-30",
    "review": "Complete local four-page copy reviewed; remote byte identity unverified. Numbering and financial examples require adaptation."
  },
  "icap-model": {
    "title": "Current ICAP model",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/postsecondary/icap",
    "edition": "Current web guidance",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "Tiered supports, meaningful planning and a postsecondary portfolio; examples are not universal assignments."
  },
  "icap-rules": {
    "title": "ICAP rules and official rule record",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/postsecondary/icap/icap-rules",
    "edition": "Current rules landing page",
    "kind": "authority",
    "checked": "2026-11-30",
    "review": "Use the linked official rule and district applicability decisions. Worksheet completion does not certify a component."
  },
  "career-conversations": {
    "title": "Meaningful Career Conversations",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/postsecondary/icap/icap-background/pwrplaybookmeaningfulcareerconversations",
    "edition": "Prior conversation guidance with current training links",
    "kind": "prior",
    "checked": "2026-11-30",
    "review": "Strengths, values, exploration and student choice. Local high-school and employer prompt guides reviewed; historical ASCA codes are not imported."
  },
  "essential-skills": {
    "title": "Colorado Essential Skills",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/standardsandinstruction/standards/essentialskills",
    "edition": "Current guidance landing page",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "Communication, collaboration, reasoning and self-direction. Linked 2019 PDF could not be fetched; no detailed rubric or current standards code is inferred."
  },
  "graduation": {
    "title": "Colorado Graduation Guidelines",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/postsecondary/graduationguidelines",
    "edition": "Current web guidance",
    "kind": "authority",
    "checked": "2026-11-30",
    "review": "Local adoption and review remain separate from ICAP documentation coverage."
  },
  "financial-literacy": {
    "title": "Financial literacy guidance",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/cofinancialliteracy",
    "edition": "Current standards and curriculum guidance",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "Use local curriculum for the full course requirement; short ICAP worksheets do not replace the course."
  },
  "aid": {
    "title": "Financial aid for students",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/financial-aid-for-students",
    "edition": "Current web guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Funding types and institution-based help; avoid application deadlines or awards copied without year-specific verification."
  },
  "casfa": {
    "title": "CASFA information and next steps",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/colorado-application-for-state-financial-aid",
    "edition": "Current web guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Current SAI vocabulary and financial-aid office follow-up; institutions determine eligibility and aid."
  },
  "cof": {
    "title": "College Opportunity Fund",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/college-opportunity-fund-cof-stipend",
    "edition": "Current web guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "COF application and institutional authorization are separate steps, subject to program eligibility."
  },
  "aid-practice-law": {
    "title": "Financial-aid practice law",
    "publisher": "Colorado General Assembly",
    "url": "https://leg.colorado.gov/bills/hb25-1192",
    "edition": "HB25-1192 enacted summary",
    "kind": "authority",
    "checked": "2026-11-30",
    "review": "2027–28 graduation-year exposure and FAFSA/CASFA practice, with affirmative-decline and staff-infeasibility exceptions. Actual submission is separate."
  },
  "career-journey": {
    "title": "My Colorado Journey",
    "publisher": "State of Colorado",
    "url": "https://www.mycoloradojourney.gov/",
    "edition": "Current career exploration site",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Roles, training, wages and next-step exploration. Record the geography and date of wage information; no salary guarantee."
  },
  "apprenticeship": {
    "title": "Apprenticeship for students and youth",
    "publisher": "Apprenticeship Colorado",
    "url": "https://apprenticeship.colorado.gov/career-seekers/apprenticeship-for-students-youth",
    "edition": "Current program guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Explore registered programs and confirm provider entry conditions. Participation or placement is not guaranteed."
  },
  "admissions": {
    "title": "College admissions eligibility",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/admissions-eligibility",
    "edition": "Current web guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Confirm program and institution prerequisites; admission is distinct from high-school graduation."
  },
  "concurrent": {
    "title": "Concurrent and dual enrollment",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://fafsa.highered.colorado.gov/concurrent-and-dual-enrollment",
    "edition": "Current program overview",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Confirm local courses, permission, costs and college-credit records with the counselor."
  },
  "accessible": {
    "title": "Postsecondary disability services",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/students-with-disabilities",
    "edition": "Current support guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Use appropriate institutional contacts; do not collect clinical records in worksheet responses."
  },
  "hs-quality-review-20261130": {
    "title": "High School ICAP Quality Indicators",
    "publisher": "Colorado Department of Education",
    "url": "https://resources.finalsite.net/images/v1776781116/cdestatecous/grufsqzbi0qxirpvxthh/HSQualityIndicatorsAndElements.pdf",
    "edition": "Undated four-page prior guidance",
    "kind": "prior",
    "checked": "2026-11-30",
    "review": "All four official PDF pages retrieved and reviewed. SHA-256 matches the supplied local copy exactly. Preserve source numbering; adapt historical aid examples and optional activities.",
    "sha256": "8ff17d9596a282d720990cd196a44ffd46ef20c3f73474dfd2cf42374fe59973"
  },
  "icap-model-review-20261130": {
    "title": "Current ICAP model",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/postsecondary/icap",
    "edition": "Current web guidance",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Tiered supports, meaningful planning and a postsecondary portfolio; examples are not universal assignments.",
    "sha256": "df46e32b8bc6ff943dc2cf025ec078ccb6aae1299a9c89133a6054a3944d478d"
  },
  "icap-rules-review-20261130": {
    "title": "ICAP rules and official rule record",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/postsecondary/icap/icap-rules",
    "edition": "Current rules landing page",
    "kind": "authority",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Use the linked official rule and district applicability decisions. Worksheet completion does not certify a component.",
    "sha256": "cabe142f11bbfd99eb5028fe30c089b447ac102707023be6a0ed91ee9452760d"
  },
  "career-conversations-review-20261130": {
    "title": "Meaningful Career Conversations",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/postsecondary/icap/icap-background/pwrplaybookmeaningfulcareerconversations",
    "edition": "Prior conversation guidance with current training links",
    "kind": "prior",
    "checked": "2026-11-30",
    "review": "Current CDE page and full supplied high-school (20 pages), employer (5 pages), and scope-and-sequence (5 pages) guides reviewed. Adapt strengths-based prompts and student choice; retain historical ASCA and rule identifiers only as source context, not current compliance codes.",
    "sha256": "d8e185917418db6aaa89d9887235e28ce30c268fb099aafd78a335de2c5ccbf0"
  },
  "essential-skills-review-20261130": {
    "title": "Colorado Essential Skills — full guidance",
    "publisher": "Colorado Department of Education",
    "url": "https://resources.finalsite.net/images/v1784251075/cdestatecous/gqf6bqz7qefvwehvnhtb/colorado-essential-skills-2019-04-11.pdf",
    "edition": "2019 guidance linked from the current CDE page",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "All eight PDF pages read and visually reviewed, including the cumulative developmental framework on pp. 3–7. Use skill practice, feedback and transfer; do not assign a student stage or grade-based score from one worksheet.",
    "sha256": "48e8b639ef0d85c11a8a677f848617b0437e3e1282761dc278a3a7e928f460a4"
  },
  "graduation-review-20261130": {
    "title": "Colorado Graduation Guidelines",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/postsecondary/graduationguidelines",
    "edition": "Current web guidance",
    "kind": "authority",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Local adoption and review remain separate from ICAP documentation coverage.",
    "sha256": "d3f6ecbd116af3b0be58df4be26cde79c533250627ccfdca1e4c25ab502ac9a6"
  },
  "financial-literacy-review-20261130": {
    "title": "Financial literacy guidance",
    "publisher": "Colorado Department of Education",
    "url": "https://ed.cde.state.co.us/cofinancialliteracy",
    "edition": "Current standards and curriculum guidance",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Use local curriculum for the full course requirement; short ICAP worksheets do not replace the course.",
    "sha256": "876e9ec46d26d9d384a4756cbae5e21d87f745065eb553f3d756a6d660851cc9"
  },
  "aid-review-20261130": {
    "title": "Financial aid for students",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/financial-aid-for-students",
    "edition": "Current web guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Funding types and institution-based help; avoid application deadlines or awards copied without year-specific verification.",
    "sha256": "ff26d1e2404cb6e68c35cc17a83aaa55d4311b1457c6377d7907408e22f82997"
  },
  "casfa-review-20261130": {
    "title": "CASFA information and next steps",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/colorado-application-for-state-financial-aid",
    "edition": "Current web guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Current SAI vocabulary and financial-aid office follow-up; institutions determine eligibility and aid.",
    "sha256": "cdc2199692fc6dbdcde0db4105ee6f23e0a188cfd199491ca22f47d14defea3f"
  },
  "cof-review-20261130": {
    "title": "College Opportunity Fund",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/college-opportunity-fund-cof-stipend",
    "edition": "Current web guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. COF application and institutional authorization are separate steps, subject to program eligibility.",
    "sha256": "e5f2e67cdd5f5c82f09c091caf767f75e658f20a0deb3022814d936ec3b4a6b0"
  },
  "aid-practice-law-review-20261130": {
    "title": "HB25-1192 — signed act",
    "publisher": "Colorado General Assembly",
    "url": "https://leg.colorado.gov/bill_files/40983/download",
    "edition": "Signed May 23, 2025; seven-page act",
    "kind": "authority",
    "checked": "2026-11-30",
    "review": "All seven scanned pages visually reviewed. Section 2, pp. 3–4: from 2027–28, graduation-year exposure to eligibility tools and net price calculators plus FAFSA or CASFA practice; practice exceptions do not waive tool exposure. Course duty is separate."
  },
  "career-journey-review-20261130": {
    "title": "My Colorado Journey",
    "publisher": "State of Colorado",
    "url": "https://www.mycoloradojourney.gov/",
    "edition": "Current career exploration site",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Roles, training, wages and next-step exploration. Record the geography and date of wage information; no salary guarantee.",
    "sha256": "1029eb3b2598e7e66ea9c0f9456cf107324dda9dbc39a086783b2108546e2a5f"
  },
  "apprenticeship-review-20261130": {
    "title": "Apprenticeship for students and youth",
    "publisher": "Apprenticeship Colorado",
    "url": "https://apprenticeship.colorado.gov/career-seekers/apprenticeship-for-students-youth",
    "edition": "Current program guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Complete official youth page reviewed through the web retrieval tool. Use the official program directory and sponsor to confirm registered status, entry conditions and current openings. Do not import national salary averages or imply placement is guaranteed."
  },
  "admissions-review-20261130": {
    "title": "College admissions eligibility",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/admissions-eligibility",
    "edition": "Current web guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Confirm program and institution prerequisites; admission is distinct from high-school graduation.",
    "sha256": "7de813236785aef6fd738966dd4c6edee1c9b1071832c369ef57d91010da1364"
  },
  "concurrent-review-20261130": {
    "title": "Concurrent and dual enrollment",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://fafsa.highered.colorado.gov/concurrent-and-dual-enrollment",
    "edition": "Current program overview",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Confirm local courses, permission, costs and college-credit records with the counselor.",
    "sha256": "87e768a6317d0d73355a124d73b07a9dbc380787fd58ab72d231d7dca8fcd61e"
  },
  "accessible-review-20261130": {
    "title": "Postsecondary disability services",
    "publisher": "Colorado Department of Higher Education",
    "url": "https://highered.colorado.gov/students-with-disabilities",
    "edition": "Current support guidance",
    "kind": "supplement",
    "checked": "2026-11-30",
    "review": "Complete official page retrieved and reviewed on 2026-11-30. Use appropriate institutional contacts; do not collect clinical records in worksheet responses.",
    "sha256": "b31aab6d81a529db8f61755f52a9205c096134a595e44e01be084776714a4e1c"
  },
  "icap-model-full": {
    "title": "K–12 ICAP Model — full document",
    "publisher": "Colorado Department of Education",
    "url": "https://resources.finalsite.net/files/t_file_download/v1775162969/cdestatecous/u1bpphkipnspelmdfjgo/ICAPModel_Fillable-Accessible_V2_4226.docx",
    "edition": "CDE linked fillable model; filename V2_4226",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "Full document reviewed: student experience first, system design second, I/C/A/P domains, supports, goals and state/local data. Sample school metrics are examples, never individual readiness thresholds."
  },
  "icap-rule-2025": {
    "title": "ICAP rule — effective January 14, 2025",
    "publisher": "Colorado Secretary of State / State Board of Education",
    "url": "https://www.sos.state.co.us/CCR/GenerateRulePdf.do?ruleVersionId=11807&fileName=1%20CCR%20301-81",
    "edition": "1 CCR 301-81; current official four-page version verified in rule record",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "Complete four-page rule reviewed. Cite exact provisions for records, access, transfer, aid assistance and WBL course documentation. Instructional reflections are supplementary to the underlying records or duties."
  },
  "financial-standards-2022": {
    "title": "Financial Literacy Standards — full P–12 document",
    "publisher": "Colorado Department of Education",
    "url": "https://resources.finalsite.net/images/v1783965041/cdestatecous/io0igvjtksi3qmdnakiu/ColoradoAcademicStandards-FinancialLiteracyStandardsP-12adopted2022.pdf",
    "edition": "Adopted November 2022; document created January 2023",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "Complete 27-page document reviewed. High-school material is PDF pp. 20–27 (printed FL.11–FL.18). Budgeting and postsecondary costs are partial instructional connections, not coverage of the complete financial-literacy course."
  },
  "financial-fact-sheet-2025": {
    "title": "HB25-1192 Financial Literacy Requirements Fact Sheet",
    "publisher": "Colorado Department of Education",
    "url": "https://www.cde.state.co.us/cofinancialliteracy/hb25-1192-fact-sheet",
    "edition": "Revised November 13, 2025",
    "kind": "guidance",
    "checked": "2026-11-30",
    "review": "Both pages reviewed. Distinguish the all-standards course requirement from the 2027–28 ICAP provision; use the signed act for complete practice and exception language."
  }
};

export const resourceRevisions = [
  {
    "id": "career-conversation",
    "title": "Career exploration conversation",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Connect one interest or strength to a small exploration step.",
    "elements": [
      "SA1",
      "PA1",
      "PA3"
    ],
    "components": [
      "career"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 2"
      },
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "career-journey",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review the student’s explanation of an interest and its connection to exploration. An interest score alone is insufficient.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What interests, strengths or experiences would you like to explore?",
        "hint": "",
        "starter": "I want to discuss ___.",
        "contextKey": "studentVoice"
      },
      {
        "id": "q2",
        "text": "What is one possible goal after high school?",
        "hint": "",
        "starter": "I want to discuss ___.",
        "contextKey": "goal"
      },
      {
        "id": "q3",
        "text": "What could you try next, and who could help?",
        "hint": "",
        "starter": "I want to discuss ___.",
        "contextKey": "nextStep"
      }
    ]
  },
  {
    "id": "annual-reflection",
    "title": "Annual reflection worksheet",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Revisit what matters, what changed and the next step.",
    "elements": [
      "PA3",
      "PO1",
      "AP3"
    ],
    "components": [
      "annual",
      "career"
    ],
    "sources": [
      {
        "id": "icap-model",
        "locator": ""
      },
      {
        "id": "hs-quality",
        "locator": "pp. 2, 3"
      },
      {
        "id": "career-conversations",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Record the actual review date and participants separately. A blank worksheet is not evidence that an annual conversation occurred.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What matters to you about your current plan?",
        "hint": "",
        "starter": "I want to discuss ___.",
        "contextKey": "studentVoice"
      },
      {
        "id": "q2",
        "text": "What changed this year? What would you like to discuss?",
        "hint": "",
        "starter": "I want to discuss ___.",
        "contextKey": "annualChanges"
      },
      {
        "id": "q3",
        "text": "What benchmark and next step will you agree on?",
        "hint": "",
        "starter": "I want to discuss ___.",
        "contextKey": "benchmark"
      }
    ]
  },
  {
    "id": "review-preparation",
    "title": "Educator annual-review preparation guide",
    "version": "1",
    "status": "superseded",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Choose a focus and prepare a short, student-led conversation.",
    "elements": [
      "SA1",
      "PA3",
      "AP3"
    ],
    "components": [
      "annual"
    ],
    "sources": [
      {
        "id": "icap-model",
        "locator": ""
      },
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "icap-rules",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This prepares a review; it does not document that the review happened.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Review the prior goal, course decisions and last agreed action.",
        "hint": "",
        "starter": "I want to discuss ___."
      },
      {
        "id": "q2",
        "text": "Prepare questions about progress, changing interests and access to opportunities.",
        "hint": "",
        "starter": "I want to discuss ___."
      },
      {
        "id": "q3",
        "text": "Plan how to record student input, decisions, a responsible person and the next check-in.",
        "hint": "",
        "starter": "I want to discuss ___."
      }
    ]
  },
  {
    "id": "career-conversation",
    "title": "My interests and next exploration",
    "version": "2",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Connect one interest or strength to a small exploration step.",
    "elements": [
      "SA1",
      "PA1",
      "PA3"
    ],
    "components": [
      "career"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 2"
      },
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "career-journey",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review the student’s explanation of an interest and its connection to exploration. An interest score alone is insufficient.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What interest, strength or experience would you like to explore?",
        "hint": "Name one example from your life, a class or an activity.",
        "starter": "I am curious about ___ because ___.",
        "contextKey": "studentVoice"
      },
      {
        "id": "q2",
        "text": "What is one possible direction after high school?",
        "hint": "It is fine to be undecided or to change your mind.",
        "starter": "One direction I want to explore is ___ because ___.",
        "contextKey": "goal"
      },
      {
        "id": "q3",
        "text": "What could you try next, and who could help?",
        "hint": "Choose one action you could discuss at your next check-in.",
        "starter": "My next step is ___ with help from ___.",
        "contextKey": "nextStep"
      }
    ]
  },
  {
    "id": "annual-reflection",
    "title": "My annual planning reflection",
    "version": "2",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Revisit what matters, what changed and the next step.",
    "elements": [
      "PA3",
      "PO1",
      "AP3"
    ],
    "components": [
      "annual",
      "career"
    ],
    "sources": [
      {
        "id": "icap-model",
        "locator": ""
      },
      {
        "id": "hs-quality",
        "locator": "pp. 2, 3"
      },
      {
        "id": "career-conversations",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Record the actual review date and participants separately. A blank worksheet is not evidence that an annual conversation occurred.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What matters to you about your current plan?",
        "hint": "Explain one reason the plan fits you, or one thing you are questioning.",
        "starter": "My plan matters to me because ___.",
        "contextKey": "studentVoice"
      },
      {
        "id": "q2",
        "text": "What changed or stayed important this year?",
        "hint": "Think about a class, experience, support or new question.",
        "starter": "This year ___ changed or stayed important because ___.",
        "contextKey": "annualChanges"
      },
      {
        "id": "q3",
        "text": "What is one benchmark or next step to agree on?",
        "hint": "Add who can help and when to check back.",
        "starter": "By ___, I will ___ with help from ___.",
        "contextKey": "benchmark"
      }
    ]
  },
  {
    "id": "review-preparation",
    "title": "Prepare a useful annual review",
    "version": "2",
    "status": "superseded",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Choose a focus and prepare a short, student-led conversation.",
    "elements": [
      "SA1",
      "PA3",
      "AP3"
    ],
    "components": [
      "annual"
    ],
    "sources": [
      {
        "id": "icap-model",
        "locator": ""
      },
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "icap-rules",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This prepares a review; it does not document that the review happened.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which prior goal, course decision or next step needs attention?",
        "hint": "Use the actual portfolio; do not infer progress from a missing file.",
        "starter": "I will check ___ against ___."
      },
      {
        "id": "q2",
        "text": "Which question will invite the student’s perspective?",
        "hint": "Offer a choice about what to discuss and avoid unnecessary personal detail.",
        "starter": "I will invite the student to explain ___."
      },
      {
        "id": "q3",
        "text": "How will you record participants, decisions and follow-up?",
        "hint": "Identify an owner and a check-in date.",
        "starter": "After the conversation, ___ will record ___ by ___."
      }
    ]
  },
  {
    "id": "self-management",
    "title": "One strategy for a challenging task",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Try or reflect on one manageable learning strategy.",
    "elements": [
      "SA2",
      "AP1"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 3"
      },
      {
        "id": "essential-skills",
        "locator": ""
      },
      {
        "id": "career-conversations",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Distinguish planned strategies from strategies used. Review a concrete example rather than a personality or wellness rating.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What task or situation would you like to handle more effectively?",
        "hint": "Choose one task, not a judgment about yourself.",
        "starter": "A task I am working on is ___."
      },
      {
        "id": "q2",
        "text": "What strategy did you try, or will you try?",
        "hint": "Examples: break a task into steps, ask for clarification, use a reminder or plan a break.",
        "starter": "I tried or will try ___ to help with ___."
      },
      {
        "id": "q3",
        "text": "What did you notice, or when will you check the result?",
        "hint": "Say whether the strategy was already tried or is still planned.",
        "starter": "I noticed ___; my next check will be ___."
      }
    ]
  },
  {
    "id": "teamwork-leadership",
    "title": "My contribution to a team",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Reflect on one action that helped a group work together.",
    "elements": [
      "SA2",
      "SA3",
      "AP2",
      "ES2"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 3, 4"
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use the action and reflection as evidence; membership in a club or group alone does not demonstrate teamwork.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What team task or shared goal are you thinking about?",
        "hint": "A classroom, family, service or work example is welcome.",
        "starter": "Our shared task was ___."
      },
      {
        "id": "q2",
        "text": "What did you do to listen, lead, cooperate or solve a problem?",
        "hint": "Describe an observable action rather than rating yourself.",
        "starter": "I contributed by ___, which helped ___."
      },
      {
        "id": "q3",
        "text": "What would you repeat or improve next time?",
        "hint": "Use feedback if you have it; otherwise name a question to ask.",
        "starter": "Next time I will ___ because ___."
      }
    ]
  },
  {
    "id": "support-network",
    "title": "Who can help with my next step?",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Identify a useful support role and a way to ask for help.",
    "elements": [
      "SA3",
      "EE3"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 3"
      },
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "accessible",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "A support map identifies possible help. Record a real help-seeking interaction separately if claiming it occurred.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What next step or question could use some support?",
        "hint": "Share only the planning need you want to discuss.",
        "starter": "I would like help with ___."
      },
      {
        "id": "q2",
        "text": "Which trusted person or role could help, and how?",
        "hint": "Use a role such as counselor, teacher or approved mentor; no private contact details needed.",
        "starter": "A ___ could help me by ___."
      },
      {
        "id": "q3",
        "text": "How will you ask, and when will you follow up?",
        "hint": "Practice a short request in your own words.",
        "starter": "I will ask ___ about ___ by ___."
      }
    ]
  },
  {
    "id": "self-advocacy",
    "title": "Practice asking for what I need",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Prepare one clear, respectful request.",
    "elements": [
      "SA3",
      "AP1",
      "EE3"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 3"
      },
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "accessible",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review a prepared request or reflection on using it. Do not equate a request with approval of an accommodation.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What would make a learning or planning step more accessible?",
        "hint": "You can describe an adjustment without a diagnosis or private history.",
        "starter": "It would help me to ___."
      },
      {
        "id": "q2",
        "text": "What could you say to the appropriate person?",
        "hint": "Name the task, the request and a question about options.",
        "starter": "I am working on ___. Could we discuss ___?"
      },
      {
        "id": "q3",
        "text": "What is your next action if the first option is unavailable?",
        "hint": "Identify another contact, format or time.",
        "starter": "If needed, I will ask ___ about ___."
      }
    ]
  },
  {
    "id": "career-assumptions",
    "title": "Question an assumption about a career",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Compare one assumption with a useful information source.",
    "elements": [
      "CA2",
      "CA1"
    ],
    "components": [
      "career"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1"
      },
      {
        "id": "career-journey",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use the student’s reasoning and source. Do not infer beliefs or career suitability from identity.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What assumption or stereotype about a career would you like to check?",
        "hint": "It can be an example you have heard; personal disclosure is optional.",
        "starter": "An assumption I want to check is ___."
      },
      {
        "id": "q2",
        "text": "What information supports, challenges or leaves questions about it?",
        "hint": "Use a source you already have, or name what still needs checking.",
        "starter": "The source ___ suggests ___; I still wonder ___."
      },
      {
        "id": "q3",
        "text": "How might this affect what you explore next?",
        "hint": "Keep the decision yours; an assumption should not close an option automatically.",
        "starter": "I want to explore ___ before deciding ___."
      }
    ]
  },
  {
    "id": "professional-responsibility",
    "title": "A responsible choice at work",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Think through one ethical or social responsibility.",
    "elements": [
      "CA4",
      "SA2"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1"
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "A scenario response shows reasoning in that situation; it is not an overall character or employability score.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What responsibility might someone have in a field you are exploring?",
        "hint": "Examples: protecting information, working safely or treating people fairly.",
        "starter": "In ___, one responsibility is ___."
      },
      {
        "id": "q2",
        "text": "Who could be affected by a decision about that responsibility?",
        "hint": "Consider a customer, coworker, community member or environment.",
        "starter": "The decision could affect ___ by ___."
      },
      {
        "id": "q3",
        "text": "What action or habit would help someone respond responsibly?",
        "hint": "Explain why the action would help.",
        "starter": "A useful action is ___ because ___."
      }
    ]
  },
  {
    "id": "community-access",
    "title": "Make one opportunity easier to access",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Connect an opportunity to a practical support action.",
    "elements": [
      "EE1",
      "EE3"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 3"
      },
      {
        "id": "icap-model",
        "locator": ""
      },
      {
        "id": "accessible",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Document access and follow-up separately from participation. A missing opportunity is not a student failure.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What learning or career opportunity interests you?",
        "hint": "Choose one school, community, online or workplace opportunity.",
        "starter": "I would like to try ___ because ___."
      },
      {
        "id": "q2",
        "text": "What could make it easier to take part?",
        "hint": "You may mention scheduling, travel, language or format without sharing private details.",
        "starter": "It would be easier if ___."
      },
      {
        "id": "q3",
        "text": "Who will help check an option or alternative, and when?",
        "hint": "Leave uncertain details as questions for follow-up.",
        "starter": "___ will check ___ by ___."
      }
    ]
  },
  {
    "id": "community-participation",
    "title": "An activity where I can contribute",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Reflect on a positive community or school connection.",
    "elements": [
      "EE2",
      "PA1",
      "EE1"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 2, 3"
      },
      {
        "id": "career-conversations",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use a student-selected example and reflection. Do not collect judgments about peers or assign risk labels.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What activity or place feels useful, welcoming or interesting?",
        "hint": "School, community, family and free activities all count as possibilities.",
        "starter": "One place or activity I value is ___."
      },
      {
        "id": "q2",
        "text": "What did you learn or contribute, or what would you like to try?",
        "hint": "Make clear whether participation happened or is planned.",
        "starter": "I contributed or hope to contribute ___ and learn ___."
      },
      {
        "id": "q3",
        "text": "What support or next step would help you stay connected?",
        "hint": "Choose a manageable action rather than committing to every activity.",
        "starter": "A helpful next step is ___."
      }
    ]
  },
  {
    "id": "academic-strategy",
    "title": "One academic habit to practice",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Choose a strategy for a real course task.",
    "elements": [
      "AP1",
      "SA2"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 3"
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review actual use of a strategy and its result; a transcript or grade alone does not show the learning process.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which course task or deadline needs your attention?",
        "hint": "Choose one assignment, study task or question.",
        "starter": "My task is ___ in ___."
      },
      {
        "id": "q2",
        "text": "What will you do to organize the work or ask for help?",
        "hint": "Name one step that can be tried before the next check-in.",
        "starter": "I will ___ at or by ___."
      },
      {
        "id": "q3",
        "text": "What will show whether that strategy helped?",
        "hint": "Use a work sample, teacher conversation or your own observation.",
        "starter": "I will check ___ to see whether ___."
      }
    ]
  },
  {
    "id": "classroom-career",
    "title": "A classroom skill I can use beyond school",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Connect one piece of work to a transferable skill.",
    "elements": [
      "AP2",
      "ES2",
      "ES3"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 3, 4"
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review the work and explanation together. Do not import historical academic-standards codes as current requirements.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which class task or project shows a skill you used?",
        "hint": "Choose one example of communication, reasoning, teamwork or responsibility.",
        "starter": "In ___, I used ___ to ___."
      },
      {
        "id": "q2",
        "text": "Where could that skill matter in a career or community role?",
        "hint": "Explain a possible task; you do not need to choose a final career.",
        "starter": "The same skill could help someone ___."
      },
      {
        "id": "q3",
        "text": "What work sample or feedback supports your explanation?",
        "hint": "Name a school-approved location or describe the relevant part.",
        "starter": "My example is ___, which shows ___."
      }
    ]
  },
  {
    "id": "pathway-comparison",
    "title": "Two possible routes after high school",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Compare two options and choose one question to investigate.",
    "elements": [
      "CA1",
      "PO2",
      "PA3"
    ],
    "components": [
      "career",
      "financial"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 2"
      },
      {
        "id": "career-journey",
        "locator": ""
      },
      {
        "id": "admissions",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This is a brief comparison, not a complete cost or eligibility determination. Review sources and the student’s reasons.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What two routes or roles are you comparing?",
        "hint": "Examples: a certificate, apprenticeship, two- or four-year study, military, service or work.",
        "starter": "I am comparing ___ and ___.",
        "contextKey": "goal"
      },
      {
        "id": "q2",
        "text": "What is one important difference for you?",
        "hint": "Consider entry requirements, time, location, cost, supports or daily work. Use known information or mark a question.",
        "starter": "A difference that matters is ___ because ___."
      },
      {
        "id": "q3",
        "text": "What will you check next before choosing a direction?",
        "hint": "Name a source or person and a next step.",
        "starter": "I will ask or check ___ about ___."
      }
    ]
  },
  {
    "id": "assessment-to-plan",
    "title": "What I take from an assessment",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Interpret one result alongside your own experience.",
    "elements": [
      "PO1",
      "SA1"
    ],
    "components": [
      "assessment",
      "career"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 2"
      },
      {
        "id": "career-conversations",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Assessment interpretation does not replace score records, district placement decisions or an applicable intervention plan.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What assessment or discovery activity are you discussing?",
        "hint": "Use its name and date; do not copy private testing records into the worksheet.",
        "starter": "I am discussing ___ from ___."
      },
      {
        "id": "q2",
        "text": "What seems useful, surprising or incomplete about the result?",
        "hint": "A result is information to consider, not a fixed limit on your options.",
        "starter": "The result suggests ___; my experience also shows ___."
      },
      {
        "id": "q3",
        "text": "What question or planning step follows from that reflection?",
        "hint": "Connect it to a course, pathway or conversation.",
        "starter": "My next question or step is ___."
      }
    ]
  },
  {
    "id": "course-plan",
    "title": "One course choice and my future goal",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Connect one course decision to your current direction.",
    "elements": [
      "AP3",
      "PO1"
    ],
    "components": [
      "sequence",
      "academic"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 2, 3"
      },
      {
        "id": "admissions",
        "locator": ""
      },
      {
        "id": "concurrent",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Reference the authoritative course plan and counselor review. This worksheet alone does not establish credits or graduation eligibility.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What goal or possible direction is guiding this decision?",
        "hint": "An exploration goal is valid.",
        "starter": "My current direction is ___.",
        "contextKey": "goal"
      },
      {
        "id": "q2",
        "text": "Which course or sequence step could support it, and why?",
        "hint": "Use the school’s actual offerings; note prerequisites or a question for the counselor.",
        "starter": "___ could support this goal because ___."
      },
      {
        "id": "q3",
        "text": "What will you confirm with the counselor?",
        "hint": "Consider graduation requirements, prerequisites, college credit or an accessible alternative.",
        "starter": "I will confirm ___ with ___ by ___."
      }
    ]
  },
  {
    "id": "mentor-interview",
    "title": "What I learned from a career conversation",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Capture one insight from an informational interview or mentor check-in.",
    "elements": [
      "PA2",
      "CA1",
      "ES1"
    ],
    "components": [
      "experience",
      "career"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 2, 4"
      },
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "apprenticeship",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use after a real conversation. To prepare for a future interview, record questions and keep the activity marked Planned.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Whose work or experience did you learn about, and when?",
        "hint": "Use a professional role or approved organization; avoid private contact details.",
        "starter": "On ___, I spoke with or learned from a ___."
      },
      {
        "id": "q2",
        "text": "What is one useful insight about the work, preparation or access?",
        "hint": "Distinguish what the person said from something you still need to verify.",
        "starter": "I learned ___, and I still want to check ___."
      },
      {
        "id": "q3",
        "text": "How will you use that insight?",
        "hint": "Choose one question, experience or planning action.",
        "starter": "I will use this by ___."
      }
    ]
  },
  {
    "id": "employability-practice",
    "title": "Practice one skill and use feedback",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Reflect on a specific attempt and choose an improvement.",
    "elements": [
      "ES2",
      "ES3",
      "AP2"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 3, 4"
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review actual practice and reflection. Attending an experience does not automatically demonstrate a skill.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which skill did you practice, and in what task?",
        "hint": "Examples: explaining an idea, planning work, solving a problem or collaborating.",
        "starter": "I practiced ___ while ___."
      },
      {
        "id": "q2",
        "text": "What did you notice or hear in feedback?",
        "hint": "Describe an action or result, not a general rating.",
        "starter": "An action or result I noticed was ___."
      },
      {
        "id": "q3",
        "text": "What will you try differently next time?",
        "hint": "Make the improvement small and observable.",
        "starter": "Next time I will ___ so that ___."
      }
    ]
  },
  {
    "id": "interview-practice",
    "title": "Prepare one interview example",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Build a short, truthful example for an interview or application.",
    "elements": [
      "PO3",
      "ES2"
    ],
    "components": [
      "applications"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 2, 4"
      },
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "A prepared example supports interview practice; a submitted application or resume is a separate record.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What real task, challenge or accomplishment will you explain?",
        "hint": "Use a school, home, community or work example.",
        "starter": "One example I can discuss is ___."
      },
      {
        "id": "q2",
        "text": "What did you do, and what happened?",
        "hint": "Focus on your contribution. It is fine to explain an outcome that taught you something.",
        "starter": "I ___, and the result or lesson was ___."
      },
      {
        "id": "q3",
        "text": "What would you improve after practicing the answer aloud?",
        "hint": "Ask for feedback if available; do not invent it.",
        "starter": "After practicing, I want to improve ___."
      }
    ]
  },
  {
    "id": "education-costs",
    "title": "Understand one education or training cost",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Identify a cost question and where to get reliable information.",
    "elements": [
      "PFL1",
      "PO2"
    ],
    "components": [
      "financial"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 2, 4"
      },
      {
        "id": "aid",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "Cost of attendance can include more than tuition. Compare the same time period and distinguish published cost from cost after grants and scholarships.",
    "evidenceNote": "Review the student’s understanding. Do not calculate an aid award or treat a listed tuition price as the whole cost.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What education or training option and time period are you considering?",
        "hint": "Compare costs for the same period, such as one term or one year.",
        "starter": "I am considering ___ for ___."
      },
      {
        "id": "q2",
        "text": "What cost do you know, and what is missing?",
        "hint": "Consider tuition, fees, supplies, housing or travel. Mark estimates and source dates.",
        "starter": "The source ___ lists ___; I still need to check ___."
      },
      {
        "id": "q3",
        "text": "How will you clarify the cost or ways to pay?",
        "hint": "Ask an advisor or program financial-aid office.",
        "starter": "I will ask ___ about ___."
      }
    ]
  },
  {
    "id": "sample-budget",
    "title": "A small practice budget",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Practice comparing possible income and expenses with sample amounts.",
    "elements": [
      "PFL2",
      "CA2"
    ],
    "components": [
      "financial"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 1, 4"
      },
      {
        "id": "financial-literacy",
        "locator": ""
      },
      {
        "id": "career-journey",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "A sample budget demonstrates reasoning, not the student’s household finances or a guaranteed future salary.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What sample monthly income and expenses will you use?",
        "hint": "Use made-up or public example amounts, not private household details.",
        "starter": "My sample monthly income is ___ and expenses are ___."
      },
      {
        "id": "q2",
        "text": "What is the difference, and what might change it?",
        "hint": "Check that the time periods match; label estimates.",
        "starter": "Income minus expenses is ___; one uncertainty is ___."
      },
      {
        "id": "q3",
        "text": "What would you adjust or investigate next?",
        "hint": "Consider a cost, work assumption, support or savings goal.",
        "starter": "I would adjust or check ___ because ___."
      }
    ]
  },
  {
    "id": "aid-practice",
    "title": "Reflect on financial-aid practice",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      12
    ],
    "domain": "P",
    "purpose": "Record a brief learning takeaway after approved aid practice.",
    "elements": [
      "PFL1"
    ],
    "components": [
      "aidPractice"
    ],
    "sources": [
      {
        "id": "aid-practice-law",
        "locator": ""
      },
      {
        "id": "aid",
        "locator": ""
      },
      {
        "id": "casfa",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "This reflects on an activity already completed or identifies the next step. Never enter passwords, Social Security numbers, tax data or real application answers.",
    "evidenceNote": "The five-minute reflection does not replace tool exposure or practice. Staff review the 2027–28 graduation-year applicability and any allowed exception separately.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which tool or sample application activity did you explore?",
        "hint": "Use fictitious practice information. Actual application submission is a separate step.",
        "starter": "I explored or practiced ___ using sample information."
      },
      {
        "id": "q2",
        "text": "What did you learn or find confusing?",
        "hint": "Think about eligibility tools, net-price information or a form section. Do not record an aid-index value.",
        "starter": "I learned ___ and still have a question about ___."
      },
      {
        "id": "q3",
        "text": "What help or next step would be useful?",
        "hint": "If practice did not happen, say so; staff document applicability or any allowed exception separately.",
        "starter": "My next question or support request is ___."
      }
    ]
  },
  {
    "id": "transition-next-step",
    "title": "My first step after high school",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      11,
      12
    ],
    "domain": "P",
    "purpose": "Identify one immediate transition action and support.",
    "elements": [
      "PO3",
      "PA3",
      "EE3"
    ],
    "components": [
      "studies",
      "applications"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 2, 3"
      },
      {
        "id": "icap-model",
        "locator": ""
      },
      {
        "id": "accessible",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This is a transition planning note, not proof of admission, enrollment, an accommodation or employment.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What transition or next-stage goal are you preparing for?",
        "hint": "You can describe an exploration or support goal if plans are still changing.",
        "starter": "I am preparing for ___.",
        "contextKey": "goal"
      },
      {
        "id": "q2",
        "text": "What is one first action, deadline or question?",
        "hint": "Use confirmed information or clearly mark what needs checking.",
        "starter": "My first action or question is ___ by ___."
      },
      {
        "id": "q3",
        "text": "Who or what could help you follow through?",
        "hint": "Use an approved school or program contact role.",
        "starter": "I can ask ___ for help with ___."
      }
    ]
  },
  {
    "id": "family-conversation",
    "title": "A planning conversation with my family or support person",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Share one priority and agree on a useful question.",
    "elements": [
      "SA3",
      "PA3",
      "EE3"
    ],
    "components": [
      "awareness",
      "pathways"
    ],
    "sources": [
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "icap-model",
        "locator": ""
      },
      {
        "id": "aid",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "A student reflection does not establish written family information delivery or both student and parent aid awareness. Staff record those facts separately.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What would you like a family member or support person to understand about your plan?",
        "hint": "Choose something you are comfortable sharing.",
        "starter": "I would like them to understand ___."
      },
      {
        "id": "q2",
        "text": "What question or practical support could you discuss together?",
        "hint": "Participation can happen through the school’s available process.",
        "starter": "We could discuss ___ or ask for help with ___."
      },
      {
        "id": "q3",
        "text": "What is one agreed next step, or who should follow up?",
        "hint": "Record only an agreement that actually happened; otherwise mark it as a question.",
        "starter": "An agreed step or follow-up question is ___."
      }
    ]
  },
  {
    "id": "academic-progress",
    "title": "My academic progress check-in",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Discuss one course concern or success and a next action.",
    "elements": [
      "AP1",
      "AP3"
    ],
    "components": [
      "academic"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "career-conversations",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Confirm courses, credit recovery, remediation and concurrent credits against authoritative records; this check-in alone does not establish them.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which course or area of progress would you like to discuss?",
        "hint": "Use the current school course record with your advisor.",
        "starter": "I want to discuss ___ because ___."
      },
      {
        "id": "q2",
        "text": "What do you understand about your progress or credits?",
        "hint": "Note a question if a credit, recovery course or concurrent credit needs confirmation.",
        "starter": "I understand ___ and need to confirm ___."
      },
      {
        "id": "q3",
        "text": "What is one next action and who can help?",
        "hint": "Make it specific enough for the next check-in.",
        "starter": "___ will help me ___ by ___."
      }
    ]
  },
  {
    "id": "arts-reflection",
    "title": "What I learned through the arts",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Connect an arts course or experience to your learning.",
    "elements": [
      "SA1",
      "AP2"
    ],
    "components": [
      "arts"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "The arts component needs actual participation and grades for courses taken. Locate the course record; this reflection is supplementary.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which visual or performing arts course or experience are you reflecting on?",
        "hint": "If none is recorded, identify a question for the counselor rather than inventing a course.",
        "starter": "My course or experience is ___, or my question is ___."
      },
      {
        "id": "q2",
        "text": "What did you create, practice or learn?",
        "hint": "Name one skill, work sample or insight.",
        "starter": "I practiced or created ___ and learned ___."
      },
      {
        "id": "q3",
        "text": "Where could that learning help you next?",
        "hint": "Connect it to another class, community role or possible future.",
        "starter": "This learning could help me ___ because ___."
      }
    ]
  },
  {
    "id": "learning-support",
    "title": "One learning support to discuss",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Identify a useful support and a way to review it.",
    "elements": [
      "AP1",
      "SA3"
    ],
    "components": [
      "assessment"
    ],
    "sources": [
      {
        "id": "icap-model",
        "locator": ""
      },
      {
        "id": "career-conversations",
        "locator": ""
      },
      {
        "id": "accessible",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Coordinate any required intervention plan, family involvement and progress records through the district’s assessment process.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which learning task or assessment-related question needs attention?",
        "hint": "Use a high-level planning description, not a diagnosis or private report.",
        "starter": "I would like help with ___."
      },
      {
        "id": "q2",
        "text": "What support or strategy would you like to discuss?",
        "hint": "Say what has helped, or identify an option to ask about.",
        "starter": "A support I want to try or discuss is ___."
      },
      {
        "id": "q3",
        "text": "How will you and your advisor check whether it helps?",
        "hint": "Choose an observation, work sample or check-in.",
        "starter": "We will check ___ with ___ by ___."
      }
    ]
  },
  {
    "id": "service-learning",
    "title": "A service experience and what it taught me",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Connect one service or contextual-learning experience to a goal.",
    "elements": [
      "EE2",
      "ES2",
      "PA1"
    ],
    "components": [
      "experience"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 2, 3, 4"
      },
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Applicability varies. Plans, participation and reflection are separate facts; no identical placement is required for every student.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What experience did you take part in, or what are you planning?",
        "hint": "Clearly label it completed or planned.",
        "starter": "My completed or planned experience is ___."
      },
      {
        "id": "q2",
        "text": "What learning or contribution connects it to your interests?",
        "hint": "If it has not happened, describe what you hope to learn.",
        "starter": "I learned or hope to learn ___, which connects to ___."
      },
      {
        "id": "q3",
        "text": "What reflection, record or follow-up should be kept?",
        "hint": "Use an approved record location and a next question.",
        "starter": "I will keep or discuss ___ with ___."
      }
    ]
  },
  {
    "id": "application-next-step",
    "title": "One application next step",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Clarify the status of one relevant application.",
    "elements": [
      "PO3",
      "PO2"
    ],
    "components": [
      "applications"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "admissions",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Keep preparation separate from actual submission and retain the appropriate application record; a college application is not universal.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which application or alternative next step are you working on?",
        "hint": "College, training, work or another route may be relevant.",
        "starter": "I am working on ___."
      },
      {
        "id": "q2",
        "text": "What is its actual status and one item still to confirm?",
        "hint": "Use planned, being prepared or submitted only when accurate; confirm the deadline.",
        "starter": "Its status is ___; I still need to confirm ___."
      },
      {
        "id": "q3",
        "text": "What will you do next, with whose help?",
        "hint": "Keep account credentials and application contents in their approved systems.",
        "starter": "I will ___ with ___ by ___."
      }
    ]
  },
  {
    "id": "resume-example",
    "title": "One truthful resume example",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Describe one experience clearly and accurately.",
    "elements": [
      "PO3",
      "ES2"
    ],
    "components": [
      "applications"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This develops one resume example. The resume as prepared or submitted remains a separate evidence record.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which real experience or responsibility will you include?",
        "hint": "A class project, caregiving task, club, service or work example can be useful.",
        "starter": "One real experience is ___."
      },
      {
        "id": "q2",
        "text": "What did you do, and what result or skill can you explain?",
        "hint": "Use action words and a truthful outcome; do not invent numbers.",
        "starter": "I ___, which helped or taught me ___."
      },
      {
        "id": "q3",
        "text": "What should you check before adding it to a resume?",
        "hint": "Confirm accuracy, relevance and permission to share contact details elsewhere.",
        "starter": "Before using this, I will check ___."
      }
    ]
  },
  {
    "id": "postsecondary-study",
    "title": "My postsecondary study or training update",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Clarify one current study or training record.",
    "elements": [
      "PO2",
      "AP3"
    ],
    "components": [
      "studies",
      "academic"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "concurrent",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use actual study and credit records where present. This component does not require every high-school student to be enrolled in college.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What study, college-credit course or training are you discussing?",
        "hint": "It is valid to be exploring rather than already enrolled.",
        "starter": "My current situation is ___."
      },
      {
        "id": "q2",
        "text": "What progress or record should be confirmed?",
        "hint": "Identify the course, institution or next-stage question without inventing credits.",
        "starter": "I need to confirm ___ with ___."
      },
      {
        "id": "q3",
        "text": "How does this affect your next step after high school?",
        "hint": "Connect the update to a goal or course decision.",
        "starter": "This affects my plan by ___; next I will ___."
      }
    ]
  },
  {
    "id": "scholarship-next-step",
    "title": "One scholarship or grant to investigate",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Evaluate one funding opportunity and its next step.",
    "elements": [
      "PFL1",
      "PFL2"
    ],
    "components": [
      "aid"
    ],
    "sources": [
      {
        "id": "aid",
        "locator": ""
      },
      {
        "id": "casfa",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Track planning progress and assistance without storing financial forms or treating an application as an award.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What scholarship, grant or other funding opportunity are you considering?",
        "hint": "Use a trusted source you have already found, or identify a search question.",
        "starter": "I am investigating ___ from ___."
      },
      {
        "id": "q2",
        "text": "What eligibility, deadline or obligation needs checking?",
        "hint": "Mark unverified information as a question; never promise an award.",
        "starter": "I need to check ___ with ___."
      },
      {
        "id": "q3",
        "text": "What is the next action and who can help?",
        "hint": "Keep financial forms in the appropriate application system.",
        "starter": "I will ___ with help from ___ by ___."
      }
    ]
  },
  {
    "id": "aid-help",
    "title": "Ask for financial-aid help",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Name one aid question and agree how to get help.",
    "elements": [
      "PFL1"
    ],
    "components": [
      "awareness",
      "aid"
    ],
    "sources": [
      {
        "id": "aid",
        "locator": ""
      },
      {
        "id": "casfa",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Record student and parent awareness and any actual help request separately in component documentation. Do not infer eligibility from identity.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What aid topic or form would you like help understanding?",
        "hint": "You can ask about FAFSA, CASFA, funding types or where to get appropriate advice.",
        "starter": "I would like help understanding ___."
      },
      {
        "id": "q2",
        "text": "What question will you take to an advisor or financial-aid office?",
        "hint": "Do not include tax figures, immigration details, passwords or account numbers.",
        "starter": "My question is ___."
      },
      {
        "id": "q3",
        "text": "Who will help and when should there be a check-in?",
        "hint": "If help has been requested, identify the agreed follow-up.",
        "starter": "___ will help with ___ by ___."
      }
    ]
  },
  {
    "id": "registered-apprenticeship",
    "title": "Explore one registered apprenticeship",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Identify a program question and appropriate exploration support.",
    "elements": [
      "CA1",
      "PO2",
      "ES1"
    ],
    "components": [
      "apprentice"
    ],
    "sources": [
      {
        "id": "apprenticeship",
        "locator": ""
      },
      {
        "id": "icap-rules",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Document assistance to the student and family. Exploration is different from verified program registration, acceptance or enrollment.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What field or registered apprenticeship interests you?",
        "hint": "Use the official resource or a known provider; registration still needs confirmation.",
        "starter": "I want to explore ___."
      },
      {
        "id": "q2",
        "text": "What would you like to confirm about entry or training?",
        "hint": "Consider age, preparation, location, paid learning or credential requirements.",
        "starter": "I need to confirm ___ with ___."
      },
      {
        "id": "q3",
        "text": "What support will help you and your family explore it?",
        "hint": "Name an actual assistance step or one still to arrange.",
        "starter": "A useful next step with ___ is ___."
      }
    ]
  },
  {
    "id": "pathway-information",
    "title": "Questions about pathways available to me",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Choose one pathway topic to discuss with school staff.",
    "elements": [
      "PO2",
      "CA1"
    ],
    "components": [
      "pathways"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "concurrent",
        "locator": ""
      },
      {
        "id": "apprenticeship",
        "locator": ""
      },
      {
        "id": "aid",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This question sheet does not replace the school’s required student explanation or written parent/guardian information and delivery record.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which pathway topic do you want to understand better?",
        "hint": "Consider concurrent enrollment, career and teaching pathways, military opportunities or financial aid.",
        "starter": "I want to understand ___."
      },
      {
        "id": "q2",
        "text": "What question matters most for your situation?",
        "hint": "Use the school’s current written information and confirm local availability.",
        "starter": "My main question is ___."
      },
      {
        "id": "q3",
        "text": "What explanation, family information or course-planning help is needed next?",
        "hint": "Name a responsible school contact and a follow-up.",
        "starter": "___ will help us check ___ by ___."
      }
    ]
  },
  {
    "id": "portfolio-access",
    "title": "How can I find my plan and records?",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Clarify one access question with the school.",
    "elements": [
      "SA3",
      "PO1"
    ],
    "components": [
      "access"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "icap-model",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Keep the school’s written access instructions and record locations. This worksheet alone does not provide access to underlying evidence.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What part of your plan or portfolio would you like to see?",
        "hint": "A portfolio may use several approved school systems or paper files.",
        "starter": "I would like to find ___."
      },
      {
        "id": "q2",
        "text": "What do the school’s written access instructions say to do?",
        "hint": "Use a staff role or approved process; never write passwords.",
        "starter": "The instructions say to contact or use ___."
      },
      {
        "id": "q3",
        "text": "What access question or correction should be followed up?",
        "hint": "Name the school contact and next step.",
        "starter": "I will ask ___ about ___."
      }
    ]
  },
  {
    "id": "portfolio-transfer",
    "title": "Prepare one portfolio transfer follow-up",
    "version": "1",
    "status": "superseded",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Check a record or access arrangement needed for an authorized transfer.",
    "elements": [],
    "components": [
      "access"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use staff-controlled transfer and disclosure procedures. A completed worksheet is not proof that the full portfolio was transferred.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which portfolio component or record needs transfer attention?",
        "hint": "Use the receiving school’s authorized request and district process.",
        "starter": "The record or component to check is ___."
      },
      {
        "id": "q2",
        "text": "Where is it kept, who maintains it, and what arrangement is needed?",
        "hint": "An index is not the underlying evidence. No public sharing links or credentials.",
        "starter": "The approved location and custodian are ___; the arrangement is ___."
      },
      {
        "id": "q3",
        "text": "Who will confirm secure delivery or access, and when?",
        "hint": "Verify the recipient, purpose and applicable disclosure basis separately.",
        "starter": "___ will confirm ___ by ___."
      }
    ]
  },
  {
    "id": "wbl-reflection",
    "title": "A work-connected learning takeaway",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Reflect on one classroom-to-work connection.",
    "elements": [
      "ES2",
      "PA2",
      "AP2"
    ],
    "components": [
      "experience"
    ],
    "sources": [
      {
        "id": "hs-quality",
        "locator": "pp. 2, 3, 4"
      },
      {
        "id": "essential-skills",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This learning reflection is separate from funded work-course records, attendance, agreements and funding eligibility.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What work-connected activity did you participate in?",
        "hint": "For a future activity, use Planned and describe what you hope to learn.",
        "starter": "My completed or planned activity is ___."
      },
      {
        "id": "q2",
        "text": "What skill, task or career insight stood out?",
        "hint": "Describe a specific action or observation.",
        "starter": "I noticed or practiced ___, which showed me ___."
      },
      {
        "id": "q3",
        "text": "What does that mean for your next learning or planning step?",
        "hint": "Connect it to a course, career question or skill to practice.",
        "starter": "My next step is ___ because ___."
      }
    ]
  },
  {
    "id": "wbl-course-check",
    "title": "Check one work-based learning course record",
    "version": "1",
    "status": "superseded",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Identify the ICAP fields and school records needing attention.",
    "elements": [],
    "components": [
      "wbl"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "The student’s name is attached through the portfolio. Use the current audit-year funding guidance; these ICAP fields alone do not establish funding eligibility.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What course or opportunity and term are being documented?",
        "hint": "Use the actual school record and record its updated date in the activity record.",
        "starter": "The course or opportunity is ___ in term ___."
      },
      {
        "id": "q2",
        "text": "How does it connect to the student’s education or career goal?",
        "hint": "Use the recorded goal and a specific learning connection.",
        "starter": "This connects to ___ through ___."
      },
      {
        "id": "q3",
        "text": "Which supporting school records or review remain outstanding?",
        "hint": "Check current-year course, schedule and applicable attendance/funding documentation with the responsible office.",
        "starter": "___ will confirm the supporting records or next action ___ by ___."
      }
    ]
  },
  {
    "id": "goal-benchmark",
    "title": "One goal and this year’s benchmark",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Turn a current direction into one reviewable action.",
    "elements": [
      "PA3",
      "SA2"
    ],
    "components": [
      "career"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "icap-model",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Record the actual written goal and yearly benchmark in the plan. This worksheet does not prove the action occurred.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What possible direction or goal are you exploring?",
        "hint": "Choose a direction that is meaningful now, including exploration.",
        "starter": "My current goal is ___.",
        "contextKey": "goal"
      },
      {
        "id": "q2",
        "text": "What one action could show progress this year?",
        "hint": "Name something observable, such as a comparison or conversation.",
        "starter": "Progress this year could look like ___.",
        "contextKey": "benchmark"
      },
      {
        "id": "q3",
        "text": "Who will help, and when will you check progress?",
        "hint": "Choose an agreed date or term; leave an unconfirmed date as a question.",
        "starter": "With help from ___, I will check ___ by ___."
      }
    ]
  },
  {
    "id": "career-information",
    "title": "Check one career information source",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Use a reliable source to sharpen a career question.",
    "elements": [
      "CA1",
      "CA2",
      "ES1"
    ],
    "components": [
      "career"
    ],
    "sources": [
      {
        "id": "career-journey",
        "locator": ""
      },
      {
        "id": "hs-quality",
        "locator": "pp. 1, 4"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review source use and interpretation, not just whether a site was opened.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What role, occupation or pathway are you investigating?",
        "hint": "A job is a particular position; an occupation groups similar work; a career can develop across roles over time.",
        "starter": "I am investigating ___."
      },
      {
        "id": "q2",
        "text": "What fact from a source seems useful, and what is its context?",
        "hint": "For wages or demand, note place, date and whether the figure is an estimate.",
        "starter": "The source ___ says ___ for ___ as of ___."
      },
      {
        "id": "q3",
        "text": "What should you verify before using that fact in your plan?",
        "hint": "Pay and openings can change; one statistic does not determine your future.",
        "starter": "Before relying on it, I will check ___."
      }
    ]
  },
  {
    "id": "funding-choices",
    "title": "Compare two ways to pay",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Distinguish aid types and one obligation or question.",
    "elements": [
      "PFL1",
      "PFL2"
    ],
    "components": [
      "financial",
      "aid"
    ],
    "sources": [
      {
        "id": "aid",
        "locator": ""
      },
      {
        "id": "cof",
        "locator": ""
      },
      {
        "id": "casfa",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "Aid types have different conditions. Borrowing may need repayment; work-study involves work. Check the provider’s current terms.",
    "evidenceNote": "A comparison supports understanding and planning; institutions determine program eligibility and actual aid.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What two funding options are you comparing?",
        "hint": "For example, a grant or scholarship, work-study, a loan or an applicable COF stipend.",
        "starter": "I am comparing ___ and ___. "
      },
      {
        "id": "q2",
        "text": "What is one difference in eligibility, repayment or participation?",
        "hint": "Confirm details with the provider. COF application and institutional authorization are separate steps.",
        "starter": "An important difference or question is ___. "
      },
      {
        "id": "q3",
        "text": "Who can help you verify which option fits?",
        "hint": "Do not enter individual aid-index values or private household data.",
        "starter": "I will ask ___ to clarify ___."
      }
    ]
  },
  {
    "id": "aid-vocabulary",
    "title": "Explain one financial-aid idea",
    "version": "1",
    "status": "superseded",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Practice one current aid concept in your own words.",
    "elements": [
      "PFL1"
    ],
    "components": [
      "financial",
      "awareness"
    ],
    "sources": [
      {
        "id": "aid",
        "locator": ""
      },
      {
        "id": "casfa",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review understanding and the next question. An SAI is an aid-calculation index, not a personal invoice; do not record its individual value.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which idea would you like to explain more clearly?",
        "hint": "Choose cost of attendance, net cost, grant, scholarship, loan, work-study or Student Aid Index (SAI).",
        "starter": "The idea I want to understand is ___. "
      },
      {
        "id": "q2",
        "text": "How would you explain it to someone else?",
        "hint": "Use a sample situation, not your personal financial information.",
        "starter": "In my own words, it means ___. "
      },
      {
        "id": "q3",
        "text": "What question remains, and where will you check it?",
        "hint": "Use the government links or a financial-aid office.",
        "starter": "I still want to check ___ with ___."
      }
    ]
  },
  {
    "id": "family-information-check",
    "title": "Check one family information follow-up",
    "version": "1",
    "status": "superseded",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Prepare or verify a specific pathway-information delivery step.",
    "elements": [],
    "components": [
      "pathways",
      "awareness"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "aid",
        "locator": ""
      },
      {
        "id": "concurrent",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This is a staff check, not a preapproved legal notice or proof of all required delivery. Use district-approved materials and records.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "Which student explanation or written family information needs attention?",
        "hint": "Check the school’s current notice covers concurrent enrollment, career and teaching pathways, military opportunities and aid as applicable.",
        "starter": "The topic or notice to check is ___. "
      },
      {
        "id": "q2",
        "text": "What actual notice version, recipient group and delivery record can be located?",
        "hint": "Do not infer delivery from a drafted handout. Keep recipient details in the approved system.",
        "starter": "The approved record is ___, dated ___; its custodian is ___. "
      },
      {
        "id": "q3",
        "text": "What requested assistance or follow-up has an owner?",
        "hint": "Record actual requests separately from awareness or receipt.",
        "starter": "___ will follow up on ___ by ___."
      }
    ]
  },
  {
    "id": "evidence-explanation",
    "title": "Explain what one record demonstrates",
    "version": "1",
    "status": "superseded",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Prepare a clear, specific evidence-review rationale.",
    "elements": [],
    "components": [
      "access",
      "annual"
    ],
    "sources": [
      {
        "id": "icap-rules",
        "locator": ""
      },
      {
        "id": "icap-model",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use the actual record and component-specific checks. This preparation worksheet does not itself mark anything Reviewed.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "id": "q1",
        "text": "What record or work did you actually check?",
        "hint": "Identify its date, approved location and custodian in the component or activity review.",
        "starter": "I checked ___ from ___."
      },
      {
        "id": "q2",
        "text": "What does it demonstrate for the selected claim or component?",
        "hint": "Name the relevant detail. A filename, score or participation label may be insufficient.",
        "starter": "It supports ___ because the record shows ___. "
      },
      {
        "id": "q3",
        "text": "What limitation, uncertainty or follow-up remains?",
        "hint": "Keep learning claims, service delivery and legal-component decisions separate.",
        "starter": "I still need ___, so ___ will follow up by ___."
      }
    ]
  },
  {
    "id": "career-conversation",
    "title": "My interests and next exploration",
    "version": "3",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Connect one interest or strength to a small exploration step.",
    "elements": [
      "SA1",
      "PA1",
      "PA3"
    ],
    "components": [
      "career"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 2"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      },
      {
        "id": "career-journey-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review the student’s explanation of an interest and its connection to exploration. An interest score alone is insufficient.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick an interest or strength you want to explore.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Helping people",
          "Making or fixing things",
          "Art or design",
          "Solving problems"
        ],
        "example": "I enjoy figuring out why a bike will not work.",
        "starter": "I enjoy ___ because ___.",
        "id": "step-1",
        "contextKey": "studentVoice"
      },
      {
        "text": "Name one possible job, training route or future activity linked to it.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A job you have seen",
          "A certificate or degree",
          "An apprenticeship",
          "Not sure yet"
        ],
        "example": "I want to learn what a bicycle mechanic does.",
        "starter": "One possibility I want to explore is ___.",
        "id": "step-2",
        "contextKey": "goal"
      },
      {
        "text": "Choose a small next step and someone who could help.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Ask a teacher",
          "Watch a career demonstration",
          "Try a class activity",
          "Talk with a counselor"
        ],
        "example": "I will ask my technology teacher about a repair project this week.",
        "starter": "I will ___ with help from ___ by ___.",
        "id": "step-3",
        "contextKey": "nextStep"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "annual-reflection",
    "title": "My annual planning reflection",
    "version": "3",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Revisit what matters, what changed and the next step.",
    "elements": [
      "PA3",
      "PO1",
      "AP3"
    ],
    "components": [
      "annual",
      "career"
    ],
    "sources": [
      {
        "id": "icap-model-review-20261130",
        "locator": ""
      },
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2, 3"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-model-full",
        "locator": "Instructions for Use; Student Experience and relevant I/C/A/P domain"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Record the actual review date and participants separately. A blank worksheet is not evidence that an annual conversation occurred.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick one part of your plan that matters to you now.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "An interest",
          "A course",
          "A future option",
          "A support you value"
        ],
        "example": "Learning a hands-on skill matters to me.",
        "starter": "Right now, ___ matters to me.",
        "id": "step-1",
        "contextKey": "studentVoice"
      },
      {
        "text": "What changed, or what do you want to keep?",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A new interest",
          "A useful experience",
          "A changed goal",
          "Something that still fits"
        ],
        "example": "After an art project, I want to explore design as well as construction.",
        "starter": "I want to keep or change ___ because ___.",
        "id": "step-2",
        "contextKey": "annualChanges"
      },
      {
        "text": "Choose one action to work on this year.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Explore a route",
          "Plan a course",
          "Practice a skill",
          "Ask for help"
        ],
        "example": "I will compare two training programs before course selection.",
        "starter": "This year I will ___.",
        "id": "step-3",
        "contextKey": "benchmark"
      },
      {
        "text": "Choose who will help and a check-in date.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Counselor",
          "Teacher",
          "Family or support person",
          "School-approved mentor"
        ],
        "example": "My counselor and I will check my comparison next month.",
        "starter": "I will check progress with ___ on ___.",
        "id": "step-4",
        "contextKey": "nextStep"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "review-preparation",
    "title": "Prepare a useful annual review",
    "version": "3",
    "status": "published",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Choose a focus and prepare a short, student-led conversation.",
    "elements": [
      "SA1",
      "PA3",
      "AP3"
    ],
    "components": [
      "annual"
    ],
    "sources": [
      {
        "id": "icap-model-review-20261130",
        "locator": ""
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "icap-model-full",
        "locator": "Instructions for Use; Student Experience and relevant I/C/A/P domain"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This prepares a review; it does not document that the review happened.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one record or planning decision to revisit.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Previous goal",
          "Course sequence",
          "Student question",
          "An unfinished next step"
        ],
        "example": "Revisit the planned course sequence before spring registration.",
        "starter": "Review ___ because ___.",
        "id": "step-1"
      },
      {
        "text": "Prepare one question that gives the student a choice.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "What feels useful?",
          "What changed?",
          "What help would matter?",
          "What would you try?"
        ],
        "example": "Which part of your plan would you most like to discuss today?",
        "starter": "Ask the student: ___.",
        "id": "step-2"
      },
      {
        "text": "Identify an access or support option to offer.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Language access",
          "Oral response",
          "Accessible format",
          "A different meeting time"
        ],
        "example": "Offer a spoken response and a translated family summary if requested.",
        "starter": "Offer ___ and confirm the student’s preference.",
        "id": "step-3"
      },
      {
        "text": "Choose where to record the discussion and next check-in.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Participants",
          "Student perspective",
          "Decision and owner",
          "Follow-up date"
        ],
        "example": "Record the student’s choice and a counselor check-in next month.",
        "starter": "Record ___ in ___; ___ will follow up on ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "self-management",
    "title": "One strategy for a challenging task",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Try or reflect on one manageable learning strategy.",
    "elements": [
      "SA2",
      "AP1"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 3"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "pp. 3–4: personal responsibility and perseverance"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Distinguish planned strategies from strategies used. Review a concrete example rather than a personality or wellness rating. Distinguish a planned strategy from actual practice, observed results and feedback. The Essential Skills developmental descriptions are cumulative and not a worksheet score or a grade-based label.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick one task that feels challenging.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Starting an assignment",
          "Staying focused",
          "Organizing materials",
          "Balancing commitments"
        ],
        "example": "Starting the first paragraph of my project feels difficult.",
        "starter": "I want to make ___ easier.",
        "id": "step-1"
      },
      {
        "text": "Choose one strategy to try.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Break it into steps",
          "Use a timer",
          "Ask for clarification",
          "Make a short checklist"
        ],
        "example": "I will list three small steps and start with the easiest one.",
        "starter": "I will try ___.",
        "id": "step-2"
      },
      {
        "text": "Record one result, or say the strategy has not been tried yet.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "What you finished",
          "What got easier",
          "What still felt hard",
          "Not tried yet"
        ],
        "example": "I finished the outline, but I still need help with the introduction.",
        "starter": "After trying it, I noticed ___.",
        "id": "step-3"
      },
      {
        "text": "Choose an adjustment and a time to check it.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Keep the strategy",
          "Make the step smaller",
          "Ask for feedback",
          "Change the approach"
        ],
        "example": "I will ask about the introduction tomorrow and check my progress Friday.",
        "starter": "Next I will ___ and check on ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "teamwork-leadership",
    "title": "My contribution to a team",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Reflect on one action that helped a group work together.",
    "elements": [
      "SA2",
      "SA3",
      "AP2",
      "ES2"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 3, 4"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "pp. 6–7: collaboration, communication and leadership"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use the action and reflection as evidence; membership in a club or group alone does not demonstrate teamwork.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick one team task you took part in.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Class project",
          "Club",
          "Sports or performance",
          "Community activity"
        ],
        "example": "Our class group made a presentation about local water use.",
        "starter": "Our group worked on ___.",
        "id": "step-1"
      },
      {
        "text": "Name one action you took to help the group.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Listen to another view",
          "Share a role",
          "Invite someone in",
          "Help resolve a disagreement"
        ],
        "example": "I asked a quiet group member which part they wanted to explain.",
        "starter": "I helped by ___.",
        "id": "step-2"
      },
      {
        "text": "What effect did it have on the group?",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Clearer roles",
          "More participation",
          "A better idea",
          "Something to improve"
        ],
        "example": "Everyone chose a role, so we stopped repeating the same work.",
        "starter": "My action helped or affected the group by ___.",
        "id": "step-3"
      },
      {
        "text": "Choose one thing to repeat or improve.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Listen first",
          "Check agreement",
          "Share responsibility",
          "Ask for feedback"
        ],
        "example": "Next time I will check that everyone understands the deadline.",
        "starter": "Next time I will ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "support-network",
    "title": "Who can help with my next step?",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Identify a useful support role and a way to ask for help.",
    "elements": [
      "SA3",
      "EE3"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 3"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      },
      {
        "id": "accessible-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "A support map identifies possible help. Record a real help-seeking interaction separately if claiming it occurred.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick one planning question where help would be useful.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Course choice",
          "Career information",
          "Applications",
          "Access to an opportunity"
        ],
        "example": "I need help finding a course connected to healthcare.",
        "starter": "I would like help with ___.",
        "id": "step-1"
      },
      {
        "text": "Choose a trusted role and prepare a request.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Counselor",
          "Teacher",
          "Family or support person",
          "Approved mentor"
        ],
        "example": "I will ask my counselor about course options at our next check-in.",
        "starter": "I will ask ___: “Could you help me ___?” by ___.",
        "id": "step-2"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "self-advocacy",
    "title": "Practice asking for what I need",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Prepare one clear, respectful request.",
    "elements": [
      "SA3",
      "AP1",
      "EE3"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 3"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      },
      {
        "id": "accessible-review-20261130",
        "locator": ""
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "pp. 6–7: communication and self-advocacy"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review a prepared request or reflection on using it. Do not equate a request with approval of an accommodation.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one change or support that could help you participate.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Clearer instructions",
          "Accessible materials",
          "A quieter space",
          "Help arranging a meeting"
        ],
        "example": "A written checklist would help me follow the project steps.",
        "starter": "It would help me to have ___.",
        "id": "step-1"
      },
      {
        "text": "Practice a short request to the right person.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Say what you need",
          "Explain how it helps",
          "Ask a question",
          "Choose spoken or written"
        ],
        "example": "Could we use a written checklist so I can track the project steps?",
        "starter": "Could we ___ so I can ___?",
        "id": "step-2"
      },
      {
        "text": "Choose a follow-up if that option is unavailable.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Ask about an alternative",
          "Meet with an advisor",
          "Clarify the process",
          "Agree on a check-in"
        ],
        "example": "If a checklist is unavailable, I will ask to review the steps together.",
        "starter": "If needed, I will ___ with ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "career-assumptions",
    "title": "Question an assumption about a career",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Compare one assumption with a useful information source.",
    "elements": [
      "CA2",
      "CA1"
    ],
    "components": [
      "career"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1"
      },
      {
        "id": "career-journey-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use the student’s reasoning and source. Do not infer beliefs or career suitability from identity.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick an assumption about a career to question.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Who can do the work",
          "Training needed",
          "Where jobs exist",
          "Pay or working conditions"
        ],
        "example": "I assumed all design jobs require moving to a large city.",
        "starter": "An assumption I want to check is ___.",
        "id": "step-1"
      },
      {
        "text": "Name information that challenges it or leaves a question.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Official career profile",
          "Program information",
          "A professional’s experience",
          "Another perspective"
        ],
        "example": "A local program lists several nearby design employers; I still need to check current openings.",
        "starter": "I found ___; I still need to check ___.",
        "id": "step-2"
      },
      {
        "text": "Choose what to explore next.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A different route",
          "Another location",
          "An entry requirement",
          "A second source"
        ],
        "example": "I will compare local options with one option in another region.",
        "starter": "Next I will explore ___ because ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "professional-responsibility",
    "title": "A responsible choice at work",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Think through one ethical or social responsibility.",
    "elements": [
      "CA4",
      "SA2"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "p. 6: character and ethical decisions"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "A scenario response shows reasoning in that situation; it is not an overall character or employability score.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose a responsibility in a field you are exploring.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Safety",
          "Honesty",
          "Privacy",
          "Fair treatment"
        ],
        "example": "A repair worker needs to report a safety problem honestly.",
        "starter": "In ___, one responsibility is ___.",
        "id": "step-1"
      },
      {
        "text": "Name who could be affected and a responsible action.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Customer",
          "Coworker",
          "Community",
          "People whose information is used"
        ],
        "example": "Reporting a faulty part protects the customer and coworkers.",
        "starter": "___ could be affected, so I would ___.",
        "id": "step-2"
      },
      {
        "text": "Pick a habit that would help someone carry out that action.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Pause and check",
          "Follow instructions",
          "Ask a supervisor",
          "Document accurately"
        ],
        "example": "I would check the safety procedure before continuing the repair.",
        "starter": "A useful habit is ___ because ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "community-access",
    "title": "Make one opportunity easier to access",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Connect an opportunity to a practical support action.",
    "elements": [
      "EE1",
      "EE3"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 3"
      },
      {
        "id": "icap-model-review-20261130",
        "locator": ""
      },
      {
        "id": "accessible-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-model-full",
        "locator": "Instructions for Use; Student Experience and relevant I/C/A/P domain"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Document access and follow-up separately from participation. A missing opportunity is not a student failure.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick an opportunity you would like to access.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Course",
          "Club or event",
          "Career visit",
          "Training information"
        ],
        "example": "I would like to attend a career demonstration after school.",
        "starter": "I would like to try ___.",
        "id": "step-1"
      },
      {
        "text": "Choose one practical support that would help.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Transport",
          "Scheduling",
          "Accessible information",
          "Equipment or fee information"
        ],
        "example": "An in-school session would help when after-school transport is unavailable.",
        "starter": "It would be easier to participate if ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a person to ask about that support or an alternative.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Counselor",
          "Activity organizer",
          "Teacher",
          "Student support office"
        ],
        "example": "I will ask the organizer whether a daytime session is available.",
        "starter": "I will ask ___ about ___ by ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "community-participation",
    "title": "An activity where I can contribute",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Reflect on a positive community or school connection.",
    "elements": [
      "EE2",
      "PA1",
      "EE1"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2, 3"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use a student-selected example and reflection. Do not collect judgments about peers or assign risk labels.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose an activity where you participate or would like to try.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "School group",
          "Community project",
          "Library activity",
          "Creative or recreation group"
        ],
        "example": "I would like to help with a library event.",
        "starter": "An activity I chose is ___.",
        "id": "step-1"
      },
      {
        "text": "Name something you contributed, learned or want to practice.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Helping others",
          "Planning",
          "Creating something",
          "Working with new people"
        ],
        "example": "I helped arrange materials and learned to explain the activity to visitors.",
        "starter": "I contributed or want to practice ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a next step that would help you stay connected.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Find a meeting time",
          "Ask about access",
          "Return to an activity",
          "Invite support"
        ],
        "example": "I will ask the library organizer when the next event is.",
        "starter": "My next step is ___ with help from ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "academic-strategy",
    "title": "One academic habit to practice",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Choose a strategy for a real course task.",
    "elements": [
      "AP1",
      "SA2"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 3"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "pp. 4, 7: self-direction and task/time management"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review actual use of a strategy and its result; a transcript or grade alone does not show the learning process.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick one course task and its deadline.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Reading",
          "Project",
          "Practice problems",
          "A missed assignment"
        ],
        "example": "My science project outline is due Friday.",
        "starter": "I need to complete ___ by ___.",
        "id": "step-1"
      },
      {
        "text": "Choose a study or organization strategy.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Calendar reminder",
          "Small work blocks",
          "Checklist",
          "Ask the teacher"
        ],
        "example": "I will finish one outline section in each short work block.",
        "starter": "I will use ___ to ___.",
        "id": "step-2"
      },
      {
        "text": "Say how and when you will check whether it helped.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Finished step",
          "Work sample",
          "Teacher feedback",
          "Review a checklist"
        ],
        "example": "On Friday I will check whether each outline section is complete.",
        "starter": "On ___ I will check ___ and adjust ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "classroom-career",
    "title": "A classroom skill I can use beyond school",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Connect one piece of work to a transferable skill.",
    "elements": [
      "AP2",
      "ES2",
      "ES3"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 3, 4"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "pp. 6–7: transferable civic/interpersonal and professional skills"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review the work and explanation together. Do not import historical academic-standards codes as current requirements.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose a class task and a skill you used.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Explain an idea",
          "Work with others",
          "Solve a problem",
          "Use technology"
        ],
        "example": "I used a spreadsheet to compare results in science class.",
        "starter": "In ___, I used ___.",
        "id": "step-1"
      },
      {
        "text": "Name a career or community task where the skill could help.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Explain instructions",
          "Track information",
          "Compare options",
          "Plan with a team"
        ],
        "example": "A community organizer could use a spreadsheet to track event supplies.",
        "starter": "This could help with ___ because ___.",
        "id": "step-2"
      },
      {
        "text": "Point to a work sample or feedback showing how you used it.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A draft",
          "A completed product",
          "An observation",
          "Feedback received"
        ],
        "example": "My table and the teacher’s comments show how I checked the totals.",
        "starter": "My ___ shows ___; I will improve ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "pathway-comparison",
    "title": "Two possible routes after high school",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Compare two options and choose one question to investigate.",
    "elements": [
      "CA1",
      "PO2",
      "PA3"
    ],
    "components": [
      "career",
      "financial"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 2"
      },
      {
        "id": "career-journey-review-20261130",
        "locator": ""
      },
      {
        "id": "admissions-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This is a brief comparison, not a complete cost or eligibility determination. Review sources and the student’s reasons.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose route A and one feature that appeals to you.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Two-year college",
          "Four-year college",
          "Apprenticeship",
          "Technical training or work"
        ],
        "example": "Route A is a technical certificate because I like focused hands-on training.",
        "starter": "Route A is ___; I like ___.",
        "id": "step-1"
      },
      {
        "text": "Choose route B and one feature that appeals to you.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Another training route",
          "A different institution",
          "An employment route",
          "Service or military exploration"
        ],
        "example": "Route B is an apprenticeship because I want to explore learning while working.",
        "starter": "Route B is ___; I like ___.",
        "id": "step-2"
      },
      {
        "text": "Compare one difference that matters to you.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Time",
          "Costs and pay",
          "Entry requirements",
          "Location or access"
        ],
        "example": "I need to compare the training schedules and transport for each route.",
        "starter": "One difference is ___; it matters because ___.",
        "id": "step-3"
      },
      {
        "text": "Choose one detail to confirm before deciding.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Provider’s requirements",
          "Current costs",
          "Availability in another region",
          "Support options"
        ],
        "example": "I will ask each provider about entry requirements before choosing.",
        "starter": "I will check ___ with ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "assessment-to-plan",
    "title": "What I take from an assessment",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Interpret one result alongside your own experience.",
    "elements": [
      "PO1",
      "SA1"
    ],
    "components": [
      "assessment",
      "career"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 2"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Assessment interpretation does not replace score records, district placement decisions or an applicable intervention plan.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Name the assessment or discovery activity you are discussing.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Interest survey",
          "Skill activity",
          "Course assessment",
          "A guided conversation"
        ],
        "example": "I am discussing the interest survey completed in advisory.",
        "starter": "The activity was ___.",
        "id": "step-1"
      },
      {
        "text": "Choose a result and compare it with your own experience.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Seems accurate",
          "Surprising",
          "Does not fit yet",
          "Missing information"
        ],
        "example": "The survey suggested practical work; I enjoy building models but want to explore other options too.",
        "starter": "The result ___ seems ___ because ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a question or next step that follows.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Try an activity",
          "Ask about the result",
          "Explore another option",
          "Review a work sample"
        ],
        "example": "I will try a design activity before deciding whether the suggestion fits.",
        "starter": "Next I will ___ to learn ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "course-plan",
    "title": "One course choice and my future goal",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Connect one course decision to your current direction.",
    "elements": [
      "AP3",
      "PO1"
    ],
    "components": [
      "sequence",
      "academic"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2, 3"
      },
      {
        "id": "admissions-review-20261130",
        "locator": ""
      },
      {
        "id": "concurrent-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "Local graduation requirements, college admission recommendations and a program’s prerequisites are different checks. For concurrent enrollment, confirm school approval, availability, college requirements, costs and credit handling.",
    "evidenceNote": "Reference the authoritative course plan and counselor review. This worksheet alone does not establish credits or graduation eligibility.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Name a future direction or interest to guide this course choice.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Career interest",
          "Training route",
          "Subject you enjoy",
          "Still exploring"
        ],
        "example": "I am exploring a future working with buildings.",
        "starter": "My current direction or interest is ___.",
        "id": "step-1"
      },
      {
        "text": "Name a course or sequence step that could support it.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Next prerequisite",
          "CTE course",
          "Arts course",
          "AP, IB or concurrent enrollment"
        ],
        "example": "A design course could help me explore how buildings are planned.",
        "starter": "I am considering ___ because ___.",
        "id": "step-2"
      },
      {
        "text": "Choose one requirement or access detail to confirm.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Local graduation credits",
          "Program prerequisites",
          "Course availability",
          "Costs and support"
        ],
        "example": "I need to check the prerequisite and whether the course fits my graduation plan.",
        "starter": "I need to confirm ___.",
        "id": "step-3"
      },
      {
        "text": "Choose who to ask and when.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "School counselor",
          "Course teacher",
          "College advisor",
          "Program contact"
        ],
        "example": "I will ask my counselor before course requests close.",
        "starter": "I will ask ___ about ___ by ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "mentor-interview",
    "title": "What I learned from a career conversation",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Capture one insight from an informational interview or mentor check-in.",
    "elements": [
      "PA2",
      "CA1",
      "ES1"
    ],
    "components": [
      "experience",
      "career"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 2, 4"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      },
      {
        "id": "apprenticeship-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use after a real conversation. To prepare for a future interview, record questions and keep the activity marked Planned.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Identify the work role you learned about and the conversation date.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Career speaker",
          "Approved mentor",
          "Informational interview",
          "Job-shadow conversation"
        ],
        "example": "I spoke with a veterinary technician during a school career event.",
        "starter": "On ___, I learned about the role of ___.",
        "id": "step-1"
      },
      {
        "text": "Pick one useful insight from the conversation.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Typical task",
          "Preparation",
          "Workplace skill",
          "A challenge or reward"
        ],
        "example": "I learned that explaining care instructions is an important part of the role.",
        "starter": "One useful insight was ___.",
        "id": "step-2"
      },
      {
        "text": "Choose an entry or access question still to check.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Training",
          "Location",
          "Transport",
          "Available exploration opportunities"
        ],
        "example": "I want to check which nearby programs offer the training.",
        "starter": "I still need to check ___.",
        "id": "step-3"
      },
      {
        "text": "Choose how to use the insight.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Explore a course",
          "Practice a skill",
          "Ask a follow-up",
          "Compare another role"
        ],
        "example": "I will practice explaining an instruction in my next class project.",
        "starter": "I will use this by ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "employability-practice",
    "title": "Practice one skill and use feedback",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Reflect on a specific attempt and choose an improvement.",
    "elements": [
      "ES2",
      "ES3",
      "AP2"
    ],
    "components": [],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 3, 4"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "pp. 3–7: practice, feedback and cumulative skill development"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Review actual practice and reflection. Attending an experience does not automatically demonstrate a skill. Distinguish a planned strategy from actual practice, observed results and feedback. The Essential Skills developmental descriptions are cumulative and not a worksheet score or a grade-based label.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one skill and a real task where you practiced it.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Communication",
          "Teamwork",
          "Time management",
          "Problem solving"
        ],
        "example": "I practiced giving clear instructions during a group project.",
        "starter": "I practiced ___ while ___.",
        "id": "step-1"
      },
      {
        "text": "Name one action you took.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Planned steps",
          "Listened",
          "Checked information",
          "Asked for help"
        ],
        "example": "I explained the steps and asked a teammate to summarize them.",
        "starter": "I tried ___.",
        "id": "step-2"
      },
      {
        "text": "Record one observation or piece of feedback.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "What worked",
          "What was unclear",
          "A work sample",
          "Another person’s feedback"
        ],
        "example": "My teammate said the first step was clear but the deadline was missing.",
        "starter": "I noticed or heard ___.",
        "id": "step-3"
      },
      {
        "text": "Choose a small change to try next.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Clarify an instruction",
          "Practice again",
          "Adjust timing",
          "Seek another perspective"
        ],
        "example": "Next time I will include the deadline before asking for questions.",
        "starter": "Next time I will ___ and check ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "interview-practice",
    "title": "Prepare one interview example",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Build a short, truthful example for an interview or application.",
    "elements": [
      "PO3",
      "ES2"
    ],
    "components": [
      "applications"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2, 4"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "p. 6: communication for purpose and audience"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "A prepared example supports interview practice; a submitted application or resume is a separate record.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose a real experience you can discuss.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Class project",
          "Helping someone",
          "Work or volunteering",
          "An activity or responsibility"
        ],
        "example": "I helped organize materials for a school performance.",
        "starter": "My example is ___.",
        "id": "step-1"
      },
      {
        "text": "Name one action you personally took.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Organized",
          "Explained",
          "Solved",
          "Checked or improved"
        ],
        "example": "I labeled the supply boxes so others could find materials quickly.",
        "starter": "I ___.",
        "id": "step-2"
      },
      {
        "text": "Describe the result without inventing numbers or achievements.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "What changed",
          "What you finished",
          "What you learned",
          "Feedback you received"
        ],
        "example": "People found their supplies more easily, and I learned to label clearly.",
        "starter": "The result or learning was ___.",
        "id": "step-3"
      },
      {
        "text": "Practice aloud and choose one improvement.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Shorter explanation",
          "Clearer action",
          "More accurate detail",
          "A follow-up question"
        ],
        "example": "I will shorten the setup and explain my own action more clearly.",
        "starter": "After practicing, I will improve ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "education-costs",
    "title": "Understand one education or training cost",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Identify a cost question and where to get reliable information.",
    "elements": [
      "PFL1",
      "PO2"
    ],
    "components": [
      "financial"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2, 4"
      },
      {
        "id": "aid-review-20261130",
        "locator": ""
      },
      {
        "id": "financial-standards-2022",
        "locator": "PDF pp. 20–24 (FL.11–FL.15), FL.HS.5.1–3"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "Compare the same time period. Include tuition, fees, books or tools, living costs and transport. Published cost, estimated net price and a final aid offer are different.",
    "evidenceNote": "Review the student’s understanding. Do not calculate an aid award or treat a listed tuition price as the whole cost.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick one education or training option and a time period.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A semester",
          "An academic year",
          "A certificate program",
          "A training period"
        ],
        "example": "I am comparing one academic year at a community college.",
        "starter": "My option is ___ for ___.",
        "id": "step-1"
      },
      {
        "text": "List a known cost and where the amount came from.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Tuition and fees",
          "Books or tools",
          "Housing and food",
          "Transport"
        ],
        "example": "The provider’s current cost page lists tuition; I still need to check tools.",
        "starter": "The ___ cost is ___ according to ___.",
        "id": "step-2"
      },
      {
        "text": "Identify a missing cost or an estimate to check.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A cost not listed",
          "Same time period?",
          "Published price or net price?",
          "Aid eligibility question"
        ],
        "example": "I need to check whether transport and books are included.",
        "starter": "I still need to confirm ___.",
        "id": "step-3"
      },
      {
        "text": "Choose one way to get an accurate answer.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Institution’s cost page",
          "Net price calculator",
          "Financial-aid office",
          "Training provider"
        ],
        "example": "I will ask the aid office which costs its estimate includes.",
        "starter": "I will check ___ with ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "sample-budget",
    "title": "A small practice budget",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Practice comparing possible income and expenses with sample amounts.",
    "elements": [
      "PFL2",
      "CA2"
    ],
    "components": [
      "financial"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 4"
      },
      {
        "id": "financial-literacy-review-20261130",
        "locator": ""
      },
      {
        "id": "career-journey-review-20261130",
        "locator": ""
      },
      {
        "id": "financial-standards-2022",
        "locator": "PDF pp. 21–24 (FL.12–FL.15), FL.HS.5.2–3"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "Use fictional amounts, not your household finances. Gross pay is before deductions; take-home pay is after deductions. Include needs, other expenses and a saving goal. This is a small practice example, not a full household financial plan.",
    "evidenceNote": "A sample budget demonstrates reasoning, not the student’s household finances or a guaranteed future salary.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose a sample monthly take-home income.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Use $1,200 for practice",
          "Use another fictional amount",
          "Use a classroom scenario"
        ],
        "example": "I will use $1,200 after deductions for this fictional month.",
        "starter": "My sample monthly take-home income is $___.",
        "id": "step-1"
      },
      {
        "text": "List sample expenses, including a saving goal.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Housing or food",
          "Transport",
          "Phone or tools",
          "Saving for a goal"
        ],
        "example": "My sample costs are $800 for needs, $100 for transport, and $100 for savings.",
        "starter": "My sample expenses and savings are ___; total $___.",
        "id": "step-2"
      },
      {
        "text": "Subtract the total expenses and savings from take-home income.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Money remaining",
          "Break-even",
          "A shortfall",
          "Need help with the calculation"
        ],
        "example": "With $1,200 income and $1,000 allocated, $200 remains.",
        "starter": "Income $___ minus total $___ leaves $___.",
        "id": "step-3"
      },
      {
        "text": "Choose one adjustment or change to investigate.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Different expense",
          "Unexpected cost",
          "Changed income",
          "Different location"
        ],
        "example": "If transport rises by $50, the sample remaining amount falls to $150.",
        "starter": "If ___ changes, I would ___ or ask ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "aid-practice",
    "title": "Reflect on financial-aid practice",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      12
    ],
    "domain": "P",
    "purpose": "Record a brief learning takeaway after approved aid practice.",
    "elements": [
      "PFL1"
    ],
    "components": [
      "aidPractice"
    ],
    "sources": [
      {
        "id": "aid-practice-law-review-20261130",
        "locator": "Signed act, section 2, PDF pp. 3–4"
      },
      {
        "id": "aid-review-20261130",
        "locator": ""
      },
      {
        "id": "casfa-review-20261130",
        "locator": ""
      },
      {
        "id": "financial-standards-2022",
        "locator": "PDF pp. 20–24 (FL.11–FL.15), FL.HS.5.1–3"
      },
      {
        "id": "financial-fact-sheet-2025",
        "locator": "pp. 1–2; course requirement and ICAP timing"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "Reflect on activities already offered or completed. “Not yet” and “need help” are valid. Never enter passwords, Social Security numbers, tax data or application answers. Staff confirm any application-practice exception separately.",
    "evidenceNote": "Separate eligibility-tool exposure, net-price-calculator exposure and sample FAFSA/CASFA practice. From 2027–28 the law applies during the graduation year. Affirmative decline or staff infeasibility concerns practice, not tool exposure. This reflection, a real application submission, and the separate financial-literacy course are distinct; staff verify underlying activity records and any exception.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Record your exposure to a federal financial-aid eligibility tool.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Explored with staff",
          "Discussed a demonstration",
          "Not yet explored",
          "Need help"
        ],
        "example": "I watched a staff demonstration and still have a question about the estimate.",
        "starter": "For the eligibility tool, I ___.",
        "id": "step-1"
      },
      {
        "text": "Record your exposure to a net price calculator.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Explored a calculator",
          "Discussed an example",
          "Not yet explored",
          "Need help"
        ],
        "example": "I discussed how a college’s estimated net price differs from its published cost.",
        "starter": "For the net price calculator, I ___.",
        "id": "step-2"
      },
      {
        "text": "Record the status of sample FAFSA or CASFA practice.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Practiced with sample data",
          "Not yet practiced",
          "Need assistance",
          "Ask staff about an exception"
        ],
        "example": "I practiced with fictional information; I did not submit a real application here.",
        "starter": "My application-practice status is ___.",
        "id": "step-3"
      },
      {
        "text": "Name one idea you learned or one question that remains.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Estimate versus award",
          "Aid year",
          "Application steps",
          "Where to get help"
        ],
        "example": "An estimate is not a final aid award; I need help with the next step.",
        "starter": "I learned ___ or still wonder ___.",
        "id": "step-4"
      },
      {
        "text": "Choose a next step with a staff member.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Arrange practice",
          "Clarify a concept",
          "Find official help",
          "Confirm staff follow-up"
        ],
        "example": "I will ask my advisor to arrange a practice session.",
        "starter": "I will ___ with ___ by ___.",
        "id": "step-5"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "transition-next-step",
    "title": "My first step after high school",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      11,
      12
    ],
    "domain": "P",
    "purpose": "Identify one immediate transition action and support.",
    "elements": [
      "PO3",
      "PA3",
      "EE3"
    ],
    "components": [
      "studies",
      "applications"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2, 3"
      },
      {
        "id": "icap-model-review-20261130",
        "locator": ""
      },
      {
        "id": "accessible-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-model-full",
        "locator": "Instructions for Use; Student Experience and relevant I/C/A/P domain"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This is a transition planning note, not proof of admission, enrollment, an accommodation or employment.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one thing you are preparing to do after high school.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Start work",
          "Begin training or college",
          "Service",
          "Continue exploring"
        ],
        "example": "I am preparing to start a training program.",
        "starter": "I am preparing to ___.",
        "id": "step-1"
      },
      {
        "text": "Pick one first action or deadline to confirm.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Orientation",
          "Travel plan",
          "Required materials",
          "A meeting with support staff"
        ],
        "example": "I need to confirm when orientation happens and what to bring.",
        "starter": "My first action is ___ by ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a support role and a backup next step.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Advisor",
          "Employer or training contact",
          "Student services",
          "Trusted support person"
        ],
        "example": "I will ask student services about access needs before orientation.",
        "starter": "___ can help me ___; if needed I will ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "family-conversation",
    "title": "A planning conversation with my family or support person",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Share one priority and agree on a useful question.",
    "elements": [
      "SA3",
      "PA3",
      "EE3"
    ],
    "components": [
      "awareness",
      "pathways"
    ],
    "sources": [
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-model-review-20261130",
        "locator": ""
      },
      {
        "id": "aid-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-model-full",
        "locator": "Instructions for Use; Student Experience and relevant I/C/A/P domain"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "A student reflection does not establish written family information delivery or both student and parent aid awareness. Staff record those facts separately.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one part of your plan to share.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Interest",
          "Course choice",
          "Possible route",
          "A question you have"
        ],
        "example": "I want my support person to know I am considering technical training.",
        "starter": "I would like to share ___.",
        "id": "step-1"
      },
      {
        "text": "Pick a question or practical support to discuss.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Compare options",
          "Plan a visit",
          "Understand costs",
          "Ask about an application"
        ],
        "example": "Could we discuss how to visit a training program?",
        "starter": "I would like to ask or discuss ___.",
        "id": "step-2"
      },
      {
        "text": "Record an agreed next step, or say the conversation is still planned.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A person to contact",
          "A visit",
          "A check-in date",
          "Conversation not yet held"
        ],
        "example": "We agreed to ask the counselor about a visit next week.",
        "starter": "Our next step or planned conversation is ___ on ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "academic-progress",
    "title": "My academic progress check-in",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Discuss one course concern or success and a next action.",
    "elements": [
      "AP1",
      "AP3"
    ],
    "components": [
      "academic"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Confirm courses, credit recovery, remediation and concurrent credits against authoritative records; this check-in alone does not establish them.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Pick one course or area of progress to discuss.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A success",
          "An unfinished credit",
          "Credit recovery",
          "Concurrent enrollment"
        ],
        "example": "I want to discuss whether my completed course credit appears on my record.",
        "starter": "I want to discuss ___.",
        "id": "step-1"
      },
      {
        "text": "Record what is known and what needs confirmation.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Course record",
          "Credit earned",
          "A missing entry",
          "Teacher feedback"
        ],
        "example": "I finished the course, but I need staff to verify that the credit was posted.",
        "starter": "I know ___; I need confirmation of ___.",
        "id": "step-2"
      },
      {
        "text": "Choose one action and a person who can help.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Check with counselor",
          "Ask a teacher",
          "Locate a record",
          "Schedule a progress review"
        ],
        "example": "I will ask my counselor to check the transcript at our next meeting.",
        "starter": "I will ___ with ___ by ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "arts-reflection",
    "title": "What I learned through the arts",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Connect an arts course or experience to your learning.",
    "elements": [
      "SA1",
      "AP2"
    ],
    "components": [
      "arts"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "pp. 5–6: creativity and communication"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "The arts component needs actual participation and grades for courses taken. Locate the course record; this reflection is supplementary.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose an arts course or experience.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Visual art",
          "Music",
          "Theatre",
          "Dance"
        ],
        "example": "I am reflecting on making a poster in visual arts.",
        "starter": "My arts course or experience is ___.",
        "id": "step-1"
      },
      {
        "text": "Describe one thing you created, practiced or revised.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A draft",
          "A performance",
          "An artistic choice",
          "Feedback you used"
        ],
        "example": "I revised the poster’s layout after classmates said the title was hard to read.",
        "starter": "I created or practiced ___ and learned ___.",
        "id": "step-2"
      },
      {
        "text": "Choose where that learning could help next.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Another course",
          "Communication",
          "Creative work",
          "A career interest"
        ],
        "example": "Clear layouts could help me communicate information in many jobs.",
        "starter": "I could use ___ in ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "learning-support",
    "title": "One learning support to discuss",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "A",
    "purpose": "Identify a useful support and a way to review it.",
    "elements": [
      "AP1",
      "SA3"
    ],
    "components": [
      "assessment"
    ],
    "sources": [
      {
        "id": "icap-model-review-20261130",
        "locator": ""
      },
      {
        "id": "career-conversations-review-20261130",
        "locator": ""
      },
      {
        "id": "accessible-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-model-full",
        "locator": "Instructions for Use; Student Experience and relevant I/C/A/P domain"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Coordinate any required intervention plan, family involvement and progress records through the district’s assessment process.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one learning task and a support you want to discuss.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Clarify instructions",
          "Practice with feedback",
          "Accessible materials",
          "Plan time or steps"
        ],
        "example": "For reading directions, I would like to discuss a step-by-step checklist.",
        "starter": "For ___, I would like to discuss ___.",
        "id": "step-1"
      },
      {
        "text": "Choose who to ask and how to check whether it helps.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Teacher or advisor",
          "Student services",
          "Work sample",
          "A check-in date"
        ],
        "example": "I will ask my teacher and compare two completed tasks next week.",
        "starter": "I will ask ___; on ___ we will check ___.",
        "id": "step-2"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "service-learning",
    "title": "A service experience and what it taught me",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Connect one service or contextual-learning experience to a goal.",
    "elements": [
      "EE2",
      "ES2",
      "PA1"
    ],
    "components": [
      "experience"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2, 3, 4"
      },
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "p. 6: civic engagement"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Applicability varies. Plans, participation and reflection are separate facts; no identical placement is required for every student.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose an experience and say whether it happened or is planned.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Community project",
          "Service activity",
          "Contextual learning",
          "School-linked experience"
        ],
        "example": "I helped at a school garden event last week.",
        "starter": "I completed or plan ___ on ___.",
        "id": "step-1"
      },
      {
        "text": "Name one contribution or connection to your learning.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Subject knowledge",
          "Career interest",
          "A skill",
          "A community need"
        ],
        "example": "Measuring garden beds helped me see how planning uses mathematics.",
        "starter": "I contributed or learned ___, connected to ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a reflection or follow-up to keep.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Work sample",
          "Short reflection",
          "Feedback",
          "A planned next activity"
        ],
        "example": "I will keep a short reflection and ask about the next garden event.",
        "starter": "Keep ___ and follow up on ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "application-next-step",
    "title": "One application next step",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Clarify the status of one relevant application.",
    "elements": [
      "PO3",
      "PO2"
    ],
    "components": [
      "applications"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "admissions-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Keep preparation separate from actual submission and retain the appropriate application record; a college application is not universal.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose an application or an alternative next step.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "College",
          "Training",
          "Apprenticeship or work",
          "Still exploring"
        ],
        "example": "I am preparing an application for a training program.",
        "starter": "My application or next step is ___.",
        "id": "step-1"
      },
      {
        "text": "Choose its actual status and one detail to check.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Not started",
          "Draft",
          "Submitted",
          "Follow-up needed"
        ],
        "example": "My draft is started; I need to confirm the provider’s deadline.",
        "starter": "Its status is ___; I need to check ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a small action and who can help.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Find instructions",
          "Check prerequisites",
          "Ask about fees",
          "Confirm receipt"
        ],
        "example": "I will ask the program contact how to confirm receipt.",
        "starter": "I will ___ with help from ___ by ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "resume-example",
    "title": "One truthful resume example",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Describe one experience clearly and accurately.",
    "elements": [
      "PO3",
      "ES2"
    ],
    "components": [
      "applications"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "pp. 6–7: communication and professional skills"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This develops one resume example. The resume as prepared or submitted remains a separate evidence record.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one real experience or responsibility.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Class project",
          "Paid work",
          "Volunteering",
          "Helping at school or home"
        ],
        "example": "I helped prepare materials for a school event.",
        "starter": "My real experience is ___.",
        "id": "step-1"
      },
      {
        "text": "Write one truthful action and its result or skill.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Organized",
          "Helped",
          "Created",
          "Explained"
        ],
        "example": "Organized event supplies so the team could find materials quickly.",
        "starter": "I ___, which helped ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a detail to verify before using it.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Dates",
          "Your actual role",
          "Accurate wording",
          "Remove private information"
        ],
        "example": "I will confirm the event date and avoid claiming I led the entire event.",
        "starter": "Before using this, I will verify ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "postsecondary-study",
    "title": "My postsecondary study or training update",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Clarify one current study or training record.",
    "elements": [
      "PO2",
      "AP3"
    ],
    "components": [
      "studies",
      "academic"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "concurrent-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use actual study and credit records where present. This component does not require every high-school student to be enrolled in college.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose a study or training record to discuss.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "College-credit course",
          "Technical course",
          "Training program",
          "Still planning"
        ],
        "example": "I am discussing a college-credit course taken during high school.",
        "starter": "The course, study or training is ___.",
        "id": "step-1"
      },
      {
        "text": "Name progress and a record that should be confirmed.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Enrollment",
          "Completion",
          "Credits",
          "An official transcript entry"
        ],
        "example": "I completed the course and need staff to confirm the credit record.",
        "starter": "My progress is ___; confirm ___.",
        "id": "step-2"
      },
      {
        "text": "Choose how it affects your next step.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Next course",
          "Training requirement",
          "Application",
          "A question for an advisor"
        ],
        "example": "I will ask whether this course meets the next program’s prerequisite.",
        "starter": "This means I should ___ next.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "scholarship-next-step",
    "title": "One scholarship or grant to investigate",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Evaluate one funding opportunity and its next step.",
    "elements": [
      "PFL1",
      "PFL2"
    ],
    "components": [
      "aid"
    ],
    "sources": [
      {
        "id": "aid-review-20261130",
        "locator": ""
      },
      {
        "id": "casfa-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Track planning progress and assistance without storing financial forms or treating an application as an award.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one scholarship, grant or funding opportunity to investigate.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "School-listed scholarship",
          "Institutional grant",
          "Community award",
          "Need help finding one"
        ],
        "example": "I am investigating a scholarship listed by my school.",
        "starter": "The opportunity is ___ from ___.",
        "id": "step-1"
      },
      {
        "text": "Choose one eligibility condition, deadline or obligation to verify.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Current aid year",
          "Application requirement",
          "Renewal condition",
          "Official provider"
        ],
        "example": "I need to verify the current deadline on the provider’s own page.",
        "starter": "I need to verify ___ with ___.",
        "id": "step-2"
      },
      {
        "text": "Choose the next action and someone who can help.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Ask the provider",
          "Gather a permitted item",
          "Arrange advisor help",
          "Check another option"
        ],
        "example": "I will ask my advisor about the required essay before applying.",
        "starter": "I will ___ with ___ by ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "aid-help",
    "title": "Ask for financial-aid help",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Name one aid question and agree how to get help.",
    "elements": [
      "PFL1"
    ],
    "components": [
      "awareness",
      "aid"
    ],
    "sources": [
      {
        "id": "aid-review-20261130",
        "locator": ""
      },
      {
        "id": "casfa-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "Use official FAFSA/CASFA guidance and ask the institution which application is appropriate. CDHE says to submit one application per aid year, not both. Do not record citizenship, immigration, household financial or account details here.",
    "evidenceNote": "Record student and parent awareness and any actual help request separately in component documentation. Do not infer eligibility from identity.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one aid question you would like help with.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "FAFSA or CASFA",
          "Grants and scholarships",
          "Costs",
          "Next steps after applying"
        ],
        "example": "I want to know which official application guidance to use.",
        "starter": "I would like help understanding ___.",
        "id": "step-1"
      },
      {
        "text": "Prepare a question and choose a help route.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "School advisor",
          "Institution’s aid office",
          "Official help page",
          "A planned check-in"
        ],
        "example": "I will ask the aid office what follow-up is needed after an application.",
        "starter": "I will ask ___: “___?” by ___.",
        "id": "step-2"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "registered-apprenticeship",
    "title": "Explore one registered apprenticeship",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Identify a program question and appropriate exploration support.",
    "elements": [
      "CA1",
      "PO2",
      "ES1"
    ],
    "components": [
      "apprentice"
    ],
    "sources": [
      {
        "id": "apprenticeship-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-rule-2025",
        "locator": "p. 3, rule 3.01(12)"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Document assistance to the student and family. Exploration is different from verified program registration, acceptance or enrollment.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose a field or program to explore.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Construction",
          "Healthcare",
          "Technology",
          "Another field or not sure"
        ],
        "example": "I want to explore registered apprenticeships in healthcare.",
        "starter": "I want to explore ___.",
        "id": "step-1"
      },
      {
        "text": "Choose one entry or training detail to confirm.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Age or prerequisites",
          "Paid work and instruction",
          "Credential",
          "Schedule or location"
        ],
        "example": "I want to confirm the program’s entry age and training schedule.",
        "starter": "I need to confirm ___.",
        "id": "step-2"
      },
      {
        "text": "Choose where to check its registered status and current availability.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Official directory",
          "Program sponsor",
          "School counselor",
          "Apprenticeship Colorado"
        ],
        "example": "I will check the official directory and ask the sponsor whether it is recruiting.",
        "starter": "I will check ___ with ___.",
        "id": "step-3"
      },
      {
        "text": "Choose support for your next exploration step.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Family or support conversation",
          "Transport",
          "Application guidance",
          "School approval"
        ],
        "example": "I will ask my counselor to help arrange an information session.",
        "starter": "___ can help me ___ by ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "pathway-information",
    "title": "Questions about pathways available to me",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Choose one pathway topic to discuss with school staff.",
    "elements": [
      "PO2",
      "CA1"
    ],
    "components": [
      "pathways"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "concurrent-review-20261130",
        "locator": ""
      },
      {
        "id": "apprenticeship-review-20261130",
        "locator": ""
      },
      {
        "id": "aid-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This question sheet does not replace the school’s required student explanation or written parent/guardian information and delivery record.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one pathway topic to discuss.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Concurrent enrollment",
          "AP or IB",
          "CTE",
          "Registered apprenticeship or aid"
        ],
        "example": "I want to learn about concurrent enrollment at my school.",
        "starter": "My topic is ___.",
        "id": "step-1"
      },
      {
        "text": "Pick a specific question about that topic.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Entry requirements",
          "Course choices",
          "Costs",
          "Access or participation"
        ],
        "example": "Which available courses fit my interests and academic plan?",
        "starter": "My question is ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a follow-up for you or your family/support person.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Counselor conversation",
          "Written information",
          "Translated information",
          "Planning help"
        ],
        "example": "I will ask for current written course information to review with my support person.",
        "starter": "Please help me obtain or discuss ___ with ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "portfolio-access",
    "title": "How can I find my plan and records?",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Clarify one access question with the school.",
    "elements": [
      "SA3",
      "PO1"
    ],
    "components": [
      "access"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3, rules 2.6, 3.2"
      },
      {
        "id": "icap-model-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-model-full",
        "locator": "Instructions for Use; Student Experience and relevant I/C/A/P domain"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Keep the school’s written access instructions and record locations. This worksheet alone does not provide access to underlying evidence.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose a part of your plan or records you want to access.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Goal",
          "Course record",
          "Saved worksheet",
          "A planning update"
        ],
        "example": "I want to see the course sequence saved in my portfolio.",
        "starter": "I would like to access ___.",
        "id": "step-1"
      },
      {
        "text": "Use the school’s instructions to choose a next step.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Open the approved system",
          "Ask where it is kept",
          "Request accessible instructions",
          "Ask about a correction"
        ],
        "example": "I will ask my advisor where to find the school’s written access instructions.",
        "starter": "The instructions say ___, or I will ask ___ about ___.",
        "id": "step-2"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "portfolio-transfer",
    "title": "Prepare one portfolio transfer follow-up",
    "version": "2",
    "status": "published",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Check a record or access arrangement needed for an authorized transfer.",
    "elements": [],
    "components": [
      "access"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3, rules 2.6, 3.2–3.3, 3.02(1)"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use staff-controlled transfer and disclosure procedures. A completed worksheet is not proof that the full portfolio was transferred.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one component or record needing transfer attention.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Goals",
          "Course records",
          "Planning artifacts",
          "Access instructions"
        ],
        "example": "The course sequence is held in a different approved school system.",
        "starter": "The record needing attention is ___.",
        "id": "step-1"
      },
      {
        "text": "Identify its approved location and responsible staff role.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "School record system",
          "Portfolio",
          "Paper record",
          "Receiving-school contact role"
        ],
        "example": "The registrar maintains the transcript in the approved record system.",
        "starter": "It is maintained in ___ by ___.",
        "id": "step-2"
      },
      {
        "text": "Choose the authorized transfer or access step to confirm.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Recipient authorization",
          "Secure delivery",
          "Accessible format",
          "Receipt confirmation"
        ],
        "example": "Confirm the receiving school’s authorized recipient and approved delivery method.",
        "starter": "___ will confirm ___ by ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "wbl-reflection",
    "title": "A work-connected learning takeaway",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Reflect on one classroom-to-work connection.",
    "elements": [
      "ES2",
      "PA2",
      "AP2"
    ],
    "components": [
      "experience"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2, 3, 4"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "pp. 6–7: workplace communication and professional skills"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This learning reflection is separate from funded work-course records, attendance, agreements and funding eligibility.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Name a work-connected activity you took part in.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Classroom employer project",
          "Career visit",
          "Job shadow",
          "Work experience"
        ],
        "example": "I took part in an employer-led design activity in class.",
        "starter": "My activity was ___ on ___.",
        "id": "step-1"
      },
      {
        "text": "Choose one task, skill or career insight that stood out.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Communication",
          "A tool or process",
          "Preparation needed",
          "A workplace responsibility"
        ],
        "example": "I learned that checking a design with the customer helps prevent mistakes.",
        "starter": "I noticed or practiced ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a learning or planning step that follows.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Try a related course",
          "Practice a skill",
          "Ask a question",
          "Compare another role"
        ],
        "example": "I will practice asking clarifying questions in my next group project.",
        "starter": "Next I will ___ because ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "wbl-course-check",
    "title": "Check one work-based learning course record",
    "version": "2",
    "status": "published",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Identify the ICAP fields and school records needing attention.",
    "elements": [],
    "components": [
      "wbl"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "p. 3, rule 3.6"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Rule 3.6 names student linkage, term, creation/update date, the WBL pursued, and connection to the student’s workforce or education goal. Use authorized school records for these checks and separate funding review under 1 CCR 301-39. This worksheet alone does not establish a funding claim.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Identify the work-based learning course or opportunity and term.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Course title",
          "Approved opportunity",
          "Semester or term",
          "School record reference"
        ],
        "example": "Use the existing course record for the fall term.",
        "starter": "The course or opportunity is ___ for ___.",
        "id": "step-1"
      },
      {
        "text": "Record how it connects with the student’s goal.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Workforce goal",
          "Education goal",
          "Skill development",
          "Course sequence"
        ],
        "example": "The placement gives practice relevant to the recorded technical-training goal.",
        "starter": "It connects to ___ through ___.",
        "id": "step-2"
      },
      {
        "text": "Check the record’s creation/update date and authorized student linkage.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Dated record",
          "Student record linkage",
          "Custodian",
          "Supporting course record"
        ],
        "example": "Confirm the update date and student linkage in the authorized school record.",
        "starter": "The record was updated ___; verify linkage in ___.",
        "id": "step-3"
      },
      {
        "text": "Choose one supporting record or review still needed.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Course documentation",
          "Funding review",
          "School confirmation",
          "No outstanding item known"
        ],
        "example": "Ask the school funding reviewer to verify the required course documentation.",
        "starter": "___ will check ___ by ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "goal-benchmark",
    "title": "One goal and this year’s benchmark",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "I",
    "purpose": "Turn a current direction into one reviewable action.",
    "elements": [
      "PA3",
      "SA2"
    ],
    "components": [
      "career"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "icap-model-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-model-full",
        "locator": "Instructions for Use; Student Experience and relevant I/C/A/P domain"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Record the actual written goal and yearly benchmark in the plan. This worksheet does not prove the action occurred.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose a current direction or exploration goal.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Career interest",
          "Training option",
          "Further study",
          "Still exploring"
        ],
        "example": "I want to explore a future in healthcare.",
        "starter": "My current goal or direction is ___.",
        "id": "step-1",
        "contextKey": "goal"
      },
      {
        "text": "Choose one action to work on this year.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Compare programs",
          "Try an activity",
          "Plan a course",
          "Ask a professional"
        ],
        "example": "This year I will compare two healthcare training routes.",
        "starter": "This year I will ___.",
        "id": "step-2",
        "contextKey": "benchmark"
      },
      {
        "text": "Name what will show progress.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A comparison",
          "A work sample",
          "A recorded conversation",
          "A course-planning decision"
        ],
        "example": "A short comparison with one verified source for each route will show my progress.",
        "starter": "Progress will be shown by ___.",
        "id": "step-3"
      },
      {
        "text": "Choose support and a review date.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Counselor",
          "Teacher",
          "Support person",
          "Approved mentor"
        ],
        "example": "My counselor and I will review the comparison before course selection.",
        "starter": "___ will help; we will review on ___.",
        "id": "step-4",
        "contextKey": "nextStep"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "career-information",
    "title": "Check one career information source",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Use a reliable source to sharpen a career question.",
    "elements": [
      "CA1",
      "CA2",
      "ES1"
    ],
    "components": [
      "career"
    ],
    "sources": [
      {
        "id": "career-journey-review-20261130",
        "locator": ""
      },
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 4"
      },
      {
        "id": "essential-skills-review-20261130",
        "locator": "p. 7: information literacy"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "A job is a particular position; an occupation groups similar work; a career can include changing roles and learning over time. Check who published information, whose perspective it reflects, its location and date. Average pay is not a promise of starting pay.",
    "evidenceNote": "Review source use and interpretation, not just whether a site was opened.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one role or pathway to investigate.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A job you have seen",
          "An occupation",
          "A training route",
          "A related career field"
        ],
        "example": "I am investigating the work of a dental assistant.",
        "starter": "I am investigating ___.",
        "id": "step-1"
      },
      {
        "text": "Record one useful fact and its source context.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Typical tasks",
          "Training",
          "Pay range",
          "Location and data date"
        ],
        "example": "A career profile describes patient-support tasks; its pay figures need a location and date check.",
        "starter": "The source ___ says ___ for ___ as of ___.",
        "id": "step-2"
      },
      {
        "text": "Choose a reason the information may need checking.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Older data",
          "Different region",
          "Average versus starting pay",
          "Provider’s point of view"
        ],
        "example": "A statewide average may not describe a new worker’s pay in my town.",
        "starter": "I should check ___ because ___.",
        "id": "step-3"
      },
      {
        "text": "Choose another source or person to consult.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Another official profile",
          "Program provider",
          "Counselor",
          "Professional’s perspective"
        ],
        "example": "I will compare the profile with a local program’s entry requirements.",
        "starter": "I will compare or confirm ___ with ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "funding-choices",
    "title": "Compare two ways to pay",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Distinguish aid types and one obligation or question.",
    "elements": [
      "PFL1",
      "PFL2"
    ],
    "components": [
      "financial",
      "aid"
    ],
    "sources": [
      {
        "id": "aid-review-20261130",
        "locator": ""
      },
      {
        "id": "cof-review-20261130",
        "locator": ""
      },
      {
        "id": "casfa-review-20261130",
        "locator": ""
      },
      {
        "id": "financial-standards-2022",
        "locator": "PDF pp. 20–24 (FL.11–FL.15), FL.HS.5.1–3"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "Grants and scholarships have conditions; loans involve repayment and may include interest; work-study involves employment. COF supports eligible tuition: creating an account and authorizing it with the institution are separate steps. Confirm current terms with the provider.",
    "evidenceNote": "A comparison supports understanding and planning; institutions determine program eligibility and actual aid.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose two ways to pay for education or training.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Grant or scholarship",
          "Work-study",
          "Loan",
          "Employer support or COF"
        ],
        "example": "I will compare a scholarship with a student loan.",
        "starter": "I am comparing ___ and ___.",
        "id": "step-1"
      },
      {
        "text": "Identify one condition for each option.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Eligibility",
          "Renewal",
          "Required work",
          "Application or authorization"
        ],
        "example": "A scholarship may have renewal conditions; a loan has repayment terms.",
        "starter": "For ___, check ___; for ___, check ___.",
        "id": "step-2"
      },
      {
        "text": "Compare one obligation or effect on costs.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Repayment and interest",
          "Work hours",
          "Tuition support",
          "Costs still uncovered"
        ],
        "example": "Borrowed money must be evaluated for repayment costs, not treated as free aid.",
        "starter": "One difference in obligations or costs is ___.",
        "id": "step-3"
      },
      {
        "text": "Choose where to confirm current terms.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Provider’s official terms",
          "Financial-aid office",
          "School advisor",
          "COF and institution"
        ],
        "example": "If exploring COF, I will check both account application and institutional authorization.",
        "starter": "I will confirm ___ with ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "aid-vocabulary",
    "title": "Explain one financial-aid idea",
    "version": "2",
    "status": "published",
    "audience": "student",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Practice one current aid concept in your own words.",
    "elements": [
      "PFL1"
    ],
    "components": [
      "financial",
      "awareness"
    ],
    "sources": [
      {
        "id": "aid-review-20261130",
        "locator": ""
      },
      {
        "id": "casfa-review-20261130",
        "locator": ""
      },
      {
        "id": "financial-standards-2022",
        "locator": "PDF pp. 20–24 (FL.11–FL.15), FL.HS.5.1–3"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "Use current terms: Student Aid Index (SAI), not the older EFC. An SAI or calculator result is not a final aid award. The institution confirms aid. Do not include your personal SAI or household figures.",
    "evidenceNote": "Review understanding and the next question. An SAI is an aid-calculation index, not a personal invoice; do not record its individual value.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one financial-aid idea.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Cost of attendance",
          "Net price",
          "Student Aid Index (SAI)",
          "Grant, loan or work-study"
        ],
        "example": "I chose net price because published cost is not the whole comparison.",
        "starter": "My idea is ___.",
        "id": "step-1"
      },
      {
        "text": "Explain it in a short sentence using an official source.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "What it means",
          "How it differs",
          "A hypothetical example",
          "An unanswered question"
        ],
        "example": "A loan is borrowed money with terms to check; it is not the same as a grant.",
        "starter": "In my own words, ___ means ___.",
        "id": "step-2"
      },
      {
        "text": "Choose one uncertainty to check.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "An estimate or final award?",
          "Repayment?",
          "Eligibility?",
          "A cost still missing?"
        ],
        "example": "I want to check how an estimate differs from the institution’s final aid offer.",
        "starter": "I will check ___ using ___ or asking ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "family-information-check",
    "title": "Check one family information follow-up",
    "version": "2",
    "status": "published",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "C",
    "purpose": "Prepare or verify a specific pathway-information delivery step.",
    "elements": [],
    "components": [
      "pathways",
      "awareness"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3, rules 2.6, 3.4, 3.7–3.8"
      },
      {
        "id": "aid-review-20261130",
        "locator": ""
      },
      {
        "id": "concurrent-review-20261130",
        "locator": ""
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "This is a staff check, not a preapproved legal notice or proof of all required delivery. Use district-approved materials and records.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Choose one information or assistance duty to follow up.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Pathway explanation",
          "Written family information",
          "Aid awareness",
          "Requested form help"
        ],
        "example": "Check whether the current pathway information was provided to the family.",
        "starter": "Follow up on ___.",
        "id": "step-1"
      },
      {
        "text": "Locate the actual notice version and delivery evidence.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Notice date",
          "Recipient group",
          "Approved delivery channel",
          "Accessible format"
        ],
        "example": "Locate the dated notice and approved delivery record, rather than assuming a worksheet proves delivery.",
        "starter": "The notice is ___; delivery evidence is ___.",
        "id": "step-2"
      },
      {
        "text": "Choose an owner and next action for any remaining need.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Language or access help",
          "Requested assistance",
          "Missing delivery evidence",
          "No outstanding item known"
        ],
        "example": "The designated advisor will arrange the requested help and record follow-up.",
        "starter": "___ will ___ by ___.",
        "id": "step-3"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "evidence-explanation",
    "title": "Explain what one record demonstrates",
    "version": "2",
    "status": "published",
    "audience": "staff",
    "minutes": 5,
    "grades": [
      9,
      10,
      11,
      12
    ],
    "domain": "P",
    "purpose": "Prepare a clear, specific evidence-review rationale.",
    "elements": [],
    "components": [
      "access",
      "annual"
    ],
    "sources": [
      {
        "id": "icap-rule-2025",
        "locator": "pp. 2–3: ICAP documentation and applicable duties"
      },
      {
        "id": "icap-model-review-20261130",
        "locator": ""
      },
      {
        "id": "icap-model-full",
        "locator": "Instructions for Use; Student Experience and relevant I/C/A/P domain"
      }
    ],
    "reviewed": "2026-11-30",
    "adapted": "2026-11-30",
    "reading": "",
    "evidenceNote": "Use the actual record and component-specific checks. This preparation worksheet does not itself mark anything Reviewed.",
    "alternative": "Discuss, dictate or draw instead of writing. Staff can record a clearly labeled paraphrase. Use what is known now; leave questions for follow-up.",
    "questions": [
      {
        "text": "Identify the record or work you actually reviewed.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Saved response",
          "Uploaded work",
          "School record",
          "Dated observation"
        ],
        "example": "I reviewed the student’s course comparison and its cited provider information.",
        "starter": "I reviewed ___ dated ___.",
        "id": "step-1"
      },
      {
        "text": "Choose the specific claim or component being considered.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "A learning element",
          "A documentation topic",
          "A recorded planning action",
          "An activity status"
        ],
        "example": "I am considering evidence of informed course planning.",
        "starter": "The selected claim or component is ___.",
        "id": "step-2"
      },
      {
        "text": "Point to what the record shows for that claim.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Student reasoning",
          "A demonstrated action",
          "A verified school fact",
          "A limitation"
        ],
        "example": "The comparison explains a course choice and identifies a prerequisite to confirm.",
        "starter": "It shows ___ because ___.",
        "id": "step-3"
      },
      {
        "text": "Record a limitation or next review action.",
        "hint": "Choose one idea below or use your own. A phrase or one short sentence is enough.",
        "topics": [
          "Planning versus completed activity",
          "Missing confirmation",
          "Partial coverage",
          "Need more evidence"
        ],
        "example": "The planned choice does not establish enrollment or completion.",
        "starter": "It does not yet establish ___; next check ___.",
        "id": "step-4"
      }
    ],
    "design": "guided-short"
  },
  {
    "id": "try-a-role",
    "version": "1",
    "status": "published",
    "design": "guided-short",
    "audience": "student",
    "grades": [
      9,
      10,
      11,
      12
    ],
    "minutes": 5,
    "domain": "C",
    "components": [
      "career"
    ],
    "elements": [
      "SA1",
      "PA1"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1–2"
      }
    ],
    "adapted": "2026-12-17",
    "reviewed": "2026-12-17",
    "title": "What part would I try?",
    "purpose": "The school garden has a problem. Seedlings keep drying out. You have 20 minutes to help before the next group arrives.",
    "reading": "A · Test the soil in three spots and mark where the plants need water.\nB · Show two volunteers how to tell when a plant needs water.",
    "questions": [
      {
        "id": "step-1",
        "text": "Where would you start? What caught your attention?",
        "hint": "If you’d do something else, sketch it or describe it.",
        "topics": [
          "A",
          "B",
          "Both",
          "Something else",
          "Unsure"
        ],
        "example": "I like figuring out why.",
        "starter": "The part I like is ___."
      },
      {
        "id": "step-2",
        "text": "Imagine the same jobs at a bike shop. Would you still pick the same one?",
        "hint": "You could check bikes for flat tires or show someone how to check their own.",
        "topics": [
          "Test",
          "Explain",
          "Switch"
        ],
        "example": "I would still explain it.",
        "starter": "At the shop, I would ___."
      },
      {
        "id": "step-3",
        "text": "What could you try for ten minutes to find out if you like that kind of work?",
        "hint": "You can ask to watch someone first.",
        "topics": [
          "Watch",
          "Try",
          "Ask"
        ],
        "example": "Watch a club volunteer.",
        "starter": "I could test this by ___."
      },
      {
        "id": "next-move",
        "text": "Our next move",
        "topics": [
          "Student",
          "Staff",
          "Together"
        ],
        "hint": "Agree on an action, who will take it and when to check back.",
        "starter": "By ___, ___ will ___.",
        "example": "Ask about a visit by Friday.",
        "contextKey": "nextStep"
      }
    ],
    "conversation": {
      "code": "W01",
      "topic": "Career exploration",
      "open": "Try this when a student says they have no career ideas. Read A and B aloud. Let them invent a third job.",
      "listen": "Did the student pick the task, the topic, the people or something else? Ask what changed at the bike shop.",
      "ask": "Where at school could we try the part you liked?"
    },
    "evidenceNote": "Use the student’s own explanation. A hypothetical answer alone does not verify an experience, course credit or eligibility.",
    "alternative": "Write, sketch or talk it through. Passing is always an option."
  },
  {
    "id": "bike-business",
    "version": "1",
    "status": "published",
    "design": "guided-short",
    "audience": "student",
    "grades": [
      9,
      10,
      11,
      12
    ],
    "minutes": 5,
    "domain": "C",
    "components": [
      "career"
    ],
    "elements": [
      "CA4",
      "PA1"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1–2"
      }
    ],
    "adapted": "2026-12-17",
    "reviewed": "2026-12-17",
    "title": "Would I run a bike shop?",
    "purpose": "Imagine you can fix a flat tire. Two people need repairs on the same afternoon. You only have time for one. Try each role.",
    "reading": "A · You work at a shop. A teammate books the jobs. You repair a bike and explain the fix.\nB · You run a repair service. You also set the price, choose a time and talk to both riders.",
    "questions": [
      {
        "id": "step-1",
        "text": "As the owner, what would you say to the rider who has to wait?",
        "hint": "Try just the first sentence. You can act it out with your advisor.",
        "topics": [
          "Offer a time",
          "Explain a limit"
        ],
        "example": "Could tomorrow work?",
        "starter": "I can offer ___."
      },
      {
        "id": "step-2",
        "text": "Which parts would you want to handle yourself?",
        "hint": "Choose or add a task. Which would you want help with?",
        "topics": [
          "Repair",
          "Bookings",
          "Price",
          "Customer calls",
          "Unsure"
        ],
        "example": "I want help with pricing.",
        "starter": "I would handle ___."
      },
      {
        "id": "step-3",
        "text": "What would you ask a person who runs a business before trying it yourself?",
        "hint": "Try asking about a hard choice they made this week.",
        "topics": [
          "Costs",
          "Customers",
          "Time"
        ],
        "example": "How do you set a price?",
        "starter": "I would ask ___."
      },
      {
        "id": "next-move",
        "text": "Our next move",
        "topics": [
          "Student",
          "Staff",
          "Together"
        ],
        "hint": "Agree on an action, who will take it and when to check back.",
        "starter": "By ___, ___ will ___.",
        "example": "Ask about a visit by Friday.",
        "contextKey": "nextStep"
      }
    ],
    "conversation": {
      "code": "W02",
      "topic": "Entrepreneurship",
      "open": "Offer to play the second rider. If repair work feels unfamiliar, substitute another service the student knows.",
      "listen": "Separate the appeal of doing the work from taking responsibility for customers, time and price. Both roles need skill.",
      "ask": "What other kind of work would you like to run someday?"
    },
    "evidenceNote": "Use the student’s own explanation. A hypothetical answer alone does not verify an experience, course credit or eligibility.",
    "alternative": "Write, sketch or talk it through. Passing is always an option."
  },
  {
    "id": "group-moment",
    "version": "1",
    "status": "published",
    "design": "guided-short",
    "audience": "student",
    "grades": [
      9,
      10,
      11,
      12
    ],
    "minutes": 5,
    "domain": "I",
    "components": [],
    "elements": [
      "SA2",
      "ES2"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1, 4"
      }
    ],
    "adapted": "2026-12-17",
    "reviewed": "2026-12-17",
    "title": "When a group got stuck",
    "purpose": "Think of a time a group got stuck on a project, a game or a job. A small moment counts. You can use an imagined example and say so.",
    "reading": "",
    "questions": [
      {
        "id": "step-1",
        "text": "What was happening just before you stepped in?",
        "hint": "You can draw the scene. Leave out people’s names.",
        "topics": [
          "Real moment",
          "Made-up example"
        ],
        "example": "We ran out of time.",
        "starter": "We were trying to ___."
      },
      {
        "id": "step-2",
        "text": "What did you do or say? What changed for someone else?",
        "hint": "Start with a verb like asked, drew, checked, listened or organized.",
        "topics": [
          "Listened",
          "Drew",
          "Checked"
        ],
        "example": "I drew a map. We agreed.",
        "starter": "I ___ and then ___."
      },
      {
        "id": "step-3",
        "text": "Where else could you use that move?",
        "hint": "Try the same move in a new setting. What would someone see you do?",
        "topics": [
          "Class",
          "Club",
          "Job"
        ],
        "example": "At a team practice.",
        "starter": "I could use this in ___."
      },
      {
        "id": "next-move",
        "text": "Our next move",
        "topics": [
          "Student",
          "Staff",
          "Together"
        ],
        "hint": "Agree on an action, who will take it and when to check back.",
        "starter": "By ___, ___ will ___.",
        "example": "Ask about a visit by Friday.",
        "contextKey": "nextStep"
      }
    ],
    "conversation": {
      "code": "W03",
      "topic": "Skills in action",
      "open": "Give a quiet student time to draw. Ask them to point out their own contribution, even if someone else got the credit.",
      "listen": "Listen for a specific action and an effect. Keep an imagined example separate from evidence of a past experience.",
      "ask": "What words would you use to describe what you did?"
    },
    "evidenceNote": "Use the student’s own explanation. A hypothetical answer alone does not verify an experience, course credit or eligibility.",
    "alternative": "Write, sketch or talk it through. Passing is always an option."
  },
  {
    "id": "memory-trial",
    "version": "1",
    "status": "published",
    "design": "guided-short",
    "audience": "student",
    "grades": [
      9,
      10,
      11,
      12
    ],
    "minutes": 5,
    "domain": "A",
    "components": [],
    "elements": [
      "AP1"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 3"
      }
    ],
    "adapted": "2026-12-17",
    "reviewed": "2026-12-17",
    "title": "What helps me remember?",
    "purpose": "Pick one thing you need to remember for a class this week. Try one new way to practice for five minutes. Keep this page for a quick check tomorrow.",
    "reading": "A · Close your notes and draw what connects the main ideas. Then check what you missed.\nB · Explain the idea out loud as if helping a friend. Then check what you missed.",
    "questions": [
      {
        "id": "step-1",
        "text": "What do you want to remember? How do you usually practice?",
        "hint": "Choose something small, like three steps in a process.",
        "topics": [
          "Steps",
          "Words",
          "Ideas"
        ],
        "example": "How a seed sprouts.",
        "starter": "I usually ___."
      },
      {
        "id": "step-2",
        "text": "Which change will you try, and when?",
        "hint": "Keep the time and place as close to your usual routine as you can.",
        "topics": [
          "A",
          "B",
          "My own idea"
        ],
        "example": "After lunch tomorrow.",
        "starter": "I will try ___ at ___."
      },
      {
        "id": "step-3",
        "text": "Tomorrow, check what you remember without looking. What would you change?",
        "hint": "Leave this part blank today. Check your notes after you try.",
        "topics": [
          "Keep it",
          "Change it",
          "Try again"
        ],
        "example": "I missed the middle step.",
        "starter": "I remembered ___."
      },
      {
        "id": "next-move",
        "text": "Our next move",
        "topics": [
          "Student",
          "Staff",
          "Together"
        ],
        "hint": "Agree on an action, who will take it and when to check back.",
        "starter": "By ___, ___ will ___.",
        "example": "Ask about a visit by Friday.",
        "contextKey": "nextStep"
      }
    ],
    "conversation": {
      "code": "W04",
      "topic": "Study experiment",
      "open": "Choose one real assignment. Fold the page below question two and set a time to revisit it. This takes two short conversations.",
      "listen": "Ask what the student could recall and what got in the way. One attempt is too little to assign a learning style.",
      "ask": "What would make this easier to try a second time?"
    },
    "evidenceNote": "Use the student’s own explanation. A hypothetical answer alone does not verify an experience, course credit or eligibility.",
    "alternative": "Write, sketch or talk it through. Passing is always an option."
  },
  {
    "id": "lab-by-bus",
    "version": "1",
    "status": "published",
    "design": "guided-short",
    "audience": "student",
    "grades": [
      9,
      10,
      11,
      12
    ],
    "minutes": 5,
    "domain": "P",
    "components": [
      "sequence"
    ],
    "elements": [
      "PO2",
      "EE1"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2–3"
      }
    ],
    "adapted": "2026-12-17",
    "reviewed": "2026-12-17",
    "title": "Can I get to the 8 a.m. lab?",
    "purpose": "Two fictional programs start lab at 8 a.m. The first bus drops you near each building. Assume the buses run on time and you walk straight to class.",
    "reading": "A · North lab • The bus arrives at 7:41 a.m. The walk takes 12 minutes.\nB · South lab • The bus arrives at 7:51 a.m. The walk takes 13 minutes.",
    "questions": [
      {
        "id": "step-1",
        "text": "What time would you reach each lab? Which could you reach by 8?",
        "hint": "Draw a timeline or ask someone to help with the math.",
        "topics": [
          "North",
          "South",
          "Both",
          "Neither"
        ],
        "example": "7:20 plus 5 min gives 7:25.",
        "starter": "I would arrive at ___."
      },
      {
        "id": "step-2",
        "text": "Now imagine the bus runs ten minutes late. What would you want to know?",
        "hint": "Try a later lab, a different route or a question about the attendance rule.",
        "topics": [
          "Route",
          "Timing",
          "Attendance"
        ],
        "example": "Is there a later start?",
        "starter": "I would check ___."
      },
      {
        "id": "step-3",
        "text": "What would you check about a program that interests you?",
        "hint": "Pick one detail that could change your decision. Who could confirm it?",
        "topics": [
          "Travel",
          "Schedule",
          "Help in class",
          "Cost",
          "Other"
        ],
        "example": "Ask the program office.",
        "starter": "I could ask ___."
      },
      {
        "id": "next-move",
        "text": "Our next move",
        "topics": [
          "Student",
          "Staff",
          "Together"
        ],
        "hint": "Agree on an action, who will take it and when to check back.",
        "starter": "By ___, ___ will ___.",
        "example": "Ask about a visit by Friday.",
        "contextKey": "nextStep"
      }
    ],
    "conversation": {
      "code": "W05",
      "topic": "Program fit",
      "open": "Work the times together. North arrives at 7:53, seven minutes early. South arrives at 8:04, four minutes late. A ten-minute delay puts both past 8.",
      "listen": "A practical constraint may explain a preference. Ask which part of the trip the student would verify. Offer a calculator.",
      "ask": "If South had a later lab, would your choice change?"
    },
    "evidenceNote": "Use the student’s own explanation. A hypothetical answer alone does not verify an experience, course credit or eligibility.",
    "alternative": "Write, sketch or talk it through. Passing is always an option."
  },
  {
    "id": "training-money",
    "version": "1",
    "status": "published",
    "design": "guided-short",
    "audience": "student",
    "grades": [
      9,
      10,
      11,
      12
    ],
    "minutes": 5,
    "domain": "P",
    "components": [
      "financial"
    ],
    "elements": [
      "PFL2",
      "PO2"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2, 4"
      }
    ],
    "adapted": "2026-12-17",
    "reviewed": "2026-12-17",
    "title": "What’s left each month?",
    "purpose": "Sam is comparing two made-up training offers. Each month, Sam needs $1,250 for basics. Pay is after taxes. Only use the figures here.",
    "reading": "A · Paid training • Sam takes home $1,650 a month and pays $100 a month for tools.\nB · Evening course • Sam earns $1,900 a month at work and pays $400 a month for class.",
    "questions": [
      {
        "id": "step-1",
        "text": "How much is left each month on each route?",
        "hint": "Subtract basics and the cost of tools or class from take-home pay. A calculator is fine.",
        "topics": [
          "Pay",
          "Basics",
          "Training"
        ],
        "example": "$800 less $100 leaves $700.",
        "starter": "A leaves ___ and B leaves ___."
      },
      {
        "id": "step-2",
        "text": "A surprise repair costs $275. Which route covers it from this month’s money?",
        "hint": "How much would Sam have left, or still need?",
        "topics": [
          "A",
          "B",
          "Both",
          "Neither",
          "Let’s check"
        ],
        "example": "I would check the shortfall.",
        "starter": "After the repair, ___."
      },
      {
        "id": "step-3",
        "text": "What else could change Sam’s choice?",
        "hint": "Choose one detail to check before recommending either route.",
        "topics": [
          "Hours",
          "Travel",
          "Other fees",
          "Future pay",
          "Other"
        ],
        "example": "What is a typical shift?",
        "starter": "I would check ___."
      },
      {
        "id": "next-move",
        "text": "Our next move",
        "topics": [
          "Student",
          "Staff",
          "Together"
        ],
        "hint": "Agree on an action, who will take it and when to check back.",
        "starter": "By ___, ___ will ___.",
        "example": "Ask about a visit by Friday.",
        "contextKey": "nextStep"
      }
    ],
    "conversation": {
      "code": "W06",
      "topic": "Money & training",
      "open": "Use fictional numbers throughout. A leaves $300 and B leaves $250. After the repair A leaves $25 and B is $25 short.",
      "listen": "Ask how time, support or future opportunities could change the decision. A larger balance is only one factor.",
      "ask": "Who could help Sam check whether the listed costs cover everything?"
    },
    "evidenceNote": "Use the student’s own explanation. A hypothetical answer alone does not verify an experience, course credit or eligibility.",
    "alternative": "Write, sketch or talk it through. Passing is always an option."
  },
  {
    "id": "course-credit",
    "version": "1",
    "status": "published",
    "design": "guided-short",
    "audience": "student",
    "grades": [
      9,
      10,
      11,
      12
    ],
    "minutes": 5,
    "domain": "A",
    "components": [
      "sequence",
      "academic"
    ],
    "elements": [
      "AP3",
      "PO2"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 2–3"
      }
    ],
    "adapted": "2026-12-17",
    "reviewed": "2026-12-17",
    "title": "Will this class count?",
    "purpose": "Lee can take BIO 101 for college credit in high school. Lee hopes it will replace a required class in a nursing program starting in 2028.",
    "reading": "A · The program website says it accepts some college credits earned in high school.\nB · Lee’s friend says the same course counted toward a different program last year.",
    "questions": [
      {
        "id": "step-1",
        "text": "What do we know, and what question is still open?",
        "hint": "Underline a clue. Does it tell us which requirement Lee could skip?",
        "topics": [
          "Credit",
          "Requirement",
          "Year"
        ],
        "example": "The year is different.",
        "starter": "The clue tells me ___."
      },
      {
        "id": "step-2",
        "text": "Write the question Lee should ask the program before signing up.",
        "hint": "Try including the course number, the program name and the year Lee plans to start.",
        "topics": [
          "Course",
          "Program",
          "Start date"
        ],
        "example": "Can I skip the first lab?",
        "starter": "Would ___ meet ___?"
      },
      {
        "id": "step-3",
        "text": "How could Lee keep track of the answer?",
        "hint": "Where would you look for it again next year?",
        "topics": [
          "Dated email",
          "Course guide",
          "Meeting note",
          "Other"
        ],
        "example": "Save a dated copy.",
        "starter": "I would keep ___."
      },
      {
        "id": "next-move",
        "text": "Our next move",
        "topics": [
          "Student",
          "Staff",
          "Together"
        ],
        "hint": "Agree on an action, who will take it and when to check back.",
        "starter": "By ___, ___ will ___.",
        "example": "Ask about a visit by Friday.",
        "contextKey": "nextStep"
      }
    ],
    "conversation": {
      "code": "W07",
      "topic": "Course planning",
      "open": "Have the student underline “some” and “different.” Neither clue establishes that this course meets this requirement.",
      "listen": "Look for a precise question about a named course and requirement. Staff can help identify the receiving program’s contact.",
      "ask": "What would make the course worth taking even if it only counts as an elective?"
    },
    "evidenceNote": "Use the student’s own explanation. A hypothetical answer alone does not verify an experience, course credit or eligibility.",
    "alternative": "Write, sketch or talk it through. Passing is always an option."
  },
  {
    "id": "check-back",
    "version": "1",
    "status": "published",
    "design": "guided-short",
    "audience": "student",
    "grades": [
      9,
      10,
      11,
      12
    ],
    "minutes": 5,
    "domain": "I",
    "components": [
      "career"
    ],
    "elements": [
      "PA3",
      "SA3"
    ],
    "sources": [
      {
        "id": "hs-quality-review-20261130",
        "locator": "pp. 1–2"
      }
    ],
    "adapted": "2026-12-17",
    "reviewed": "2026-12-17",
    "title": "What changed since we talked?",
    "purpose": "Pull out the last page or ask your advisor to read back the last step. You can change your mind. If you’re starting fresh, pick a question you want to explore.",
    "reading": "",
    "questions": [
      {
        "id": "step-1",
        "text": "What did you plan to try? Where did you get to?",
        "hint": "A change of direction is worth talking about.",
        "topics": [
          "Tried it",
          "Partway",
          "Blocked",
          "Changed plans",
          "Starting now"
        ],
        "example": "I visited the workshop.",
        "starter": "I planned to ___."
      },
      {
        "id": "step-2",
        "text": "What did you find out, or what got in the way?",
        "hint": "One detail is enough. If you haven’t started, what would make the first step easier?",
        "topics": [
          "A surprise",
          "A barrier",
          "A change"
        ],
        "example": "The bus leaves too early.",
        "starter": "I learned ___."
      },
      {
        "id": "step-3",
        "text": "Would another person’s help make a difference? What could we ask?",
        "hint": "You can skip this question. Decide together what belongs in a message, if anything.",
        "topics": [
          "Ask me later",
          "Talk in person",
          "Draft a question",
          "No message"
        ],
        "example": "Ask about another time.",
        "starter": "It would help to ___."
      },
      {
        "id": "next-move",
        "text": "Our next move",
        "topics": [
          "Student",
          "Staff",
          "Together"
        ],
        "hint": "Agree on an action, who will take it and when to check back.",
        "starter": "By ___, ___ will ___.",
        "example": "Ask about a visit by Friday.",
        "contextKey": "nextStep"
      }
    ],
    "conversation": {
      "code": "W08",
      "topic": "Follow-up",
      "open": "Bring the original page and the last agreed step. Read the words back and leave room for a correction. A blocked plan can mean an adult owes the next move.",
      "listen": "Check what changed and who owns the next action. A request to draft a question still needs a separate review before sharing.",
      "ask": "What should we leave off any message?"
    },
    "evidenceNote": "Use the student’s own explanation. A hypothetical answer alone does not verify an experience, course credit or eligibility.",
    "alternative": "Write, sketch or talk it through. Passing is always an option."
  }
];

export const resourceCatalog = resourceRevisions.filter((resource) => resource.status === "published");
export function findResource(id, version = "") {
  return (version ? resourceRevisions : resourceCatalog).find((resource) => resource.id === id && (!version || resource.version === version) && ["published", "superseded"].includes(resource.status));
}
export function worksheetAIField(resource, question) {
  return `worksheet:${resource.id}:${resource.version}:${question.id}`;
}
export function validateResourceCatalog() {
  const identities = new Set(), currentIds = new Set();
  const components = new Set(["career", "academic", "arts", "sequence", "assessment", "experience", "applications", "studies", "aid", "financial", "apprentice", "awareness", "pathways", "access", "annual", "aidPractice", "wbl"]);
  const contextKeys = new Set(["goal", "benchmark", "studentVoice", "nextStep", "annualChanges"]);
  for (const source of Object.values(resourceSources)) {
    const url = new URL(source.url);
    if (url.protocol !== "https:" || !(["cde.state.co.us", "ed.cde.state.co.us", "www.cde.state.co.us", "www.sos.state.co.us", "resources.finalsite.net"].includes(url.hostname) || /(?:^|\.)colorado\.gov$/.test(url.hostname) || url.hostname === "www.mycoloradojourney.gov")) throw Error("Resource source must be an approved official government destination.");
    if (!source.title || !source.publisher || !/^\d{4}-\d{2}-\d{2}$/.test(source.checked)) throw Error("Resource source needs provenance and a review date.");
    if (url.hostname === "resources.finalsite.net" && !url.pathname.includes("/cdestatecous/")) throw Error("Document CDN references must use CDE’s official resource path.");
  }
  for (const resource of resourceRevisions) {
    const key = resource.id + "@" + resource.version;
    if (!/^[a-z][a-z0-9-]*$/.test(resource.id) || !/^\d+$/.test(resource.version) || identities.has(key)) throw Error("Resource identities must be unique and versioned.");
    identities.add(key);
    if (resource.status === "published") { if (currentIds.has(resource.id)) throw Error("Only one revision can be current."); currentIds.add(resource.id); }
    if (!["published", "superseded", "draft"].includes(resource.status) || !["student", "staff"].includes(resource.audience)) throw Error("Invalid resource publication state or audience.");
    if (resource.minutes !== 5 || (!Array.isArray(resource.questions) || resource.questions.length < 1 || resource.questions.length > 8) || !resource.purpose || !resource.evidenceNote || !resource.alternative || !resource.sources.length) throw Error("Worksheets need a focused five-minute purpose, short guided prompts, evidence guidance and sources.");
    if (!resource.grades.length || resource.grades.some((grade) => !Number.isInteger(grade) || grade < 0 || grade > 12)) throw Error("Invalid resource grade band.");
    if (!["I", "C", "A", "P"].includes(resource.domain)) throw Error("Choose an existing planning domain.");
    if (resource.elements.some((id) => !qualityElements.some((element) => element.id === id)) || resource.components.some((id) => !components.has(id))) throw Error("Invalid resource learning or component mapping.");
    if (resource.sources.some((source) => !Object.hasOwn(resourceSources, source.id))) throw Error("Unknown resource source.");
    if (resource.design === "guided-short" && resource.questions.some((q) => !Array.isArray(q.topics) || !q.topics.length || q.topics.length > 5 || q.topics.some((v) => typeof v !== "string" || !v.trim()) || typeof q.example !== "string" || !q.example.trim())) throw Error("Guided worksheets need topic ideas and an illustrative example for each prompt.");
    const fields = new Set();
    for (const question of resource.questions) {
      if (!/^[a-z][a-z0-9-]*$/.test(question.id) || fields.has(question.id) || !question.text || !question.starter || (question.contextKey && !contextKeys.has(question.contextKey))) throw Error("Invalid question or unsafe planning-context field.");
      fields.add(question.id);
    }
  }
  return true;
}
validateResourceCatalog();
