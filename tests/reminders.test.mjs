import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { defaultReminders } from "../public/reminder-policy.mjs";
import { emptyStudent } from "../public/model.mjs";
import { accountPanel } from "../public/account.mjs";
import { buildReminderJobs, reminderDeliveryConfigured, reminderLocalTime, sendScheduledReminders } from "../src/reminders.mjs";
import { D1Adapter } from "./d1-adapter.mjs";
import worker from "../src/worker.mjs";

const date = new Date("2026-11-23T16:00:00Z"); // Monday, 09:00 Denver.
const contact = { name: "Assigned counselor", email: "staff@school.example", schoolId: "a1" };
const policy = (extra = {}) => ({ ...defaultReminders(), everyWeeks: 1, criticalDays: [7, 1], recipients: [contact], ...extra });
test('scheduled reminders stop for canceled hosted billing and explicit retrieval mode', async () => {
  const { save, insert, env, sql } = setup(); save(policy()); insert(student());
  let calls = 0; const fetcher = async () => { calls++; return Response.json({ id: 'simulated' }); };
  sql.exec("UPDATE tenants SET edition='hosted',billing_status='canceled',licensed_students=100,paid_until=4102444800 WHERE id='a'");
  assert.equal((await sendScheduledReminders(env,date,fetcher)).sent,0); assert.equal(calls,0);
  sql.exec("UPDATE tenants SET billing_status='active' WHERE id='a'; INSERT INTO service_lifecycle(tenant_id,state,authority_reference,updated_by) VALUES('a','retrieval','Signed end instruction','admin')");
  assert.equal((await sendScheduledReminders(env,date,fetcher)).sent,0); assert.equal(calls,0);
});
function student(id = "s1", school = "a1", owner = contact.name) {
  const payload = emptyStudent({ id, name: "Confidential Student " + id, school: "Private school", grade: 11, owner });
  payload.supports = [{ id: "task1", title: "Private assignment text", due: "2026-11-24", owner, status: "Active" }];
  return { school_id: school, payload };
}
function setup(extra = {}) {
  const sql = new DatabaseSync(":memory:");
  sql.exec("PRAGMA foreign_keys=ON");
  for (const migration of ["0000_initial", "0001_account_settings", "0002_reminders", "0005_staff_access", "0007_school_admin_roles", "0008_privacy_operations", "0010_scheduled_tasks"])
    sql.exec(readFileSync(new URL(`../drizzle/${migration}.sql`, import.meta.url), "utf8"));
  sql.exec("INSERT INTO tenants(id,name,edition) VALUES('a','District A','self_hosted'),('b','District B','self_hosted'); INSERT INTO schools(id,tenant_id,name) VALUES('a1','a','School A'),('a2','a','School A2'),('b1','b','School B'); INSERT INTO memberships(id,tenant_id,subject,name,role) VALUES('admin','a','issuer|admin','Admin','district_admin'),('other','b','issuer|other','Other','district_admin');");
  const save = (value, tenant = "a") => sql.prepare("INSERT INTO reminder_settings(tenant_id,payload,version,mutation_id,updated_by) VALUES(?,?,1,'seed',?) ON CONFLICT(tenant_id) DO UPDATE SET payload=excluded.payload").run(tenant, JSON.stringify(value), tenant === "a" ? "admin" : "other");
  const insert = (row, tenant = "a") => sql.prepare("INSERT INTO students(id,tenant_id,school_id,payload,mutation_id) VALUES(?,?,?,?,'seed')").run(row.payload.id, tenant, row.school_id, JSON.stringify(row.payload));
  const env = { DB: new D1Adapter(sql), RESEND_API_KEY: "test-key", REMINDER_FROM: "reminders@icap.example", APP_ORIGIN: "https://icap.example", ...extra };
  return { sql, save, insert, env };
}

