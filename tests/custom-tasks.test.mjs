import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { D1Adapter } from './d1-adapter.mjs';
import { validateTask, taskStudentProgress } from '../public/task-policy.mjs';
import { taskFormMarkup } from '../public/task-ui.mjs';
import { writeSchoolWorksheet } from '../src/school-worksheets.mjs';
import { saveTask, taskDetail, canStartScheduledWorksheet, taskReminderItems } from '../src/tasks.mjs';

const admin = { id:'admin', tenant_id:'one', school_id:'a', role:'school_admin', name:'Admin' };
const sibling = { ...admin, id:'sibling', school_id:'b' };
const district = { ...admin, id:'district', role:'district_admin', school_id:null };
const foreign = { ...district, id:'foreign', tenant_id:'two' };
const staff = { ...admin, id:'staff', role:'staff', name:'Teacher', owner_name:'Teacher', can_edit:1 };
const worksheet = { action:'save', schoolId:'a', scope:'school', title:'Worksheet title', questions:[{ q:'Private prompt?' }] };
const schedule = ({ id, version }, schoolId='a') => ({
  title:'Schedule title', kind:'student', grade:9, year:'2024–25', schoolId, available:'2024-09-01', due:'2024-11-30',
  repeat:true, track:true, state:'active', resourceId:'custom-'+id, resourceVersion:String(version),
});

function setup(t) {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  sql.exec('PRAGMA foreign_keys=ON');
  const migrations = new URL('../drizzle/',import.meta.url);
  for (const file of readdirSync(migrations).filter(name => name.endsWith('.sql')).sort()) {
    sql.exec(readFileSync(new URL(file,migrations),'utf8'));
  }
  sql.exec(`INSERT INTO tenants(id,name) VALUES('one','One'),('two','Two');
    INSERT INTO schools(tenant_id,id,name) VALUES('one','a','First'),('one','b','Second'),('two','a','Third');
    INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES
    ('admin','one','a','Admin','school_admin','a'),('sibling','one','b','Sibling','school_admin','b'),
    ('district','one','d','District','district_admin',NULL),('foreign','two','f','Foreign','district_admin',NULL),
    ('staff','one','t','Teacher','school_admin','a');
    INSERT INTO staff_access(membership_id,tenant_id,school_id,owner_name,email,can_edit,can_reassign,role)
      VALUES('staff','one','a','Teacher','teacher@example.test',1,0,'staff');`);
  const portfolio = (id, values={}, school='a', tenant='one') => {
    const payload = JSON.stringify({ id, year:'2025–26', grade:9, owner:'Teacher', ...values });
    sql.prepare('INSERT INTO students(tenant_id,id,school_id,payload,mutation_id) VALUES(?,?,?,?,?)').run(tenant,id,school,payload,'seed');
    return sql.prepare('SELECT * FROM students WHERE tenant_id=? AND id=?').get(tenant,id);
  };
  return { sql, db:new D1Adapter(sql), portfolio };
}

test('custom task references require a UUID and an exact revision and never embed the template', () => {
  const raw = schedule({ id:crypto.randomUUID(), version:2 });
  const task = validateTask({ ...raw, template:worksheet, questions:worksheet.questions });
  assert.equal(task.resourceVersion,'2');
  assert.equal(task.resourceId,raw.resourceId);
  assert.doesNotMatch(JSON.stringify(task),/Worksheet title|Private prompt|template|questions/);
  for (const resourceVersion of [undefined,0,1,'','0','01','2.5','-1','latest',{},['2']]) {
    assert.throws(() => validateTask({ ...raw, resourceVersion }));
  }
  for (const resourceId of ['custom-a', raw.resourceId+'-school', 'custom-../district']) {
    assert.throws(() => validateTask({ ...raw, resourceId }));
  }
  const recorded = { resourceId:raw.resourceId, resourceVersion:'1', status:'Recorded', responses:{ answer:'Example' } };
  assert.equal(taskStudentProgress(task,{ learningActivities:[recorded] }),'not_started');
  assert.equal(taskStudentProgress(task,{ learningActivities:[{ ...recorded, resourceVersion:'2' }] }),'completed');
});

test('custom schedule form fixes the version, and only district admins using district templates choose schools', () => {
  const data = { district:true, schools:[{ id:'a', name:'First' },{ id:'b', name:'Second' }], members:[] };
  const draft = schedule({ id:crypto.randomUUID(), version:3 });
  const template = { ...worksheet, title:'<Planning>' };
  const options = { today:'2024-09-01' };
  const local = taskFormMarkup(data,{ ...draft, template },options);
  assert.ok(local.includes('value="worksheet:'+draft.resourceId+':3" selected'));
  assert.match(local,/&lt;Planning&gt; · version 3/);
  assert.match(local,/name="kind" disabled/);
  assert.match(local,/name="schoolId" disabled/);
  assert.doesNotMatch(local,/Private prompt|All schools|Second|documentation review|<Planning>/);
  const wide = { ...draft, template:{ ...template, scope:'district' } };
  const html = taskFormMarkup(data,wide,options);
  assert.match(html,/All schools in the district/);
  assert.match(html,/Second/);
  assert.doesNotMatch(html,/name="schoolId" disabled/);
  assert.doesNotMatch(taskFormMarkup({ ...data, district:false },wide,options),/All schools|Second/);
  const edit = taskFormMarkup(data,{ ...draft, schoolId:'' },{ ...options, editing:true });
  assert.match(edit,/name="activity" disabled/);
  assert.match(edit,/Custom worksheet · version 3/);
  assert.match(edit,/value="" selected>All schools in the district/);
});

