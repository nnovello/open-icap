import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import worker from '../src/worker.mjs';
import { hash, now } from '../src/security.mjs';
import { fixtures, coverage, YEAR } from '../public/model.mjs';
import { findResource } from '../public/resource-catalog.mjs';
import { newLearningActivity } from '../public/learning-policy.mjs';
import { validateTask, taskOccurrence, taskStudentProgress, taskStudentDue, taskDraftFromQuery } from '../public/task-policy.mjs';
import { tasksMarkup } from '../public/task-ui.mjs';
import { taskToday, taskReminderItems } from '../src/tasks.mjs';
import { buildReminderJobs } from '../src/reminders.mjs';
import { defaultReminders } from '../public/reminder-policy.mjs';
import { mountAISearch } from '../public/ai-search.mjs';
import { D1Adapter } from './d1-adapter.mjs';

const baseTask = () => ({title:'Career exploration',kind:'student',grade:9,year:YEAR,schoolId:'a1',available:YEAR.slice(0,4)+'-07-01',due:(Number(YEAR.slice(0,4))+1)+'-06-30',repeat:false,track:true,state:'active',resourceId:'career-conversation',resourceVersion:findResource('career-conversation').version});
async function taskFixture(t) {
  const sql = new DatabaseSync(':memory:'); t.after(()=>sql.close());
  sql.exec('PRAGMA foreign_keys=ON');
  for (const file of readdirSync(new URL('../drizzle/',import.meta.url)).filter(file=>file.endsWith('.sql')).sort()) sql.exec(readFileSync(new URL('../drizzle/'+file,import.meta.url),'utf8'));
  sql.exec(`INSERT INTO tenants(id,name,edition) VALUES('a','District A','self_hosted'),('b','District B','self_hosted');
    INSERT INTO schools(id,tenant_id,name) VALUES('a1','a','School One'),('a2','a','School Two'),('b1','b','School Other');
    INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES
    ('district','a','d','District Admin','district_admin',NULL),('school','a','s','School Admin','school_admin','a1'),('school2','a','s2','Second Admin','school_admin','a2'),
    ('teacher','a','t','Teacher One','school_admin','a1'),('teacher2','a','t2','Teacher Two','school_admin','a2'),('support','a','sp','Support Teacher','school_admin','a1'),('other','b','o','Other Admin','district_admin',NULL);
    INSERT INTO staff_access(membership_id,tenant_id,school_id,owner_name,email,can_edit,can_reassign,role) VALUES
    ('teacher','a','a1','Teacher One','one@example.test',1,0,'staff'),('teacher2','a','a2','Teacher Two','two@example.test',1,0,'staff'),('support','a','a1','Support Teacher','support@example.test',0,0,'staff');`);
  const credential='d'.repeat(64),cookies={};
  for (const [i,id] of ['district','school','school2','teacher','teacher2','support','other'].entries()) {
    cookies[id]=String(i+1).repeat(64);
    sql.prepare('INSERT INTO sessions(token_hash,membership_id,credential_hash,expires_at) VALUES(?,?,?,?)').run(await hash(cookies[id]),id,await hash(credential),now()+600);
  }
  const env={DB:new D1Adapter(sql),ENABLE_BOOTSTRAP:'true',BOOTSTRAP_TOKEN:credential};
  const call=(who,path='/api/tasks?year='+YEAR,data,method=data ? 'POST' : 'GET',origin='https://icap.test') => worker.fetch(new Request('https://icap.test'+path,{method,headers:{Cookie:'__Host-icap='+cookies[who],Origin:origin,'Content-Type':'application/json'},body:data===undefined ? undefined : JSON.stringify(data)}),env);
  const insert=(tenant,school,id,owner='Teacher One',grade=9,year=YEAR) => {
    const student={...fixtures()[0],id,school:school==='a1' ? 'School One' : school==='a2' ? 'School Two' : 'School Other',owner,grade,year,learningActivities:[]};
    sql.prepare('INSERT INTO students(tenant_id,id,school_id,payload,mutation_id) VALUES(?,?,?,?,?)').run(tenant,id,school,JSON.stringify(student),'seed');return student;
  };
  const create=async(who,value=baseTask())=>{const res=await call(who,'/api/tasks',value);assert.equal(res.status,201,await res.clone().text());return (await res.json()).task;};
  return {sql,call,insert,create,db:env.DB};
}

