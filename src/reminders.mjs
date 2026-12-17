import { defaultReminders } from "../public/reminder-policy.mjs";
import { applicableRequirements, currentStatus } from "../public/model.mjs";
import { taskReminderItems } from "./tasks.mjs";
import { hash, token } from "./security.mjs";

const reminderQuery = (db, sql, ...args) => db.prepare(sql).bind(...args);
export function reminderDeliveryConfigured(env) {
  try {
    const origin = new URL(env.APP_ORIGIN);
    return Boolean(env.RESEND_API_KEY && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(env.REMINDER_FROM || "") &&
      origin.protocol === "https:" && origin.origin === env.APP_ORIGIN);
  } catch { return false; }
}
export async function reminderPolicy(db, tenantId) {
  const row = await reminderQuery(db, "SELECT payload,version,updated_at FROM reminder_settings WHERE tenant_id=?", tenantId).first();
  return row ? { ...JSON.parse(row.payload), version: row.version, updatedAt: row.updated_at } : defaultReminders();
}
export function reminderLocalTime(date, timeZone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
  }).formatToParts(date).map((p) => [p.type, p.value]));
  const day = `${parts.year}-${parts.month}-${parts.day}`;
  const epochDay = Math.floor(Date.parse(day + "T00:00:00Z") / 86400000);
  return { day, epochDay, weekday: new Date(epochDay * 86400000).getUTCDay(), hour: Number(parts.hour) };
}
// Each explicit school/owner mapping contributes only that owner's assigned work.
// Counts go in email; individual student records remain behind workspace sign-in.
export function buildReminderJobs(policy, rows, date, scheduledItems = []) {
  const local = reminderLocalTime(date, policy.timeZone);
  if (local.hour < policy.hour) return [];
  const week = Math.floor((local.epochDay - 4) / 7); // Monday, 1970-01-05.
  const digestDue = policy.everyWeeks > 0 && local.weekday === policy.weekday && week % policy.everyWeeks === 0;
  const directory = new Map(policy.recipients.map((r) => [JSON.stringify([r.schoolId, r.name]), r.email]));
  const groups = new Map();
  const add = (email, kind, studentId, item, due, offset) => {
    if (!email) return;
    const key = JSON.stringify([email, kind]);
    if (!groups.has(key)) groups.set(key, { email, kind, students: new Set(), items: new Set(), dates: new Map() });
    const group = groups.get(key);
    if (studentId) group.students.add(studentId);
    group.items.add(JSON.stringify([studentId, item]));
    if (kind === "critical") {
      const label = `${offset === 7 ? "1 week" : "1 day"} before ${due}`;
      group.dates.set(label, (group.dates.get(label) || 0) + 1);
    }
  };
  for (const row of rows) {
    const student = typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload;
    const recipient = (name) => directory.get(JSON.stringify([row.school_id, name]));
    if (digestDue) {
      for (const requirement of applicableRequirements(student)) {
        if (["missing", "pending"].includes(currentStatus(student.reviews[requirement.id])))
          add(recipient(student.owner), "digest", student.id, `evidence:${requirement.id}`);
      }
    }
    const dated = (owner, item, due) => {
      if (!due) return;
      if (digestDue) add(recipient(owner), "digest", student.id, item);
      const offset = Math.round((Date.parse(due + "T00:00:00Z") / 86400000) - local.epochDay);
      if (policy.criticalDays.includes(offset)) add(recipient(owner), "critical", student.id, item, due, offset);
    };
    for (const support of student.supports || []) {
      if (["Planned", "Active"].includes(support.status)) dated(support.owner, `support:${support.id}`, support.due);
    }
    dated(student.owner, "tier-review", student.tierReview);
  }
  for (const item of scheduledItems) {
    const email=directory.get(JSON.stringify([item.schoolId,item.owner]));
    if (digestDue) add(email,'digest',item.studentId,item.item);
    const offset=Math.round(Date.parse(item.due+'T00:00:00Z')/86400000-local.epochDay);
    if (policy.criticalDays.includes(offset)) add(email,'critical',item.studentId,item.item,item.due,offset);
  }
  return [...groups.values()].map((group) => ({
    email: group.email, kind: group.kind, period: group.kind === "digest" ? String(week) : local.day,
    students: group.students.size, items: group.items.size, dates: [...group.dates].sort(([a], [b]) => a.localeCompare(b)),
  }));
}
export function reminderMessage(job, env) {
  const text = ["Open ICAP assigned-work reminder", "",
    job.students ? `${job.items} outstanding item(s) across ${job.students} student(s) are assigned to you.` : `${job.items} educator task(s) are assigned to you.`,
    ...(job.kind === "critical" ? ["", "Upcoming due dates:", ...job.dates.map(([label, count]) => `${label}: ${count} item(s)`)] : []),
    "", "Sign in to review your assigned work:", env.APP_ORIGIN + "/app",
    "", "Your district administrator manages these reminders. Student details are available only in the authorized workspace.",
  ].join("\n");
  return { from: env.REMINDER_FROM, to: [job.email], subject: job.kind === "digest" ? "Open ICAP: your assigned work digest" : "Open ICAP: upcoming assignment deadlines", text };
}
export async function sendScheduledReminders(env, date = new Date(), fetcher = fetch) {
  const result = { sent: 0, failed: 0 };
  if (!env.DB || !reminderDeliveryConfigured(env)) return { ...result, unconfigured: true };
  const db = env.DB.withSession ? env.DB.withSession("first-primary") : env.DB;
  const policies = (await reminderQuery(db, "SELECT r.tenant_id,r.payload FROM reminder_settings r JOIN tenants t ON t.id=r.tenant_id LEFT JOIN service_lifecycle l ON l.tenant_id=r.tenant_id WHERE COALESCE(l.state,'active')='active' AND (t.edition='self_hosted' OR (t.billing_status IN ('active','trialing') AND t.paid_until>strftime('%s','now') AND t.licensed_students>0))").all()).results || [];
  const timestamp = Math.floor(date.getTime() / 1000);
  for (const row of policies) {
    const policy = JSON.parse(row.payload);
    if (!policy.everyWeeks && !policy.criticalDays.length) continue;
    if (reminderLocalTime(date, policy.timeZone).hour < policy.hour) continue;
    const students = (await reminderQuery(db, "SELECT school_id,payload FROM students WHERE tenant_id=?", row.tenant_id).all()).results || [];
    const scheduledItems=await taskReminderItems(db,row.tenant_id,date);
    for (const job of buildReminderJobs(policy, students, date,scheduledItems)) {
      const recipientHash = await hash(job.email);
      const key = [row.tenant_id, recipientHash, job.kind, job.period];
      // Freeze retry content so the provider's idempotency key always identifies
      // an identical request, even if students change while delivery is pending.
      await reminderQuery(db, "INSERT OR IGNORE INTO reminder_deliveries(tenant_id,recipient_hash,kind,period,message,created_at) VALUES(?,?,?,?,?,?)",
        ...key, JSON.stringify(reminderMessage(job, env)), timestamp).run();
      const lease = token();
      const claim = await reminderQuery(db, "UPDATE reminder_deliveries SET lease_until=?,lease_token=? WHERE tenant_id=? AND recipient_hash=? AND kind=? AND period=? AND sent_at IS NULL AND lease_until<=? AND created_at>?",
        timestamp + 120, lease, ...key, timestamp, timestamp - 23 * 3600).run();
      if (!claim.meta.changes) continue;
      try {
        const active = await reminderQuery(db, "SELECT t.id FROM tenants t LEFT JOIN service_lifecycle l ON l.tenant_id=t.id WHERE t.id=? AND COALESCE(l.state,'active')='active' AND (t.edition='self_hosted' OR (t.billing_status IN ('active','trialing') AND t.paid_until>strftime('%s','now') AND t.licensed_students>0))", row.tenant_id).first();
        if (!active) { await reminderQuery(db, 'UPDATE reminder_deliveries SET lease_until=0 WHERE tenant_id=? AND recipient_hash=? AND kind=? AND period=? AND lease_token=?', ...key, lease).run(); continue; }
        const delivery = await reminderQuery(db, "SELECT message FROM reminder_deliveries WHERE tenant_id=? AND recipient_hash=? AND kind=? AND period=?", ...key).first();
        const idempotencyKey = "icap-reminder/" + await hash(JSON.stringify(key));
        const sent = await fetcher("https://api.resend.com/emails", {
          method: "POST", headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
          body: delivery.message, signal: AbortSignal.timeout(10000),
        });
        if (!sent.ok || typeof (await sent.json()).id !== "string") throw Error("Email delivery failed.");
        await reminderQuery(db, "UPDATE reminder_deliveries SET sent_at=?,lease_until=0 WHERE tenant_id=? AND recipient_hash=? AND kind=? AND period=? AND lease_token=?",
          timestamp, ...key, lease).run();
        result.sent++;
      } catch {
        await reminderQuery(db, "UPDATE reminder_deliveries SET lease_until=0 WHERE tenant_id=? AND recipient_hash=? AND kind=? AND period=? AND lease_token=?", ...key, lease).run();
        result.failed++;
      }
    }
  }
  // Keep delivery metadata long enough to suppress duplicate weekly digests.
  await reminderQuery(db, "DELETE FROM reminder_deliveries WHERE created_at<?", timestamp - 90 * 86400).run();
  return result;
}