test("routine and critical jobs aggregate all assigned students by email, within explicit school mappings", () => {
  const p = policy({ recipients: [contact, { ...contact, schoolId: "a2" }, { name: "Task owner", email: "task@school.example", schoolId: "a1" }] });
  const first = student();
  first.payload.supports.push({ ...first.payload.supports[0], id: "task2", owner: "Task owner" });
  const jobs = buildReminderJobs(p, [first, student("s2", "a2"), student("s3", "unmapped-school"), student("s4", "a1", "Other counselor")], date);
  const digest = jobs.find((j) => j.email === contact.email && j.kind === "digest");
  const critical = jobs.find((j) => j.email === contact.email && j.kind === "critical");
  assert.equal(digest.students, 2);
  assert.equal(critical.students, 2);
  assert.equal(critical.items, 2);
  assert.deepEqual(critical.dates, [["1 day before 2026-11-24", 2]]);
  assert.equal(jobs.filter((j) => j.email === contact.email).length, 2);
  assert.equal(jobs.find((j) => j.email === "task@school.example" && j.kind === "digest").items, 1);
});

test("critical alerts work with routine reminders off, honor 7/1 day offsets, and exclude completed or paused work", () => {
  const row = student();
  row.payload.tierReview = "2026-11-30";
  row.payload.supports.push(...["Completed", "Paused"].map((status) => ({ ...row.payload.supports[0], id: status, status })));
  const [critical] = buildReminderJobs(policy({ everyWeeks: 0 }), [row], date);
  assert.equal(critical.kind, "critical");
  assert.equal(critical.items, 2);
  assert.deepEqual(critical.dates, [["1 day before 2026-11-24", 1], ["1 week before 2026-11-30", 1]]);
  assert.deepEqual(buildReminderJobs(policy({ everyWeeks: 0, criticalDays: [] }), [row], date), []);
  assert.deepEqual(buildReminderJobs(policy({ everyWeeks: 0 }), [row], new Date("2026-11-24T16:00:00Z")), []);
  assert.deepEqual(buildReminderJobs(policy({ everyWeeks: 0 }), [row], new Date("2026-11-23T15:59:00Z")), []);
});

test("weekly cadence follows local calendar time including DST and skips unscheduled weeks", () => {
  assert.equal(reminderLocalTime(new Date("2026-03-09T15:00:00Z"), "America/Denver").hour, 9);
  assert.equal(reminderLocalTime(date, "America/Denver").hour, 9);
  assert.deepEqual(buildReminderJobs(policy({ criticalDays: [] }), [student()], new Date("2026-11-24T16:00:00Z")), []);
  for (const everyWeeks of [1, 2, 4]) {
    const digests = Array.from({ length: 4 }, (_, i) => buildReminderJobs(policy({ everyWeeks, criticalDays: [] }), [student()], new Date(date.getTime() + i * 7 * 86400000)));
    assert.equal(digests.filter((jobs) => jobs.length).length, 4 / everyWeeks);
  }
});

test("scheduler sends separate digest/critical emails, deduplicates reruns and never puts student details in email", async () => {
  const { save, insert, env, sql } = setup();
  save(policy());
  insert(student()); insert(student("s2"));
  const messages = [];
  const fetcher = async (url, options) => {
    assert.equal(url, "https://api.resend.com/emails");
    messages.push(options);
    return Response.json({ id: "email-id" });
  };
  assert.deepEqual(await sendScheduledReminders(env, date, fetcher), { sent: 2, failed: 0 });
  assert.equal(messages.length, 2);
  for (const options of messages) {
    const message = JSON.parse(options.body);
    assert.deepEqual(message.to, [contact.email]);
    assert.match(message.text, /across 2 student/);
    assert.match(message.text, /https:\/\/icap.example\/app/);
    assert.doesNotMatch(options.body, /Confidential Student|Private school|Private assignment text|Assigned counselor/);
    assert.match(options.headers["Idempotency-Key"], /^icap-reminder\/[a-f0-9]{64}$/);
  }
  assert.deepEqual(await sendScheduledReminders(env, new Date(date.getTime() + 3600000), fetcher), { sent: 0, failed: 0 });
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM reminder_deliveries WHERE sent_at IS NOT NULL").get().n, 2);
  save(policy({ everyWeeks: 2 }));
  await sendScheduledReminders(env, date, fetcher);
  assert.equal(messages.length, 2, "changing cadence must not resend within the same week");
});