test('school schedules and task details remain tenant and school scoped, including shared known IDs',async t=>{
  const f=await taskFixture(t);f.insert('a','a1','shared');f.insert('a','a2','second','Teacher Two');f.insert('b','b1','shared');
  const task=await f.create('school');
  const detail=await f.call('school',`/api/tasks/${task.id}?year=${YEAR}`);assert.equal(detail.status,200);assert.match(detail.headers.get('cache-control'),/no-store/);
  const data=await detail.json();assert.deepEqual(data.targets.map(t=>t.id),['shared']);assert.equal(data.task.counts.total,1);
  for(const who of ['school2','other','teacher2']) assert.equal((await f.call(who,`/api/tasks/${task.id}?year=${YEAR}`)).status,404);
  for(const schoolId of ['','a2','b1']) assert.equal((await f.call('school','/api/tasks',{...baseTask(),schoolId})).status,403);
  assert.equal((await f.call('teacher','/api/tasks',baseTask())).status,403);
  assert.equal((await f.call('school','/api/tasks',baseTask(),'POST','https://evil.test')).status,403);
});

test('district plans span schools, remain district managed and school admins manage only school-origin plans',async t=>{
  const f=await taskFixture(t);f.insert('a','a1','first');f.insert('a','a2','second','Teacher Two');f.insert('b','b1','foreign');
  const district=await f.create('district',{...baseTask(),schoolId:''});
  assert.equal((await (await f.call('district',`/api/tasks/${district.id}?year=${YEAR}`)).json()).task.counts.total,2);
  const school=(await (await f.call('school')).json()).tasks.find(t=>t.id===district.id);assert.equal(school.counts.total,1);assert.equal(school.canManage,false);
  assert.equal((await f.call('school',`/api/tasks/${district.id}`,{...district,title:'Tampered'},'PUT')).status,403);
  const local=await f.create('school');
  const change=await f.call('district',`/api/tasks/${local.id}`,{...local,title:'District correction'},'PUT');assert.equal(change.status,200);
  assert.equal((await f.call('school',`/api/tasks/${local.id}`,{...local,title:'Stale change'},'PUT')).status,409);
  const edited=(await change.json()).task;
  assert.equal((await f.call('district',`/api/tasks/${local.id}`,{...edited,grade:10},'PUT')).status,400);
  assert.equal((await f.call('district','/api/tasks',{...baseTask(),schoolId:'b1'})).status,403);
});

test('tracking includes the whole matching grade, counts existing work and changes with live portfolio content',async t=>{
  const f=await taskFixture(t);const first=f.insert('a','a1','first');f.insert('a','a1','second');f.insert('a','a1','wrong-grade','Teacher One',10);
  const before=coverage(first),resource=findResource('career-conversation');
  const activity=newLearningActivity(resource,{id:'existing-work',date:taskToday(),owner:first.owner});activity.status='Recorded';activity.responses[resource.questions[0].id]='A completed fictional answer';
  first.learningActivities=[activity];f.sql.prepare('UPDATE students SET payload=? WHERE tenant_id=? AND id=?').run(JSON.stringify(first),'a',first.id);
  const task=await f.create('school');let data=await (await f.call('school',`/api/tasks/${task.id}?year=${YEAR}`)).json();
  assert.equal(data.task.counts.total,2);assert.equal(data.task.counts.completed,1);assert.deepEqual(coverage(first),before);
  f.insert('a','a1','new-student');data=await (await f.call('school',`/api/tasks/${task.id}?year=${YEAR}`)).json();assert.equal(data.task.counts.total,3);
  first.learningActivities[0].responses={};f.sql.prepare('UPDATE students SET payload=? WHERE tenant_id=? AND id=?').run(JSON.stringify(first),'a',first.id);
  data=await (await f.call('school',`/api/tasks/${task.id}?year=${YEAR}`)).json();assert.equal(data.task.counts.completed,0);
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM student_schedule_entries WHERE student_id=?').get('first').n,1);
  f.sql.prepare('DELETE FROM students WHERE tenant_id=? AND id=?').run('a','first');assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM student_schedule_entries WHERE student_id=?').get('first').n,0);
});

