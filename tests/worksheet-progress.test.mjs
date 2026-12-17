import test from "node:test";
import assert from "node:assert/strict";
import { fixtures, exportStudent } from "../public/model.mjs";
import { findResource } from "../public/resource-catalog.mjs";
import { newLearningActivity, plannedWorksheetRecord, validateLearningActivities, reconcileLearningActivities } from "../public/learning-policy.mjs";
import { worksheetCompletion, worksheetAssignmentGroups, worksheetAssignmentKey, worksheetProgressModel, worksheetProgress } from "../public/worksheet-progress.mjs";
import { buildSearchContext } from "../public/search-context.mjs";

const assignment = (id="bulk-one") => ({id,assignedAt:"2026-11-30T19:00:00.000Z",assignedBy:"PRIVATE-STAFF-NAME"});
function students() {
  const resource=findResource("sample-budget");
  return fixtures().slice(0,4).map((student,index)=>plannedWorksheetRecord({...student,grade:index<2?10:11},resource,{id:"assigned-"+index,date:"2026-11-30",assignment:assignment()}));
}

test("worksheet completion requires Recorded plus responses or uploaded pages and never changes evidence decisions",()=>{
  const activity=newLearningActivity(findResource("sample-budget"),{id:"copy",date:"2026-11-30",owner:"Staff"});
  activity.status="Planned";assert.equal(worksheetCompletion(activity),"not_started");
  activity.responses[findResource("sample-budget").questions[0].id]="A response";assert.equal(worksheetCompletion(activity),"in_progress");
  activity.status="Recorded";assert.equal(worksheetCompletion(activity),"completed");
  const reviews=structuredClone(activity.reviews);
  activity.responses[findResource("sample-budget").questions[0].id]=" ";assert.equal(worksheetCompletion(activity),"needs_content");
  activity.documentIds=["upload"];assert.equal(worksheetCompletion(activity),"completed");
  assert.deepEqual(activity.reviews,reviews);
});

test("separate bulk runs, template versions and portfolio years stay separate while students count once",()=>{
  const roster=students(), resource=findResource("sample-budget");
  roster[0].learningActivities[0].status="Recorded";roster[0].learningActivities[0].responses[findResource("sample-budget").questions[0].id]="Complete";
  const copy=structuredClone(roster[0].learningActivities[0]);copy.id="second-pending-copy";copy.status="In progress";
  roster[0].learningActivities.push(copy);
  const other=plannedWorksheetRecord({...fixtures()[4],grade:10},resource,{id:"other-run",date:"2026-11-30",assignment:assignment("bulk-two")});
  const group=worksheetAssignmentGroups([...roster,other]).find(group=>group.assignmentId==="bulk-one");
  assert.equal(group.members.length,4);assert.equal(group.members.find(row=>row.student.id===roster[0].id).completion,"in_progress");
  assert.equal(group.members.find(row=>row.student.id===roster[0].id).activity.id,"second-pending-copy");
  assert.equal(worksheetAssignmentGroups([...roster,other]).length,2);
  const historic=structuredClone(roster[1]);historic.id="historic";historic.year="2025–26";
  assert.equal(worksheetAssignmentGroups([...roster,historic]).length,2);
  const old=newLearningActivity(findResource("career-conversation","1"),{id:"old",date:"2026-11-30",owner:"Staff"});
  const current=newLearningActivity(findResource("career-conversation","2"),{id:"current",date:"2026-11-30",owner:"Staff"});
  assert.notEqual(worksheetAssignmentKey(old,"2026–27"),worksheetAssignmentKey(current,"2026–27"));
});

test("grade and school filters scope counts before the completion-status filter and saved edits update immediately",()=>{
  const roster=students();
  roster[0].learningActivities[0].status="Recorded";roster[0].learningActivities[0].responses[findResource("sample-budget").questions[0].id]="A completed response";
  const view=worksheetProgressModel(roster,{grade:"10",status:"pending"});
  assert.equal(view.cohort.length,2);assert.equal(view.completed,1);assert.equal(view.pending,1);assert.equal(view.matching,1);
  assert.equal(view.rows[0].student.id,roster[1].id);
  assert.equal(worksheetProgressModel(roster,{grade:"10",status:"completed"}).completed,1);
  assert.equal(worksheetProgressModel(roster,{grade:"11",status:"all"}).matching,2);
  const school=roster[0].school;
  assert.ok(worksheetProgressModel(roster,{school,status:"all"}).rows.every(row=>row.student.school===school));
  roster[1].learningActivities[0].status="Recorded";roster[1].learningActivities[0].documentIds=["completed-page"];
  assert.equal(worksheetProgressModel(roster,{grade:"10",status:"pending"}).matching,0);
  assert.equal(worksheetProgressModel(roster,{grade:"10",status:"all"}).completed,2);
});

test("earlier and individual worksheets are labeled without inferring a bulk cohort",()=>{
  const roster=students();roster[0].learningActivities[0].assignment=null;
  const groups=worksheetAssignmentGroups(roster);assert.equal(groups.length,2);
  const old=groups.find(group=>!group.assignmentId);assert.equal(old.members.length,1);
  const html=worksheetProgress(roster,{assignmentKey:old.key,status:"all"},{visible:true,nameFor:student=>student.name});
  assert.match(html,/does not reconstruct a past bulk selection/);
  assert.match(html,/Students with saved records/);
  assert.ok(!html.includes("PRIVATE-STAFF-NAME"));
});

