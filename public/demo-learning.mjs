import { findResource } from './resource-catalog.mjs';
import { newLearningActivity, validateLearningActivities } from './learning-policy.mjs';

const demoCareerExamples = [
  ['Helping people and explaining things clearly.', 'Compare nursing and medical-assisting pathways at a community college.', 'Ask my science teacher about a health-care career conversation.'],
  ['Building things and finding out how they work.', 'Explore an electrician apprenticeship and a technical-college program.', 'Ask my advisor to help compare two local training options.'],
  ['Solving problems and trying different designs.', 'Learn about engineering technology and applied design.', 'Bring two questions about design careers to my next advising meeting.'],
  ['Organizing projects and working with a team.', 'Compare business classes, a certificate and entry-level work experience.', 'Ask my business teacher about a small school project I could help organize.'],
];

// Enrich only the fictional Try It roster, in browser memory. This function
// has no network, storage or model access and never supplies production seeds.
export function demoLearningPortfolios(students, { today }) {
  const calendarDate = (year, days) => {
    const date = new Date(today + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + days);
    return [year.slice(0,4) + '-07-01', date.toISOString().slice(0,10)].sort().at(-1);
  };
  return students.map((student,index) => {
    const career = demoCareerExamples[Math.floor(index / 4) % demoCareerExamples.length];
    const reviewDate = calendarDate(student.year,14);
    const answers = {
      'career-conversation':career,
      'annual-reflection':[
        'Understand the steps and costs of a pathway connected to my interests.',
        'I still want to explore my goal, and I now want to compare a second route before deciding.',
        'Compare two programs and connect next year’s course choices to what I learn.',
        `Meet with my advisor again on ${reviewDate} and bring my questions.`,
      ],
      'goal-benchmark':[
        student.goal,
        'Take part in one career conversation and compare two training or study options.',
        'Save a short comparison with one question I still want to ask.',
        `My advisor will help me review the comparison on ${reviewDate}.`,
      ],
      'academic-progress':[
        'Check my progress in mathematics and plan a useful next course.',
        'My recent practice work improved. I still need my teacher to confirm which course is the best fit.',
        'Bring my course questions to the mathematics teacher and then review them with my advisor.',
      ],
      'sample-budget':[
        'Fictional practice scenario: $1,800 monthly take-home income.',
        'Housing $700, food $300, transportation $150, phone $50, other costs $200 and savings $200: $1,600 total.',
        '$1,800 − $1,600 = $200 left in this practice budget.',
        'Compare the total again if transportation costs rise by $100. These are sample amounts, not my family’s finances.',
      ],
      'resume-example':[
        'Fictional example: helped organize a school club’s supply drive.',
        'Sorted donated items with a team and made a checklist so supplies were ready for pickup.',
        'Ask the club sponsor to confirm the dates and describe my own contribution accurately.',
      ],
    };
    const careerStatus = ['Recorded','Planned','In progress','Recorded','Recorded'][index % 5];
    const annualStatus = index % 3 === 1 ? 'In progress' : 'Recorded';
    const extraId = {9:'goal-benchmark',10:'academic-progress',11:'sample-budget',12:'resume-example'}[student.grade];
    const definitions = [
      ['career-conversation',careerStatus],
      ['annual-reflection',annualStatus],
      [extraId,Math.floor(index / 4) % 4 === 0 ? 'In progress' : 'Recorded'],
    ];
    const activities = structuredClone(student.learningActivities || []);
    for (const [resourceId,status] of definitions) {
      const resource = findResource(resourceId);
      if (!resource || !resource.grades.includes(Number(student.grade))) throw Error('Choose a grade-appropriate fictional worksheet.');
      const id = `demo-resource-${student.id}-${student.year.slice(0,4)}-${resourceId}`;
      if (activities.some(activity => activity.id === id)) continue;
      const date = calendarDate(student.year,-7-(index % 14));
      const activity = newLearningActivity(resource,{id,date,owner:student.owner});
      activity.status = status;
      activity.assignment = {
        id:`demo-resource-${student.year.slice(0,4)}-${resourceId}-grade-${student.grade}`,
        assignedAt:calendarDate(student.year,-35)+'T15:00:00.000Z',
        assignedBy:student.owner,
      };
      activity.responses = Object.fromEntries(resource.questions.map((question,questionIndex) => [question.id,status === 'Planned' || (status === 'In progress' && questionIndex > 0) ? '' : answers[resourceId][questionIndex]]));
      activity.reference = status === 'Planned' ? '' : 'Fictional demo portfolio / ' + resource.title;
      activity.evidenceDate = status === 'Planned' ? '' : date;
      activity.shareResponses = status === 'Recorded' && index % 2 === 0;
      // Recorded answers demonstrate workflow completion. Element and legal
      // documentation review decisions remain independent and unaltered.
      activities.push(activity);
    }
    return { ...student,learningActivities:validateLearningActivities(activities) };
  });
}