test("delivery retries reuse immutable content and idempotency keys, and disabling reminders stops retries", async () => {
  const { save, insert, env, sql } = setup();
  save(policy({ everyWeeks: 0 })); insert(student());
  const messages = [];
  const fetcher = async (_url, options) => { messages.push(options); return messages.length === 1 ? new Response("unavailable", { status: 503 }) : Response.json({ id: "success" }); };
  assert.deepEqual(await sendScheduledReminders(env, date, fetcher), { sent: 0, failed: 1 });
  insert(student("s2"));
  assert.deepEqual(await sendScheduledReminders(env, new Date(date.getTime() + 3600000), fetcher), { sent: 1, failed: 0 });
  assert.equal(messages[0].body, messages[1].body);
  assert.equal(messages[0].headers["Idempotency-Key"], messages[1].headers["Idempotency-Key"]);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM reminder_deliveries WHERE sent_at IS NOT NULL").get().n, 1);
  save(policy({ everyWeeks: 0, criticalDays: [] }));
  await sendScheduledReminders(env, new Date("2026-11-30T16:00:00Z"), fetcher);
  assert.equal(messages.length, 2);
});

test("concurrent cron executions claim delivery once and tenant recipients remain separate", async () => {
  const { save, insert, env } = setup();
  save(policy({ everyWeeks: 0 })); insert(student());
  save(policy({ everyWeeks: 0, recipients: [{ ...contact, schoolId: "b1", email: "other@school.example" }] }), "b");
  insert(student("s1", "b1"), "b");
  let release;
  const pending = new Promise((resolve) => { release = resolve; });
  const emails = [];
  const fetcher = async (_url, options) => { emails.push(JSON.parse(options.body).to[0]); await pending; return Response.json({ id: "sent" }); };
  const first = sendScheduledReminders(env, date, fetcher);
  while (!emails.length) await new Promise((resolve) => setImmediate(resolve));
  const second = sendScheduledReminders(env, date, fetcher);
  // The first recipient is leased by the first execution; the second execution
  // can independently claim the other tenant without duplicating either job.
  while (emails.length < 2) await new Promise((resolve) => setImmediate(resolve));
  release();
  const results = await Promise.all([first, second]);
  assert.equal(results.reduce((n, r) => n + r.sent, 0), 2);
  assert.deepEqual(emails.sort(), ["other@school.example", contact.email]);
});

test("missing configuration cannot send email and the Worker exposes the scheduled handler", async () => {
  const { env } = setup({ RESEND_API_KEY: "" });
  let calls = 0;
  assert.equal(reminderDeliveryConfigured(env), false);
  assert.equal(reminderDeliveryConfigured({ ...env, RESEND_API_KEY: "key", APP_ORIGIN: "http://icap.example" }), false);
  assert.equal((await sendScheduledReminders(env, date, () => { calls++; })).unconfigured, true);
  assert.equal(calls, 0);
  let scheduled;
  await worker.scheduled({ scheduledTime: date.getTime() }, env, { waitUntil: (promise) => { scheduled = promise; } });
  await scheduled;
});

test("reminder controls are disabled for school admins and the directory respects display masking", () => {
  const account = { canManage: true, ai: { mode: "none", available: {} }, reminders: { ...policy(), schools: [{ id: "a1", name: "School A" }] } };
  const session = { district: "District A", name: "Admin" };
  const admin = accountPanel(account, session, true);
  assert.match(admin, /Send assigned staff a reminder/);
  assert.match(admin, /Save reminder settings/);
  assert.match(admin, /staff@school.example/);
  const hidden = accountPanel(account, session, true, false);
  assert.doesNotMatch(hidden, /staff@school.example|Assigned counselor/);
  const view = accountPanel({ ...account, canManage: false }, session);
  assert.match(view, /class="reminder-controls" disabled/);
  assert.doesNotMatch(view, /Save reminder settings|staff@school.example|data-add-recipient/);
});