test("progress masks names and excludes worksheet narratives, filenames and assignment author from the UI and model context",()=>{
  const roster=students();roster[0].name="PRIVATE-STUDENT-NAME";
  roster[0].learningActivities[0].responses[findResource("sample-budget").questions[0].id]="PRIVATE-WORKSHEET-RESPONSE";
  roster[0].learningActivities[0].reference="PRIVATE-FILE.pdf";
  const hidden=worksheetProgress(roster,{status:"all"},{visible:false,nameFor:student=>student.name});
  assert.ok(!hidden.includes("PRIVATE-"));assert.match(hidden,/Student 001/);
  const visible=worksheetProgress(roster,{status:"all"},{visible:true,nameFor:student=>student.name});
  assert.match(visible,/PRIVATE-STUDENT-NAME/);assert.ok(!visible.includes("PRIVATE-WORKSHEET-RESPONSE"));assert.ok(!visible.includes("PRIVATE-FILE.pdf"));
  const context=buildSearchContext("ICAP overview",roster);
  assert.ok(!context.modelContext.includes("PRIVATE-"));
  assert.ok(!exportStudent(roster[0]).html.includes("PRIVATE-STAFF-NAME"));
});

test("bulk assignment identity is validated, server-attributed and immutable during worksheet edits",()=>{
  const original=students()[0];const activity=original.learningActivities[0];
  const canonical=validateLearningActivities(original.learningActivities);
  reconcileLearningActivities([],canonical,{action:"Learning activity saved",actor:"Authenticated staff",timestamp:"2026-11-30T20:00:00.000Z"});
  assert.equal(canonical[0].assignment.assignedBy,"Authenticated staff");assert.equal(canonical[0].assignment.assignedAt,"2026-11-30T20:00:00.000Z");
  const edited=structuredClone(canonical);edited[0].responses[findResource("sample-budget").questions[0].id]="A new answer";
  reconcileLearningActivities(canonical,edited,{action:"Learning activity saved",actor:"Other staff",timestamp:"2026-11-30T21:00:00.000Z"});
  assert.deepEqual(edited[0].assignment,canonical[0].assignment);
  const tampered=structuredClone(edited);tampered[0].assignment.id="different-bulk";
  assert.throws(()=>reconcileLearningActivities(edited,tampered,{action:"Learning activity saved"}),/original assignment identity/);
  assert.throws(()=>validateLearningActivities([{...activity,assignment:{...assignment(),studentIds:["foreign-student"]}}]),/metadata/);
  assert.throws(()=>validateLearningActivities([{...activity,assignment:{...assignment(),assignedAt:"invalid"}}]),/time/);
});

test("large assignment views paginate safely and preserve completion totals",()=>{
  const base=students()[0];const roster=Array.from({length:121},(_,index)=>({...structuredClone(base),id:"student-"+index,name:"Student "+String(index).padStart(3,"0")}));
  const first=worksheetProgressModel(roster,{status:"all",page:0});const last=worksheetProgressModel(roster,{status:"all",page:99});
  assert.equal(first.rows.length,50);assert.equal(last.rows.length,21);assert.equal(last.page,2);assert.equal(last.pages,3);
  assert.equal(first.cohort.length,121);assert.equal(last.pending,121);
});

test("an unavailable selected assignment never substitutes a different cohort or student links",()=>{
  const roster=students();const filters={assignmentKey:"no-longer-accessible",grade:"10",status:"pending"};
  const view=worksheetProgressModel(roster,filters);
  assert.equal(view.group,null);assert.equal(view.unavailable,true);assert.equal(view.cohort.length,0);assert.equal(view.rows.length,0);
  const html=worksheetProgress(roster,filters,{visible:true,nameFor:student=>student.name});
  assert.match(html,/Selected assignment unavailable/);assert.match(html,/choose another assignment/);
  assert.ok(!html.includes('data-progress-student='));assert.ok(!html.includes('data-progress-total'));
  assert.ok(!html.includes(roster[0].name));
});

test("refreshing an explicitly selected assignment keeps its cohort when a newer run arrives",()=>{
  const roster=students();const key=worksheetAssignmentGroups(roster)[0].key;
  const newer=plannedWorksheetRecord({...fixtures()[4],grade:10},findResource("sample-budget"),{id:"newer-copy",date:"2026-11-30",assignment:{...assignment("newer-run"),assignedAt:"2026-11-30T23:00:00.000Z"}});
  const view=worksheetProgressModel([...roster,newer],{assignmentKey:key,grade:"10",status:"pending"});
  assert.equal(view.group.assignmentId,"bulk-one");assert.equal(view.cohort.length,2);assert.equal(view.matching,2);
  assert.ok(!view.rows.some(row=>row.student.id===newer.id));
});

test("progress omits edit controls for view-only staff and keeps demo previews inside their role", () => {
  const roster = students();
  const options = { visible: true, nameFor: student => student.name, canEdit: () => false };
  const restricted = worksheetProgress(roster, {}, options);
  assert.doesNotMatch(restricted, /open-assigned-worksheet/);
  assert.match(restricted, /open-assigned-record/);
  const preview = worksheetProgress(roster.slice(0, 1), {}, { ...options, previewReadOnly: true });
  assert.doesNotMatch(preview, /open-assigned-/);
  assert.match(preview, /Read-only preview/);
  assert.ok(!preview.includes(roster[1].name));
});