test('educators see only owned portfolios, not support-only students, and readonly access cannot edit worksheets',async t=>{
  const f=await taskFixture(t);f.insert('a','a1','owned');const supportOnly=f.insert('a','a1','support-only','Someone Else');supportOnly.supports=[{id:'support',title:'Private support',owner:'Teacher One',domain:'I',tier:1,status:'Active',due:taskToday(),progress:''}];
  f.sql.prepare('UPDATE students SET payload=? WHERE tenant_id=? AND id=?').run(JSON.stringify(supportOnly),'a','support-only');
  const task=await f.create('school');
  const detail=await (await f.call('teacher',`/api/tasks/${task.id}?year=${YEAR}`)).json();assert.deepEqual(detail.targets.map(t=>t.id),['owned']);
  f.sql.exec("UPDATE staff_access SET can_edit=0 WHERE membership_id='teacher'");
  const readonly=await (await f.call('teacher',`/api/tasks/${task.id}?year=${YEAR}`)).json();assert.equal(readonly.targets[0].canAct,false);
  const list=await (await f.call('teacher')).json();assert.equal(list.canCreate,false);assert.deepEqual(list.members.map(m=>m.id),['teacher']);
});

test('educator tasks require authorized recipients, completion versions and district powers for school-admin work',async t=>{
  const f=await taskFixture(t);
  const task=await f.create('school',{...baseTask(),kind:'educator',assignee:'all'});
  const path=`/api/tasks/${task.id}/completion`,complete={year:YEAR,membershipId:'teacher',completed:true,version:0};
  assert.equal((await f.call('teacher',path,complete,'PUT')).status,200);
  const auditCount=f.sql.prepare("SELECT COUNT(*) n FROM audit_events WHERE action LIKE 'Educator task %'").get().n;
  assert.equal((await f.call('teacher',path,complete,'PUT')).status,409);
  assert.equal(f.sql.prepare("SELECT COUNT(*) n FROM audit_events WHERE action LIKE 'Educator task %'").get().n,auditCount);
  let detail=await (await f.call('teacher',`/api/tasks/${task.id}?year=${YEAR}`)).json();assert.equal(detail.task.counts.completed,1);assert.equal(detail.targets.length,1);
  assert.equal((await f.call('support',path,{...complete,version:1},'PUT')).status,403);
  assert.equal((await f.call('teacher2',path,complete,'PUT')).status,404);
  assert.equal((await f.call('school',path,{...complete,completed:false,version:1},'PUT')).status,200);
  detail=await (await f.call('teacher',`/api/tasks/${task.id}?year=${YEAR}`)).json();assert.equal(detail.task.counts.completed,0);
  for(const assignee of ['school','teacher2','other']) assert.equal((await f.call('school','/api/tasks',{...baseTask(),kind:'educator',assignee})).status,403);
  const admin=await f.create('district',{...baseTask(),kind:'educator',assignee:'school'});
  assert.equal((await f.call('school',`/api/tasks/${admin.id}/completion`,{...complete,membershipId:'school'},'PUT')).status,200);
  assert.equal((await f.call('support','/api/tasks',{...baseTask(),kind:'educator',assignee:'all'})).status,403);
});

