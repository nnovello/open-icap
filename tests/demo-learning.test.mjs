import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixtures, coverage } from '../public/model.mjs';
import { demoLearningPortfolios } from '../public/demo-learning.mjs';
import { validateLearningActivities } from '../public/learning-policy.mjs';
import { findResource } from '../public/resource-catalog.mjs';
import { taskStudentProgress } from '../public/task-policy.mjs';
import { worksheetAssignmentGroups, worksheetProgressModel } from '../public/worksheet-progress.mjs';
import { renderWorksheetBody } from '../public/worksheet-document.mjs';

test('fictional portfolios contain completed, in-progress and planned resource forms without changing documentation or the input roster',()=>{
  const original=fixtures(),snapshot=structuredClone(original),roster=demoLearningPortfolios(original,{today:'2026-11-30'});
  assert.deepEqual(original,snapshot);assert.equal(roster.length,100);
  const activities=roster.flatMap(student=>student.learningActivities);
  assert.equal(activities.length,300);
  assert.ok(activities.filter(activity=>activity.status==='Recorded').length>=180);
  assert.ok(activities.some(activity=>activity.status==='In progress'));
  assert.ok(activities.some(activity=>activity.status==='Planned'));
  assert.equal(new Set(activities.map(activity=>activity.resourceId)).size,6);
  for(const [index,student] of roster.entries()) {
    assert.deepEqual(coverage(student),coverage(original[index]));
    assert.deepEqual(student.reviews,original[index].reviews);
    assert.deepEqual(validateLearningActivities(student.learningActivities),student.learningActivities);
    assert.ok(student.learningActivities.every(activity=>findResource(activity.resourceId,activity.resourceVersion).grades.includes(student.grade)));
    for(const activity of student.learningActivities) {
      assert.deepEqual(activity.documentIds,[]);
      assert.ok(activity.date>='2026-07-01' && activity.date<='2026-11-30');
      assert.ok(Object.values(activity.reviews).every(review=>review.status==='Needs review' && !review.reviewer));
      if(activity.status==='Recorded') assert.ok(Object.values(activity.responses).every(value=>value.trim() && !value.includes('___')));
      if(activity.status==='Planned') assert.ok(Object.values(activity.responses).every(value=>!value));
    }
  }
  assert.deepEqual(demoLearningPortfolios(roster,{today:'2026-11-30'}),roster,'Repeated enrichment preserves saved demo work.');
});

test('every grade and school has realistic progress and saved assignment cohorts with openable responses',()=>{
  const roster=demoLearningPortfolios(fixtures(),{today:'2026-11-30'}),resource=findResource('career-conversation');
  const task={resourceId:resource.id,resourceVersion:resource.version};
  for(const grade of [9,10,11,12]) {
    const cohort=roster.filter(student=>student.grade===grade),statuses=cohort.map(student=>taskStudentProgress(task,student));
    assert.equal(statuses.filter(status=>status==='completed').length,15);
    assert.equal(statuses.filter(status=>status==='in_progress').length,5);
    assert.equal(statuses.filter(status=>status==='not_started').length,5);
    for(const school of new Set(cohort.map(student=>student.school))) {
      const schoolStatuses=cohort.filter(student=>student.school===school).map(student=>taskStudentProgress(task,student));
      assert.ok(schoolStatuses.includes('completed'));assert.ok(schoolStatuses.some(status=>status!=='completed'));
    }
  }
  const groups=worksheetAssignmentGroups(roster);assert.equal(groups.length,12);assert.ok(groups.every(group=>group.assignmentId));
  const group=groups.find(group=>group.resource.id==='career-conversation' && group.members[0].student.grade===9);
  const progress=worksheetProgressModel(roster,{assignmentKey:group.key,status:'all'});assert.equal(progress.completed,15);assert.equal(progress.pending,10);
  const activity=roster[0].learningActivities.find(activity=>activity.resourceId==='career-conversation');
  const html=renderWorksheetBody(resource,{answers:activity.responses,mode:'completed',date:activity.date});
  assert.ok(html.includes('Helping people and explaining things clearly.'));
});

test('demo enrichment is wired only into the fictional browser startup, with no persistence or model path',()=>{
  const app=readFileSync(new URL('../public/app.mjs',import.meta.url),'utf8');
  assert.match(app,/if \(state.demo\) \{[\s\S]*?state.students = demoLearningPortfolios\(fixtures\(\), \{ today: TODAY \}\)/);
  const source=readFileSync(new URL('../public/demo-learning.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(source,/\b(?:fetch|localStorage|sessionStorage|indexedDB)\s*[.(]/);
  assert.deepEqual(fixtures()[0].learningActivities,undefined);
});
