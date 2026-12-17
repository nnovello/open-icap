import { fail, token, scopeFor } from './security.mjs';
import { resolveWorksheetRevision } from './school-worksheets.mjs';
import { isCustomWorksheetRef } from '../public/school-worksheet-policy.mjs';
import { validateTask, taskAcademicYear, taskOccurrence, taskStudentMatches, taskStudentProgress, taskStudentDue, taskDisplayStatus, taskLocalDay } from '../public/task-policy.mjs';

export const taskToday = () => new Intl.DateTimeFormat('en-CA',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const taskCurrentYear = () => { const today=taskToday(), year=Number(today.slice(0,4))-(Number(today.slice(5,7))<7?1:0); return `${year}–${String(year+1).slice(-2)}`; };

const taskQ = (db, sql, ...args) => db.prepare(sql).bind(...args);
const taskRows = async stmt => (await stmt.all()).results || [];
const taskAdmin = m => ['district_admin','school_admin'].includes(m.role);
const taskScope = (m, alias) => ({ sql:`${alias}.tenant_id=?${m.role === 'district_admin' ? '' : ` AND (${alias}.school_id IS NULL OR ${alias}.school_id=?)`}`, args:m.role === 'district_admin' ? [m.tenant_id] : [m.tenant_id,m.school_id] });
const taskRecord = row => ({ ...JSON.parse(row.payload), id:row.id, schoolId:row.school_id || '', authority:row.authority, version:row.version, createdAt:row.created_at });
const taskCanManage = (m, task) => m.role === 'district_admin' || (m.role === 'school_admin' && task.authority === 'school_admin' && task.schoolId === m.school_id);
const taskAudit = (db,m,task,action,mutation) => taskQ(db, 'INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM scheduled_tasks WHERE tenant_id=? AND id=? AND mutation_id=?)', token(),m.tenant_id,task.schoolId || null,m.id,m.name,action,m.tenant_id,task.id,mutation);
export async function taskDirectory(db, m) {
  const district = m.role === 'district_admin';
  const schools = await taskRows(taskQ(db, `SELECT id,name FROM schools WHERE tenant_id=?${district ? '' : ' AND id=?'} ORDER BY name`,m.tenant_id,...(district ? [] : [m.school_id])));
  const members = await taskRows(taskQ(db, `SELECT m.id,m.name,m.school_id AS schoolId,COALESCE(a.owner_name,m.name) AS ownerName,COALESCE(a.role,'school_admin') AS role FROM memberships m LEFT JOIN staff_access a ON a.membership_id=m.id AND a.tenant_id=m.tenant_id AND a.school_id=m.school_id WHERE m.tenant_id=? AND m.active=1 AND m.role='school_admin'${district ? '' : ' AND m.school_id=?'}${m.role === 'staff' ? ' AND m.id=?' : ''} ORDER BY m.name`,m.tenant_id,...(district ? [] : [m.school_id]),...(m.role === 'staff' ? [m.id] : [])));
  return { schools, members };
}
async function taskFind(db,m,id) {
  const scope = taskScope(m,'t');
  const row = await taskQ(db,`SELECT t.* FROM scheduled_tasks t WHERE t.id=? AND ${scope.sql}`,id,...scope.args).first();
  if (!row) fail(404,'Task not found in your authorized scope.');
  return taskRecord(row);
}
async function taskContext(db,m,year) {
  const scope = scopeFor(m,'s');
  const rows = await taskRows(taskQ(db,`SELECT s.id,s.school_id,s.payload,e.entered_at FROM students s LEFT JOIN student_schedule_entries e ON e.tenant_id=s.tenant_id AND e.student_id=s.id AND e.academic_year=? WHERE ${scope.sql} AND replace(json_extract(s.payload,'$.year'),'-','–')=? ORDER BY s.id LIMIT 10001`,year,...scope.args,year));
  if (rows.length > 10000) fail(413,'Task tracking exceeds 10,000 portfolios. Use a school-scoped account.');
  const directory = await taskDirectory(db,m);
  const completions = await taskRows(taskQ(db,`SELECT c.* FROM educator_task_completions c JOIN memberships m ON m.id=c.membership_id AND m.tenant_id=c.tenant_id WHERE c.tenant_id=? AND c.academic_year=?${m.role === 'district_admin' ? '' : ' AND m.school_id=?'}${m.role === 'staff' ? ' AND m.id=?' : ''}`,m.tenant_id,year,...(m.role === 'district_admin' ? [] : [m.school_id]),...(m.role === 'staff' ? [m.id] : [])));
  return { ...directory, students:rows.map(row => ({ ...row, student:JSON.parse(row.payload) })), completions };
}
function taskTargets(m,task,occurrence,context,today) {
  if (task.kind === 'student') return context.students.filter(row => (!task.schoolId || row.school_id === task.schoolId) && taskStudentMatches(task,row.student,occurrence.year) && (m.role !== 'staff' || row.student.owner === m.owner_name)).map(row => {
    const progress = taskStudentProgress(task,row.student), due = taskStudentDue(task,occurrence,row.entered_at);
    const activity = row.student.learningActivities?.find(activity => activity.resourceId === task.resourceId && activity.resourceVersion === task.resourceVersion && activity.status === 'Recorded' && (Object.values(activity.responses || {}).some(value => String(value).trim()) || activity.documentIds?.length)) || row.student.learningActivities?.find(activity => activity.resourceId === task.resourceId && activity.resourceVersion === task.resourceVersion);
    return { id:row.id,name:row.student.name,schoolId:row.school_id,school:row.student.school,grade:row.student.grade,owner:row.student.owner,due,progress,status:taskDisplayStatus(progress,occurrence,due,today,task.state === 'archived'),activityId:activity?.id || '',canAct:today >= occurrence.available && task.state !== 'archived' && (m.role !== 'staff' || Boolean(m.can_edit)) };
  });
  return context.members.filter(member => (!task.schoolId || member.schoolId === task.schoolId) && (task.assignee === 'all' ? member.role === 'staff' : member.id === task.assignee)).map(member => {
    const completion = context.completions.find(c => c.task_id === task.id && c.membership_id === member.id);
    const progress = completion?.completed ? 'completed' : 'not_started';
    return { id:member.id,name:member.ownerName,schoolId:member.schoolId,school:context.schools.find(school => school.id === member.schoolId)?.name || '',role:member.role,due:occurrence.due,progress,status:taskDisplayStatus(progress,occurrence,occurrence.due,today,task.state === 'archived'),version:completion?.version || 0,canAct:today >= occurrence.available && task.state !== 'archived' && (m.id === member.id || m.role === 'district_admin' || (m.role === 'school_admin' && member.role === 'staff' && member.schoolId === m.school_id)) };
  });
}
function taskSummary(m,task,occurrence,targets,today) {
  const applicable = targets.filter(target => target.progress !== 'not_applicable');
  return { ...task, occurrence, canManage:taskCanManage(m,task), counts:{ total:targets.length, applicable:applicable.length, completed:applicable.filter(target => target.progress === 'completed').length, excluded:targets.length-applicable.length, overdue:targets.filter(target => target.status === 'overdue').length, inProgress:targets.filter(target => target.progress === 'in_progress').length }, scheduled:today < occurrence.available };
}
export async function listTasks(db,m,year,today) {
  try { year = taskAcademicYear(year); } catch(error) { fail(400,error.message); }
  const scope = taskScope(m,'t');
  const rows = await taskRows(taskQ(db,`SELECT t.* FROM scheduled_tasks t WHERE ${scope.sql} ORDER BY t.created_at DESC,t.id LIMIT 501`,...scope.args));
  if (rows.length > 500) fail(413,'This workspace has more than 500 task schedules. Contact your district administrator.');
  const context = await taskContext(db,m,year), tasks = [];
  for (const row of rows) {
    const task = taskRecord(row), occurrence = taskOccurrence(task,year);
    if (!occurrence) continue;
    const targets = taskTargets(m,task,occurrence,context,today);
    if (m.role !== 'district_admin' && task.kind === 'educator' && task.assignee !== 'all' && !targets.length) continue;
    if (m.role === 'staff' && (!targets.length || task.state === 'archived')) continue;
    tasks.push(taskSummary(m,task,occurrence,targets,today));
  }
  // Educators receive only their own directory entry; administration never
  // relies on the browser's claimed school, role, count or assignee name.
  return { tasks, year, canCreate:taskAdmin(m), district:m.role === 'district_admin', ...contextDirectory(context) };
}
const contextDirectory = context => ({ schools:context.schools,members:context.members });
// Use only the authenticated portfolio row from scopedStudent. A support
// assignment alone never grants access to an owner's scheduled worksheet.
export async function canStartScheduledWorksheet(db,m,studentRow,resourceId,resourceVersion) {
  if (!isCustomWorksheetRef(resourceId,resourceVersion) || !m.tenant_id || studentRow.tenant_id !== m.tenant_id) return false;
  if (!taskAdmin(m) && m.role !== 'staff') return false;
  if (m.role !== 'district_admin' && m.school_id !== studentRow.school_id) return false;
  const student = JSON.parse(studentRow.payload);
  if (m.role === 'staff' && (!m.can_edit || !m.owner_name || student.owner !== m.owner_name)) return false;
  const rows = await taskRows(taskQ(db,`SELECT payload FROM scheduled_tasks
    WHERE tenant_id=? AND (school_id IS NULL OR school_id=?)
      AND json_extract(payload,'$.kind')='student' AND json_extract(payload,'$.state')='active'
      AND json_extract(payload,'$.resourceId')=? AND json_extract(payload,'$.resourceVersion')=?`,
    m.tenant_id,studentRow.school_id,resourceId,resourceVersion));
  const today = taskToday();
  return rows.some(row => {
    const task = JSON.parse(row.payload), occurrence = taskOccurrence(task,student.year);
    return occurrence && occurrence.available <= today && taskStudentMatches(task,student,occurrence.year);
  });
}
export async function taskDetail(db,m,id,year,today,page = 0) {
  try { year = taskAcademicYear(year); } catch(error) { fail(400,error.message); }
  if (!Number.isInteger(page) || page < 0) fail(400,'Choose a valid task page.');
  const task = await taskFind(db,m,id), occurrence = taskOccurrence(task,year);
  if (!occurrence) fail(404,'This task does not apply in the selected portfolio year.');
  const context = await taskContext(db,m,year), targets = taskTargets(m,task,occurrence,context,today);
  if (m.role !== 'district_admin' && task.kind === 'educator' && task.assignee !== 'all' && !targets.length) fail(404,'Task not found in your authorized scope.');
  if (m.role === 'staff' && (!targets.length || task.state === 'archived')) fail(404,'Task not found in your assigned workspace.');
  return { task:taskSummary(m,task,occurrence,targets,today), targets:targets.slice(page*50,(page+1)*50),page,pages:Math.max(1,Math.ceil(targets.length/50)) };
}
export async function saveTask(db,m,raw,id = null) {
  if (!taskAdmin(m)) fail(403,'School or district administrator access is required to schedule tasks.');
  const old = id ? await taskFind(db,m,id) : null;
  if (old && !taskCanManage(m,old)) fail(403,'District-created schedules are managed by district administrators.');
  let task;
  try { task = validateTask(raw); } catch(error) { fail(400,error.message); }
  if (m.role !== 'district_admin' && task.schoolId !== m.school_id) fail(403,'School administrators schedule tasks only within their own school.');
  if (task.schoolId && !await taskQ(db,'SELECT id FROM schools WHERE tenant_id=? AND id=?',m.tenant_id,task.schoolId).first()) fail(403,'Choose a school in your authorized district.');
  if (task.kind === 'educator' && task.assignee !== 'all') {
    const { members } = await taskDirectory(db,m);
    const member = members.find(member => member.id === task.assignee && (!task.schoolId || member.schoolId === task.schoolId));
    if (!member || (m.role !== 'district_admin' && member.role !== 'staff')) fail(403,'Choose an active educator in your school. Only district administrators assign school administrator work.');
  }
  if (old) {
    if (!Number.isInteger(raw.version) || raw.version !== old.version) fail(409,'The schedule changed. Refresh before saving.');
    for (const field of ['kind','schoolId','grade','year','resourceId','resourceVersion','requirementId','assignee']) if (old[field] !== task[field]) fail(400,'Keep the original group and completion rule. Create another task for a different group or activity.');
  } else if ((await taskQ(db,'SELECT COUNT(*) AS n FROM scheduled_tasks WHERE tenant_id=?',m.tenant_id).first()).n >= 500) fail(409,'The district has reached its 500-schedule limit.');
  // Only the original, immutable reference on an existing schedule can use
  // an older revision. Neither the client nor the task supplies its content.
  if (task.resourceId.startsWith('custom-')) {
    await resolveWorksheetRevision(db,m,task.schoolId,task.resourceId,task.resourceVersion,{scheduled:true,allowHistorical:Boolean(old)});
  }
  const mutation = token(), taskId = id || token();
  const write = old ? taskQ(db,'UPDATE scheduled_tasks SET payload=?,version=version+1,mutation_id=?,updated_at=CURRENT_TIMESTAMP WHERE tenant_id=? AND id=? AND version=?',JSON.stringify(task),mutation,m.tenant_id,taskId,old.version) : taskQ(db,'INSERT INTO scheduled_tasks(tenant_id,id,school_id,authority,payload,mutation_id) VALUES(?,?,?,?,?,?)',m.tenant_id,taskId,task.schoolId || null,m.role,JSON.stringify(task),mutation);
  const result = await db.batch([write,taskAudit(db,m,{ ...task,id:taskId },`Task schedule ${old ? task.state !== old.state ? task.state === 'archived' ? 'archived' : 'restored' : 'updated' : 'created'}: ${taskId}`,mutation)]);
  if (!result[0].meta.changes) fail(409,'The schedule changed. Refresh before saving.');
  return { task:await taskFind(db,m,taskId) };
}
export async function completeEducatorTask(db,m,id,data,today) {
  const detail = await taskDetail(db,m,id,data.year,today,0), task = detail.task;
  if (task.kind !== 'educator' || task.state !== 'active' || today < task.occurrence.available) fail(400,'Choose a released educator task.');
  // Find against the complete authorized directory, independently of pagination.
  const context = await taskContext(db,m,detail.task.occurrence.year);
  const target = taskTargets(m,task,task.occurrence,context,today).find(target => target.id === data.membershipId);
  if (!target || !target.canAct) fail(403,'You cannot update this educator’s task.');
  if (typeof data.completed !== 'boolean' || !Number.isInteger(data.version)) fail(400,'Choose a completion state and version.');
  if (target.version !== data.version) fail(409,'Completion changed. Refresh before saving.');
  const write = data.version === 0
    ? taskQ(db,'INSERT OR IGNORE INTO educator_task_completions(tenant_id,task_id,academic_year,membership_id,completed,actor_id) VALUES(?,?,?,?,?,?)',m.tenant_id,id,task.occurrence.year,target.id,Number(data.completed),m.id)
    : taskQ(db,'UPDATE educator_task_completions SET completed=?,actor_id=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE tenant_id=? AND task_id=? AND academic_year=? AND membership_id=? AND version=?',Number(data.completed),m.id,m.tenant_id,id,task.occurrence.year,target.id,data.version);
  const result = await db.batch([
    write,
    taskQ(db,'INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action) SELECT ?,?,?,?,?,? WHERE changes()=1',token(),m.tenant_id,target.schoolId,m.id,m.name,`Educator task ${data.completed ? 'completed' : 'reopened'}: ${id}`),
  ]);
  if (!result[0].meta.changes) fail(409,'Completion changed. Refresh before saving.');
  return { ok:true };
}

// The reminder service receives only owner mappings, internal item keys and
// dates. Never put titles, worksheet responses or student names in email.
export async function taskReminderItems(db,tenantId,date) {
  const today=taskLocalDay(date.toISOString()),start=Number(today.slice(0,4))-(Number(today.slice(5,7))<7?1:0),year=`${start}–${String(start+1).slice(-2)}`;
  const m={tenant_id:tenantId,role:'district_admin'};
  const rows=await taskRows(taskQ(db,"SELECT * FROM scheduled_tasks WHERE tenant_id=? AND json_extract(payload,'$.state')='active' AND json_extract(payload,'$.track')=1 LIMIT 501",tenantId));
  if (!rows.length) return [];
  if (rows.length>500) fail(413,'Task reminders exceed the schedule limit.');
  const context=await taskContext(db,m,year),items=[];
  for(const row of rows) {
    const task=taskRecord(row),occurrence=taskOccurrence(task,year);
    if(!occurrence || occurrence.available>today) continue;
    for(const target of taskTargets(m,task,occurrence,context,today)) {
      if(['completed','not_applicable'].includes(target.progress)) continue;
      items.push({schoolId:target.schoolId,owner:task.kind==='student' ? target.owner : target.name,studentId:task.kind==='student' ? target.id : null,item:`schedule:${task.id}:${year}:${target.id}`,due:target.due});
    }
  }
  return items;
}