test('scheduling resolves the shared library in the authenticated scope and rejects personal copies', async t => {
  const { db, sql, portfolio } = setup(t);
  const page = await writeSchoolWorksheet(db,admin,worksheet);
  const local = schedule(page);
  const spoof = { ...local, template:{ ...worksheet, scope:'district' }, role:'district_admin' };
  const denied = error => [400,403,404,409].includes(error.status);
  for (const [person, schoolId] of [[district,''],[district,'b'],[sibling,'b'],[foreign,'a'],[staff,'a']]) {
    await assert.rejects(saveTask(db,person,{ ...spoof, schoolId }),denied);
  }
  await writeSchoolWorksheet(db,admin,{ action:'permissions', schoolId:'a', version:0, settings:{ educatorsCanCustomize:true } });
  const privatePage = await writeSchoolWorksheet(db,staff,{ ...worksheet, scope:'personal' });
  for (const person of [admin,district]) await assert.rejects(saveTask(db,person,schedule(privatePage)),denied);
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM scheduled_tasks').get().n,0);
  const { task } = await saveTask(db,admin,spoof);
  assert.doesNotMatch(JSON.stringify(task),/Worksheet title|Private prompt|template/);
  assert.doesNotMatch(sql.prepare('SELECT payload FROM scheduled_tasks').get().payload,/Worksheet title|Private prompt|template/);
  const shared = await writeSchoolWorksheet(db,district,{ ...worksheet, scope:'district' });
  const { task:wide } = await saveTask(db,district,schedule(shared,''));
  const atSecond = portfolio('second',{},'b');
  assert.equal(await canStartScheduledWorksheet(db,sibling,atSecond,wide.resourceId,wide.resourceVersion),true);
  assert.equal(await canStartScheduledWorksheet(db,admin,atSecond,wide.resourceId,wide.resourceVersion),false);
  await assert.rejects(saveTask(db,sibling,{ ...wide, state:'archived' },wide.id),{ status:403 });
  await saveTask(db,district,schedule(shared,'b'));
  await saveTask(db,sibling,schedule(shared,'b'));
  await assert.rejects(saveTask(db,sibling,schedule(shared,'')),{ status:403 });
  await assert.rejects(saveTask(db,foreign,schedule(shared,'')),denied);
});

test('annual scheduling preserves a retired version only for its released group and editable owners', async t => {
  const { db, portfolio } = setup(t);
  const page = await writeSchoolWorksheet(db,admin,worksheet);
  const raw = schedule(page);
  const { task } = await saveTask(db,admin,raw);
  const next = await writeSchoolWorksheet(db,admin,{ ...worksheet, id:page.id, version:page.version, title:'Updated' });
  const hidden = await writeSchoolWorksheet(db,admin,{ ...worksheet, action:'hide', id:page.id, version:next.version });
  await assert.rejects(saveTask(db,admin,raw),{ status:409 });
  await assert.rejects(saveTask(db,admin,schedule(hidden)),{ status:409 });
  await assert.rejects(saveTask(db,admin,{ ...task, resourceVersion:String(next.version) },task.id),{ status:400 });
  const { task:edited } = await saveTask(db,admin,{ ...task, title:'New deadline', due:'2024-12-01' },task.id);
  const owned = portfolio('mine');
  const other = portfolio('support',{ owner:'Other', supports:[{ owner:'Teacher' }] });
  const start = (person,row,version='1') => canStartScheduledWorksheet(db,person,row,raw.resourceId,version);
  assert.equal(await start(staff,owned),true);
  assert.equal(await start(staff,owned,'2'),false);
  assert.equal(await start({ ...staff, can_edit:0 },owned),false);
  assert.equal(await start(staff,other),false);
  assert.equal(await start(admin,other),true);
  assert.equal(await start(sibling,owned),false);
  assert.equal(await start(foreign,owned),false);
  assert.equal(await start(district,portfolio('wrongSchool',{},'b')),false);
  assert.equal(await start(admin,portfolio('wrongGrade',{ grade:10 })),false);
  assert.equal(await start(staff,portfolio('prior',{ year:'2023–24' })),false);
  assert.equal(await start(admin,portfolio('future',{ year:'2098–99' })),false);
  const detail = await taskDetail(db,staff,task.id,'2025–26','2025-10-01');
  assert.deepEqual(detail.targets.map(t => t.id),['mine']);
  assert.equal(detail.task.resourceVersion,'1');
  assert.equal(detail.task.occurrence.due,'2025-12-01');
  const items = await taskReminderItems(db,'one',new Date('2025-11-28T12:00:00Z'));
  assert.equal(items.length,2);
  assert.doesNotMatch(JSON.stringify(items),/New deadline|Worksheet title|Private prompt|custom-/);
  await saveTask(db,admin,{ ...edited, state:'archived' },task.id);
  assert.equal(await start(staff,owned),false);
});

test('a pending school selection cannot create an empty schedule', () => {
  const template = { id:crypto.randomUUID(),version:1 };
  assert.throws(() => validateTask(schedule(template, '__choose__')), /Choose a school/);
  assert.equal(validateTask(schedule(template, '')).schoolId, '');
});