test('scheduled and archived work cannot be completed and retrieval mode stops all task processing',async t=>{
  const f=await taskFixture(t);f.insert('a','a1','first');
  const tomorrow=new Date(taskToday()+'T12:00:00Z');tomorrow.setUTCDate(tomorrow.getUTCDate()+1);
  const task=await f.create('school',{...baseTask(),kind:'educator',assignee:'all',available:tomorrow.toISOString().slice(0,10)});
  assert.equal((await f.call('teacher',`/api/tasks/${task.id}/completion`,{year:YEAR,membershipId:'teacher',completed:true,version:0},'PUT')).status,400);
  const archived=(await (await f.call('school',`/api/tasks/${task.id}`,{...task,state:'archived'},'PUT')).json()).task;
  assert.equal((await f.call('teacher',`/api/tasks/${archived.id}?year=${YEAR}`)).status,404);
  f.sql.exec("INSERT INTO service_lifecycle(tenant_id,state,authority_reference,updated_by) VALUES('a','retrieval','Fictional test','district')");
  assert.equal((await f.call('school')).status,403);
  assert.equal((await f.call('school','/api/tasks',baseTask())).status,403);
});

test('annual occurrences isolate portfolio years, preserve worksheet versions and handle leap days and late entry',()=>{
  const task={...validateTask({...baseTask(),year:'2027–28',available:'2027-09-01',due:'2028-02-29',repeat:true}),createdAt:'2027-08-01 12:00:00'};
  assert.deepEqual(taskOccurrence(task,'2028-29'),{year:'2028–29',available:'2028-09-01',due:'2029-02-28'});
  assert.equal(taskOccurrence(task,'2026–27'),null);
  assert.equal(taskOccurrence({...task,repeat:false},'2028–29'),null);
  const occurrence=taskOccurrence(task,'2027–28');
  assert.equal(taskStudentDue(task,occurrence,'2027-07-01 12:00:00'),'2028-02-29');
  assert.equal(taskStudentDue(task,occurrence,'2028-03-04 12:00:00'),'2028-03-18');
  assert.equal(taskStudentDue(task,occurrence,'2027-08-10 12:00:00'),'2028-02-29');
  assert.throws(()=>validateTask({...baseTask(),grade:''}));
  assert.throws(()=>validateTask({...baseTask(),year:'2026–29'}));
  assert.throws(()=>validateTask({...baseTask(),available:'2026-02-30'}));
  const student={...fixtures()[0],learningActivities:[]},resource=findResource('career-conversation');
  const activity=newLearningActivity(resource,{id:'one',date:'2026-11-30',owner:'Fictional'});activity.status='Recorded';activity.responses[resource.questions[0].id]='Recorded work';
  student.learningActivities=[activity,{...activity,id:'draft',status:'Planned',responses:{}}];assert.equal(taskStudentProgress(task,student),'completed');
});

test('task pages paginate full authorized counts and mask task titles, names, staff and narratives',async t=>{
  const f=await taskFixture(t);for(let i=0;i<61;i++) f.insert('a','a1','student-'+String(i).padStart(3,'0'));
  const task=await f.create('school',{...baseTask(),title:'Private title <script>bad()</script>'});
  const detail=await (await f.call('school',`/api/tasks/${task.id}?year=${YEAR}&page=1`)).json();assert.equal(detail.targets.length,11);assert.equal(detail.task.counts.total,61);
  const data=await (await f.call('school')).json();const html=tasksMarkup(data,{year:YEAR,today:taskToday(),visible:false,detail});
  for(const secret of ['Private title','Teacher One',fixtures()[0].name,'<script>']) assert.ok(!html.includes(secret));
  assert.match(html,/Student 51/);
  assert.ok(tasksMarkup(data,{year:YEAR,today:taskToday(),visible:true}).includes('&lt;script&gt;'));
});

test('search drafts resolve conservative local dates and keep ambiguous schools, recipients and activities for review',()=>{
  const context={year:'2026–27',today:'2026-10-01',schools:[{id:'a1',name:'School One'},{id:'a2',name:'School Two'}],members:[]};
  const draft=taskDraftFromQuery('All 9th graders need to complete career exploration before December',context);
  assert.equal(draft.grade,9);assert.equal(draft.due,'2026-11-30');assert.equal(draft.resourceId,'career-conversation');assert.equal(draft.schoolId,'__choose__');assert.ok(draft.notes.includes('Confirm the school scope.'));
  const ambiguous=taskDraftFromQuery('Assign grade 9 and grade 10 a task by December in School One and School Two',context);assert.equal(ambiguous.grade,'');assert.equal(ambiguous.due,'');assert.equal(ambiguous.resourceId,'');assert.equal(ambiguous.schoolId,'__choose__');
  assert.equal(taskDraftFromQuery('Assign all educators a task due February 10 every school year',context).due,'2027-02-10');
  assert.equal(taskDraftFromQuery('Assign grade 9 career exploration due February 30',context).due,'');
  assert.equal(taskDraftFromQuery('Which annual reviews are missing?',context),null);
});

