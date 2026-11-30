// Optional learning guidance adapted from the four-page High School ICAP
// Quality Indicators source. IDs preserve its missing CA3 and AP Sub-Indicator 3.
// These relationships do not add assignments or change legal applicability.
export const qualityIndicators = [
  {
    "id": "SA",
    "title": "Self-Awareness",
    "page": 1
  },
  {
    "id": "CA",
    "title": "Career Awareness",
    "page": 1
  },
  {
    "id": "PA",
    "title": "Postsecondary Aspirations",
    "page": 2
  },
  {
    "id": "PO",
    "title": "Postsecondary Options",
    "page": 2
  },
  {
    "id": "EE",
    "title": "Environmental Expectations",
    "page": 3
  },
  {
    "id": "AP",
    "title": "Academic Planning",
    "page": 3
  },
  {
    "id": "ES",
    "title": "Employability Skills",
    "page": 4
  },
  {
    "id": "PFL",
    "title": "Personal Financial Literacy",
    "page": 4
  }
];

export const qualityElements = [
  {
    "id": "SA1",
    "indicator": "SA",
    "label": "Element 1",
    "title": "Recognize interests, strengths and aspirations",
    "page": 1,
    "domains": [
      "I"
    ],
    "components": [
      "career"
    ],
    "questions": [
      "What did the student discover about an interest or strength?",
      "How does that discovery influence an option or next step?"
    ],
    "evidence": "A discovery reflection or creative work with the student’s explanation; a survey score alone is incomplete.",
    "examples": [
      "Discover interests or talents through exercises or assessments.",
      "Describe distinctive personal attributes.",
      "Explain how those attributes may help or challenge a career goal."
    ]
  },
  {
    "id": "SA2",
    "indicator": "SA",
    "label": "Element 2",
    "title": "Use self-management, social skills and balanced routines",
    "page": 1,
    "domains": [
      "I",
      "A"
    ],
    "components": [],
    "questions": [
      "What happened in a challenging task or team activity?",
      "Which strategy did the student try, and what will they change next?"
    ],
    "evidence": "A specific example of a decision, collaboration, persistence, independent action or manageable routine.",
    "examples": [
      "Make informed, ethical and socially responsible decisions.",
      "Collaborate with others through shared interests and activities.",
      "Practice self-direction and persistence on a difficult task.",
      "Work independently toward an academic or personal goal.",
      "Balance academic, personal and community commitments."
    ]
  },
  {
    "id": "SA3",
    "indicator": "SA",
    "label": "Element 3",
    "title": "Build supportive relationships and self-advocacy",
    "page": 1,
    "domains": [
      "I"
    ],
    "components": [],
    "questions": [
      "Who can the student approach for a particular kind of help?",
      "What did they practice in leadership or asking for support?"
    ],
    "evidence": "A support map, leadership reflection or account of a self-advocacy conversation; a staff owner alone is insufficient.",
    "examples": [
      "Develop a network of adult mentors for planning support.",
      "Identify leadership qualities and develop them through practice and reflection.",
      "Identify people who can help during transitions or challenges.",
      "Practice self-advocacy through oral or written communication."
    ]
  },
  {
    "id": "CA1",
    "indicator": "CA",
    "label": "Element 1",
    "title": "Explore several pathways and geographic opportunities",
    "page": 1,
    "domains": [
      "C"
    ],
    "components": [
      "career"
    ],
    "questions": [
      "Which possible pathways did the student investigate?",
      "How do requirements and opportunities differ across locations?"
    ],
    "evidence": "A dated comparison of pathways with sources and the student’s reasons for exploring them.",
    "examples": [
      "Explore a primary pathway in local, regional, national and global contexts.",
      "Explore two additional career pathways, using a current career-cluster resource."
    ]
  },
  {
    "id": "CA2",
    "indicator": "CA",
    "label": "Element 2",
    "title": "Examine stereotypes, culture, economics and career information",
    "page": 1,
    "domains": [
      "C",
      "I"
    ],
    "components": [
      "career",
      "financial"
    ],
    "questions": [
      "Which assumption about a career did the student question?",
      "What did reliable information about work, pay or access change?"
    ],
    "evidence": "A student-selected reflection and sourced career information; do not infer beliefs or constraints from identity.",
    "examples": [
      "Recognize stereotypes and the barriers they can create.",
      "Reflect on cultural influences on career choice.",
      "Explain economic influences on possible pathways.",
      "Consider how a career’s typical pay affects possible lifestyle choices.",
      "Continuation of the preceding pay-and-lifestyle example; the PDF prints this as a separate bullet.",
      "Use multiple personal and community sources for career information."
    ]
  },
  {
    "id": "CA4",
    "indicator": "CA",
    "label": "Element 4",
    "title": "Connect self-management and professional responsibilities",
    "page": 1,
    "domains": [
      "C",
      "I"
    ],
    "components": [],
    "questions": [
      "Which ethical or social responsibility matters in this field?",
      "How could a self-management habit help the student handle it?"
    ],
    "evidence": "A scenario response or career conversation explaining the effect of a decision on other people.",
    "examples": [
      "Explain how self-management affects career exploration and awareness.",
      "Explain ethical and social responsibilities of careers under consideration."
    ]
  },
  {
    "id": "PA1",
    "indicator": "PA",
    "label": "Element 1",
    "title": "Explore occupations through interests and future visions",
    "page": 2,
    "domains": [
      "I",
      "C"
    ],
    "components": [
      "career"
    ],
    "questions": [
      "What possible future interests the student, and why?",
      "Which experience could help them explore that possibility?"
    ],
    "evidence": "A future-self reflection linked to an experience; several possible futures and changed interests are welcome.",
    "examples": [
      "Describe a possible future working life and related aspirations.",
      "Take part in interest-related activities connected to a postsecondary vision."
    ]
  },
  {
    "id": "PA2",
    "indicator": "PA",
    "label": "Element 2",
    "title": "Learn from a community career mentor and examine access",
    "page": 2,
    "domains": [
      "C"
    ],
    "components": [
      "experience"
    ],
    "questions": [
      "What did the student learn from a community professional?",
      "Which local barrier or opportunity elsewhere did they investigate?"
    ],
    "evidence": "An interview or mentor check-in reflection. A planned meeting is different from a conversation that occurred.",
    "examples": [
      "Connect with a community professional for practical career information.",
      "Identify local access barriers and locations with relevant employment opportunities."
    ]
  },
  {
    "id": "PA3",
    "indicator": "PA",
    "label": "Element 3",
    "title": "Connect aspirations, values and an action plan",
    "page": 2,
    "domains": [
      "I",
      "P"
    ],
    "components": [
      "career",
      "annual"
    ],
    "questions": [
      "Why does this possible future matter to the student?",
      "How does the next action fit their values and life priorities?"
    ],
    "evidence": "A student explanation connecting aspiration, reasons and an achievable action plan.",
    "examples": [
      "Explain a future vision and a plan to make progress toward it.",
      "Connect values and academic aspirations to personal life priorities and the action plan."
    ]
  },
  {
    "id": "PO1",
    "indicator": "PO",
    "label": "Element 1",
    "title": "Use self-knowledge and assessments to choose options",
    "page": 2,
    "domains": [
      "I",
      "A",
      "C"
    ],
    "components": [
      "assessment",
      "career",
      "sequence"
    ],
    "questions": [
      "What does the student think an assessment or discovery result means?",
      "How did they use that information, alongside other evidence, to plan?"
    ],
    "evidence": "An assessment-to-plan reflection; a score report alone does not show interpretation or decision-making.",
    "examples": [
      "Apply career or college-readiness assessment information to planning.",
      "Apply personal strengths and challenges to possible options.",
      "Use informed reasoning to compare career fit.",
      "Communicate an academic action plan through a portfolio or other media."
    ]
  },
  {
    "id": "PO2",
    "indicator": "PO",
    "label": "Element 2",
    "title": "Compare postsecondary routes, requirements and tradeoffs",
    "page": 2,
    "domains": [
      "C",
      "P"
    ],
    "components": [
      "career",
      "sequence",
      "financial"
    ],
    "questions": [
      "Which education, training or other routes did the student compare?",
      "What are the benefits, costs and practical tradeoffs for them?"
    ],
    "evidence": "A route comparison with dated sources, personal reasoning and questions still to check.",
    "examples": [
      "Distinguish college, technical and apprenticeship routes and their fit.",
      "Connect self-knowledge and self-directed learning to opportunities.",
      "Use digital tools to research and choose possible options.",
      "Compare costs, benefits and personal, social, environmental or family tradeoffs."
    ]
  },
  {
    "id": "PO3",
    "indicator": "PO",
    "label": "Element 3",
    "title": "Prepare for postsecondary learning and professional interactions",
    "page": 2,
    "domains": [
      "A",
      "P"
    ],
    "components": [
      "applications",
      "sequence"
    ],
    "questions": [
      "What did the student practice in preparing for learning, work or an interview?",
      "What feedback or transition strategy will they use next?"
    ],
    "evidence": "A practice record with reflection or feedback; a resume alone does not demonstrate interview or communication skill.",
    "examples": [
      "Engage with challenging coursework, advanced learning and preparation opportunities.",
      "Practice vocabulary and behaviors for professional interaction.",
      "Practice application and interview communication, including explaining strengths.",
      "Use reasoning, responsibility and self-management during transitions."
    ]
  },
  {
    "id": "EE1",
    "indicator": "EE",
    "label": "Element 1",
    "title": "Use community resources and address opportunity barriers",
    "page": 3,
    "domains": [
      "I",
      "C",
      "A"
    ],
    "components": [],
    "questions": [
      "Which community strengths or learning resources could help?",
      "What access action was agreed, and could the student use the opportunity?"
    ],
    "evidence": "A resource map and follow-up on access; distinguish an opportunity offered from one the student could use.",
    "examples": [
      "Engage with activities addressing equitable access to resources.",
      "Identify and use regional academic resources that reduce limitations.",
      "Explain community strengths and limitations and how to use available strengths."
    ]
  },
  {
    "id": "EE2",
    "indicator": "EE",
    "label": "Element 2",
    "title": "Connect with positive community and extracurricular opportunities",
    "page": 3,
    "domains": [
      "I",
      "C"
    ],
    "components": [],
    "questions": [
      "Which activity or community connection feels useful or welcoming?",
      "What did participation contribute, or what help would make it possible?"
    ],
    "evidence": "A student-selected engagement reflection. Use positive opportunities rather than risk labels or judgments about peers.",
    "examples": [
      "Make choices that reduce negative environmental influences on future options.",
      "Pursue positive community programs or clubs connected to development."
    ]
  },
  {
    "id": "EE3",
    "indicator": "EE",
    "label": "Element 3",
    "title": "Understand environmental influences and plan needed support",
    "page": 3,
    "domains": [
      "I",
      "P"
    ],
    "components": [],
    "questions": [
      "What makes the next step easier or harder, if the student wishes to discuss it?",
      "What practical support and follow-up have they agreed?"
    ],
    "evidence": "A high-level planning implication and agreed support. Keep health, family financial and other sensitive details in approved systems.",
    "examples": [
      "Reflect voluntarily on values and beliefs affecting career options.",
      "Consider household or financial constraints affecting next steps.",
      "Identify geographic constraints on a pathway.",
      "Identify environmental influences on wellbeing and plan appropriate support."
    ]
  },
  {
    "id": "AP1",
    "indicator": "AP",
    "label": "Element 1",
    "title": "Practice academic organization, communication and self-management",
    "page": 3,
    "domains": [
      "A",
      "I"
    ],
    "components": [],
    "questions": [
      "Which academic task or communication challenge did the student work on?",
      "What strategy did they try and what result did they notice?"
    ],
    "evidence": "A strategy reflection, organizer or observation of practice; a grade alone does not show how a strategy was used.",
    "examples": [
      "Use organization to complete coursework on time.",
      "Practice constructive interpersonal and conflict-resolution skills.",
      "Use self-advocacy when coursework issues arise.",
      "Explain how goals, effort, motivation, stress management and organization affect options."
    ]
  },
  {
    "id": "AP2",
    "indicator": "AP",
    "label": "Element 2",
    "title": "Connect classroom standards and transferable skills to careers",
    "page": 3,
    "domains": [
      "A",
      "C"
    ],
    "components": [],
    "questions": [
      "Which skill is visible in a classroom project?",
      "How could the same skill be used in a real work task?"
    ],
    "evidence": "A work sample and explanation of communication, collaboration, responsibility or problem-solving in context.",
    "examples": [
      "Explain and demonstrate communication, teamwork and problem-solving in classroom work.",
      "Practice responsibility and accountability through work completion and engagement."
    ]
  },
  {
    "id": "AP3",
    "indicator": "AP",
    "label": "Sub-Indicator 3",
    "title": "Choose an intentional course sequence for graduation and future goals",
    "page": 3,
    "domains": [
      "A",
      "C"
    ],
    "components": [
      "sequence",
      "academic"
    ],
    "questions": [
      "How does the planned course sequence connect to the student’s interests?",
      "Which prerequisites, challenging options or accessible alternatives were checked?"
    ],
    "evidence": "A counselor-reviewed course plan and student explanation; local graduation approval remains a separate decision.",
    "examples": [
      "Use interests, values and abilities to inform education or career choices.",
      "Select high-school courses compatible with career interests.",
      "Plan intentionally for challenging courses, including concurrent enrollment or AP when appropriate."
    ]
  },
  {
    "id": "ES1",
    "indicator": "ES",
    "label": "Element 1",
    "title": "Understand career requirements and locate employment resources",
    "page": 4,
    "domains": [
      "C",
      "P"
    ],
    "components": [
      "career"
    ],
    "questions": [
      "What skills, training and systems does this kind of work involve?",
      "Which employment information resources could the student use?"
    ],
    "evidence": "A researched career profile explaining entry requirements, useful systems and sources of help.",
    "examples": [
      "Identify interpersonal, technological and community systems relevant to employability.",
      "Find employment resources across relevant local, state, national or international settings."
    ]
  },
  {
    "id": "ES2",
    "indicator": "ES",
    "label": "Element 2",
    "title": "Develop and explain employability strengths through practice",
    "page": 4,
    "domains": [
      "C",
      "A",
      "I"
    ],
    "components": [],
    "questions": [
      "Which employability skill did the student deliberately practice?",
      "What did feedback or reflection suggest for the next attempt?"
    ],
    "evidence": "A specific practice, feedback and improvement example from classroom, community or workplace learning.",
    "examples": [
      "Explain personal and professional strengths related to a goal.",
      "Describe specific steps being taken to improve traits relevant to a pathway."
    ]
  },
  {
    "id": "ES3",
    "indicator": "ES",
    "label": "Element 3",
    "title": "Improve foundational skills and connect progress to future work",
    "page": 4,
    "domains": [
      "A",
      "C"
    ],
    "components": [],
    "questions": [
      "Which foundational skill is the student developing?",
      "What progress evidence and career use can they explain?"
    ],
    "evidence": "Dated work or progress evidence, a learning action and the student’s explanation of its relevance to work.",
    "examples": [
      "Work to improve academic competencies relevant to employment, such as mathematics or writing.",
      "Act on a personal plan to improve foundational employability skills.",
      "Explain how academic performance affects possible career options."
    ]
  },
  {
    "id": "PFL1",
    "indicator": "PFL",
    "label": "Element 1",
    "title": "Understand costs, aid vocabulary and appropriate application steps",
    "page": 4,
    "domains": [
      "P"
    ],
    "components": [
      "financial",
      "aid",
      "awareness",
      "aidPractice"
    ],
    "questions": [
      "How does the student explain costs, funding and current aid terms?",
      "What aid question or next step fits their pathway and stage?"
    ],
    "evidence": "An explanation of cost and funding with a next step; keep awareness, requested help, practice and actual submission separate.",
    "examples": [
      "Understand FAFSA and relevant aid applications and appropriate next steps; modernize the source’s blanket completion example.",
      "Find and explain a pathway’s cost of attendance.",
      "Replace the source’s expected-family-contribution exercise with current SAI and aid terminology."
    ]
  },
  {
    "id": "PFL2",
    "indicator": "PFL",
    "label": "Element 2",
    "title": "Plan a realistic budget and explore Colorado funding options",
    "page": 4,
    "domains": [
      "P"
    ],
    "components": [
      "financial",
      "aid"
    ],
    "questions": [
      "What assumptions and sources are used in the sample budget?",
      "Which Colorado funding options and follow-up questions did the student identify?"
    ],
    "evidence": "A dated illustrative budget and funding comparison; confirm eligibility with the institution and avoid private household data.",
    "examples": [
      "Use current resources in place of the historical College in Colorado destination.",
      "Build a budget including possible future earnings and expenses.",
      "Explore the College Opportunity Fund and appropriate application and authorization steps.",
      "Compare suitable traditional and other funding sources and their obligations."
    ]
  }
];

export function qualityElement(id) {
  return qualityElements.find((element) => element.id === id);
}
export function qualityForComponent(id) {
  return qualityElements.filter((element) => element.components.includes(id));
}
