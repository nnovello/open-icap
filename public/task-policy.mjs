import { requirements, currentStatus } from './model.mjs';
import { findResource, resourceCatalog } from './resource-catalog.mjs';
import { isCustomWorksheetRef } from './school-worksheet-policy.mjs';

export function taskAcademicYear(value) {
  if (typeof value !== 'string' || !/^20\d\d[–-]\d\d$/.test(value) || Number(value.slice(-2)) !== (Number(value.slice(0,4)) + 1) % 100) throw Error('Choose a valid portfolio year, such as 2026–27.');
  return value.replace('-', '–');
}
const taskDate = (value) => {
  if (typeof value !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(value) || !Number.isFinite(Date.parse(value + 'T12:00:00Z')) || new Date(value + 'T12:00:00Z').toISOString().slice(0,10) !== value) throw Error('Choose a valid date.');
  return value;
};
export function validateTask(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('Choose a task.');
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!title || title.length > 200 || /[\u0000-\u001f]/.test(title)) throw Error('Enter a task title of 200 characters or fewer.');
  if (!['student','educator'].includes(raw.kind)) throw Error('Choose Student activity or Educator task.');
  const grade = Number(raw.grade);
  if (raw.grade === '' || raw.grade == null || ![0,9,10,11,12].includes(grade)) throw Error('Choose a grade.');
  const year = taskAcademicYear(raw.year), available = taskDate(raw.available), due = taskDate(raw.due);
  const start = Number(year.slice(0,4));
  if (available > due || available < `${start}-07-01` || due > `${start+1}-06-30`) throw Error('Release and due dates must be in the portfolio year (July–June), with release on or before the deadline.');
  if (typeof raw.repeat !== 'boolean' || typeof raw.track !== 'boolean') throw Error('Choose tracking and annual repeat settings.');
  if (!['active','archived'].includes(raw.state)) throw Error('Choose an active or archived task.');
  const schoolId = raw.schoolId || '';
  if (typeof schoolId !== 'string' || schoolId === '__choose__' || schoolId.length > 80 || (schoolId && !/^[A-Za-z0-9_-]+$/.test(schoolId))) throw Error('Choose a school.');
  let resourceId = '', resourceVersion = '', requirementId = '', assignee = '';
  if (raw.kind === 'student') {
    if (typeof raw.resourceId === 'string' && raw.resourceId.startsWith('custom-')) {
      // Content and access are resolved from the authenticated library on save.
      if (!isCustomWorksheetRef(raw.resourceId,raw.resourceVersion)) throw Error('Choose a valid custom worksheet version.');
      resourceId = raw.resourceId; resourceVersion = raw.resourceVersion;
    } else if (raw.resourceId) {
      const resource = findResource(raw.resourceId, raw.resourceVersion);
      if (!resource || resource.audience === 'staff' || (grade ? !resource.grades.includes(grade) : ![9,10,11,12].every(g => resource.grades.includes(g)))) throw Error('Choose a student worksheet suitable for the selected grade.');
      resourceId = resource.id; resourceVersion = resource.version;
    } else {
      const requirement = requirements.find(item => item.id === raw.requirementId);
      if (!requirement || (requirement.grade && requirement.grade !== grade) || (requirement.starts && start < requirement.starts)) throw Error('Choose an applicable documentation component or student worksheet.');
      requirementId = requirement.id;
    }
  } else {
    assignee = raw.assignee;
    if (typeof assignee !== 'string' || !/^[A-Za-z0-9_-]{1,80}$/.test(assignee)) throw Error('Choose an educator or All educators.');
  }
  return { title, kind:raw.kind, grade, year, schoolId, available, due, repeat:raw.repeat, track:raw.track, state:raw.state, resourceId, resourceVersion, requirementId, assignee };
}
// Annual schedules retain the chosen worksheet version. February 29 becomes
// February 28 in a non-leap year; no JavaScript date rollover into March.
export function taskOccurrence(task, year) {
  year = taskAcademicYear(year);
  const delta = Number(year.slice(0,4)) - Number(task.year.slice(0,4));
  if (delta < 0 || (delta && !task.repeat)) return null;
  const shift = value => {
    const y = Number(value.slice(0,4)) + delta;
    const result = String(y) + value.slice(4);
    return result.endsWith('-02-29') && new Date(`${y}-03-01T12:00:00Z`).getUTCDate() === 1 && new Date(result + 'T12:00:00Z').getUTCMonth() !== 1 ? `${y}-02-28` : result;
  };
  return { year, available:shift(task.available), due:shift(task.due) };
}
export function taskStudentMatches(task, student, year) {
  return taskAcademicYear(student.year) === taskAcademicYear(year) && (!task.grade || Number(student.grade) === task.grade);
}
export function taskStudentProgress(task, student) {
  if (task.requirementId) {
    const status = currentStatus(student.reviews?.[task.requirementId]);
    return status === 'reviewed' ? 'completed' : status === 'not_applicable' ? 'not_applicable' : status === 'pending' ? 'in_progress' : 'not_started';
  }
  const copies = (student.learningActivities || []).filter(activity => activity.resourceId === task.resourceId && activity.resourceVersion === task.resourceVersion);
  // An existing completed copy satisfies the task; unrelated duplicate drafts
  // must not make a student repeat already recorded work.
  const hasContent = activity => Object.values(activity.responses || {}).some(value => String(value).trim()) || Boolean(activity.documentIds?.length);
  if (copies.some(activity => activity.status === 'Recorded' && hasContent(activity))) return 'completed';
  return copies.some(activity => activity.status !== 'Planned' || hasContent(activity)) ? 'in_progress' : 'not_started';
}
export function taskLocalDay(timestamp) {
  return new Intl.DateTimeFormat('en-CA', { timeZone:'America/Denver', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date(/Z$|[+]\d\d:\d\d$/.test(timestamp) ? timestamp : timestamp.replace(' ','T')+'Z'));
}
export function taskStudentDue(task, occurrence, enteredAt) {
  const instant = value => Date.parse(/Z$|[+]\d\d:\d\d$/.test(value) ? value : value.replace(' ','T')+'Z');
  if (!enteredAt || !task.createdAt || instant(enteredAt) <= instant(task.createdAt)) return occurrence.due;
  const entered = taskLocalDay(enteredAt);
  if (entered < occurrence.available) return occurrence.due;
  const grace = new Date(entered + 'T12:00:00Z'); grace.setUTCDate(grace.getUTCDate() + 14);
  return [occurrence.due,grace.toISOString().slice(0,10)].sort().at(-1);
}
export function taskDisplayStatus(progress, occurrence, due, today, archived = false) {
  if (archived) return 'archived';
  if (today < occurrence.available) return 'scheduled';
  if (['completed','not_applicable'].includes(progress)) return progress;
  return today > due ? 'overdue' : progress;
}

// Local command recognition deliberately does not send assignment instructions
// to either model. Unrecognized/ambiguous values stay blank for human review.
export function taskDraftFromQuery(query, { year, today, schools = [], members = [] }) {
  if (typeof query !== 'string' || query.length > 1000 || !/\b(assign|schedule|set(?: up)?|create|need(?:s)? to|should|must)\b/i.test(query) || !/\b(task|requirement|graders?|grade|educators?|advisors?|teachers?|counselors?|school admins?)\b/i.test(query)) return null;
  if (/^\s*(?:what|which|when|why|how)\b/i.test(query) && !/\b(?:assign|schedule|create|set up)\b/i.test(query)) return null;
  const lower = query.toLowerCase(), notes = [];
  const grades = [...lower.matchAll(/\b(?:grade\s*(9|10|11|12)|(9|10|11|12)(?:th)?\s*graders?)\b/g)].map(match => Number(match[1] || match[2]));
  const uniqueGrades = [...new Set(grades)];
  const grade = uniqueGrades.length === 1 ? uniqueGrades[0] : /all grades|all students/i.test(query) ? 0 : '';
  if (grade === '') notes.push('Choose the intended grade.');
  const kind = /\b(educators?|advisors?|teachers?|counselors?|school admins?)\b/.test(lower) ? 'educator' : 'student';
  const candidates = resourceCatalog.filter(resource => resource.audience !== 'staff' && (grade === '' || !grade || resource.grades.includes(grade)));
  const exact = candidates.filter(resource => lower.includes(resource.title.toLowerCase()) || lower.includes(resource.id));
  let resource = exact.length === 1 ? exact[0] : null;
  if (!exact.length && /career exploration|career goals|career interests/.test(lower)) resource = candidates.find(resource => resource.id === 'career-conversation');
  if (!exact.length && /annual (?:reflection|planning reflection)/.test(lower)) resource = candidates.find(resource => resource.id === 'annual-reflection');
  const dates = [...query.matchAll(/\b20\d\d-\d\d-\d\d\b/g)].map(match => match[0]);
  let due = dates.length === 1 ? dates[0] : '';
  let available = today;
  if (dates.length > 1) notes.push('Multiple dates found. Confirm the release date and deadline.');
  const monthNames = ['january','february','march','april','may','june','july','august','september','october','november','december'];
  const monthMatch = lower.match(/\b(before|by|due(?: on)?)\s+(january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+(\d{1,2})(?:st|nd|rd|th)?)?(?:,?\s+(20\d\d))?\b/);
  if (!due && monthMatch) {
    const month = monthNames.indexOf(monthMatch[2]) + 1;
    const y = Number(monthMatch[4] || Number(year.slice(0,4)) + (month < 7 ? 1 : 0));
    if (monthMatch[1] === 'before' || monthMatch[3]) {
      const day = Number(monthMatch[3] || 1), date = new Date(`${y}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}T12:00:00Z`);
      if (Number.isFinite(date.getTime()) && date.getUTCMonth() === month-1 && date.getUTCDate() === day) {
        if (monthMatch[1] === 'before') date.setUTCDate(date.getUTCDate()-1);
        due = date.toISOString().slice(0,10);
      }
    } else notes.push('Choose an exact deadline for “' + monthMatch[0] + '”.');
  }
  if (monthNames.filter(month => new RegExp('\\b'+month+'\\b','i').test(query)).length > 1 && !dates.length) { due=''; notes.push('Multiple months found. Confirm the exact deadline.'); }
  if (!due) notes.push('Choose an exact due date.');
  if (due && due < available) { available = `${year.slice(0,4)}-07-01`; notes.push('The deadline is in the past. Confirm the dates.'); }
  const matchedSchools = schools.filter(school => lower.includes(school.name.toLowerCase()));
  const schoolId = matchedSchools.length === 1 ? matchedSchools[0].id : /all schools|district.?wide|whole district|across (?:the )?district/.test(lower) ? '' : '__choose__';
  if (matchedSchools.length !== 1) notes.push('Confirm the school scope.');
  const matchedMembers = members.filter(member => lower.includes((member.ownerName || member.name).toLowerCase()));
  const assignee = matchedMembers.length === 1 ? matchedMembers[0].id : /all (educators|teachers|advisors|counselors)/.test(lower) ? 'all' : '';
  if (kind === 'student' && !resource) notes.push('Choose the activity or documentation component to track.');
  if (kind === 'educator' && !assignee) notes.push('Choose who should receive the task.');
  const educatorTitle = kind === 'educator' ? query.match(/\b(?:to|must|should)\s+(.+?)(?=\s+(?:before|by|due|every|each)\b|$)/i)?.[1]?.trim() || '' : '';
  if (kind === 'educator' && !educatorTitle) notes.push('Enter a short title for the educator task.');
  return { title:resource && kind === 'student' ? resource.title : educatorTitle.slice(0,200), kind, grade, year, schoolId, available, due, repeat:/every (?:school )?year|annually|each (?:school )?year/.test(lower), track:!/(?:do not|don't|without) track/.test(lower), state:'active', resourceId:kind === 'student' ? resource?.id || '' : '', resourceVersion:kind === 'student' ? resource?.version || '' : '', requirementId:'', assignee, notes };
}