test('tracked schedules join assigned-work reminders without titles, student names or worksheet text',async t=>{
  const f=await taskFixture(t);f.insert('a','a1','first');f.insert('a','a2','second','Teacher Two');f.insert('b','b1','other');
  const task=await f.create('district',{...baseTask(),title:'Private task instructions',schoolId:'',year:'2026–27',available:'2026-09-01',due:'2026-11-24'});
  await f.create('school',{...baseTask(),kind:'educator',assignee:'all',year:'2026–27',available:'2026-09-01',due:'2026-11-24'});
  await f.create('school',{...baseTask(),track:false,year:'2026–27',available:'2026-09-01',due:'2026-11-24'});
  await f.create('school',{...baseTask(),available:'2026-12-01',year:'2026–27',due:'2026-12-10'});
  const date=new Date('2026-11-23T16:00:00Z'),items=await taskReminderItems(f.db,'a',date);
  assert.equal(items.length,4);assert.ok(!JSON.stringify(items).includes('Private task'));assert.ok(!JSON.stringify(items).includes(fixtures()[0].name));
  const policy={...defaultReminders(),everyWeeks:1,criticalDays:[1],recipients:[{schoolId:'a1',name:'Teacher One',email:'teacher@example.test'}]};
  const jobs=buildReminderJobs(policy,[],date,items);assert.equal(jobs.length,2);assert.equal(jobs[0].items,2);assert.equal(jobs[0].students,1);
  const resource=findResource('career-conversation'),student=JSON.parse(f.sql.prepare("SELECT payload FROM students WHERE tenant_id='a' AND id='first'").get().payload);
  student.learningActivities=[{...newLearningActivity(resource,{id:'done',date:'2026-11-23',owner:student.owner}),status:'Recorded',responses:{[resource.questions[0].id]:'Completed'}}];
  f.sql.prepare("UPDATE students SET payload=? WHERE tenant_id='a' AND id='first'").run(JSON.stringify(student));
  const after=await taskReminderItems(f.db,'a',date);assert.ok(!after.some(item=>item.item.includes(task.id) && item.studentId==='first'));
});

test('search scheduling opens a review draft in every AI mode and never calls inference or writes records',async()=>{
  class Element {
    constructor(){this.listeners={};this.value='';this.innerHTML='';this.hidden=true;}
    addEventListener(name,handler){this.listeners[name]=handler;}
    setAttribute(){}
    focus(){}
  }
  for(const mode of ['none','safe','full']) {
    const input=new Element(),form=new Element(),panel=new Element(),container=new Element(),document=new Element();
    container.ownerDocument=document;container.contains=()=>true;
    container.querySelector=selector=>({'#workspace-query':input,form,'#workspace-search-results':panel}[selector]);
    const policy={mode,version:1,available:{none:true,safe:true,full:true}},drafts=[];let inference=0;
    const dispose=mountAISearch(container,{policy,getPolicy:()=>policy,students:()=>[],onQuery(){},request:async()=>{inference++;},isTaskCommand:()=>true,onTaskDraft:async query=>{drafts.push(taskDraftFromQuery(query,{year:'2026–27',today:'2026-10-01'}));return true;}});
    input.value='All 9th graders need to complete career exploration before December';
    await form.listeners.submit({preventDefault(){}});
    assert.equal(inference,0);assert.equal(drafts.length,1);assert.equal(drafts[0].due,'2026-11-30');assert.equal(panel.hidden,true);dispose();
  }
});
