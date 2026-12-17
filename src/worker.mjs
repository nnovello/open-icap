import { customWorksheetResource } from "../public/school-worksheet-policy.mjs";
import { listSchoolWorksheets, writeSchoolWorksheet, resolveWorksheetRevision, worksheetPermissionsForSchool } from "./school-worksheets.mjs";
import { canStartScheduledWorksheet, listTasks, taskDetail, saveTask, completeEducatorTask, taskToday, taskCurrentYear } from './tasks.mjs';
import {
  HttpError,
  fail,
  now,
  hash,
  token,
  secureEqual,
  verifyAccessJWT,
  sameOrigin,
  bodyJson,
  limitedText,
  textField,
  validDate,
  scopeFor,
} from "./security.mjs";
import {
  requirements,
  coverage,
  currentStatus,
  exportStudent,
  validateDocumentOptions,
  documentAudiences,
  rollPortfolio,
} from "../public/model.mjs";

import { AI_MODES } from "../public/ai-policy.mjs";
import { tierReviewError, tierReviewChanged, tierReviewAction } from "../public/tier-policy.mjs";
import { validateLearningActivities, reconcileLearningActivities } from "../public/learning-policy.mjs";
import { evidenceDecisionError } from "../public/evidence-review-policy.mjs";
import { aiAvailability, validateAIRequest, generateAIQuestions, validateSearchRequest, generateSearchAnswer } from "./ai.mjs";
import { buildSearchContext } from "../public/search-context.mjs";
import { acceptDemoGroupInvitation } from "./demo-identity.mjs";
import { demoInvitationsConfigured, createDemoInvitation } from "./demo-invitations.mjs";
import { demoAIAvailability, demoAIQuota, runDemoAI, pruneDemoAIRateLimits } from "./demo-ai.mjs";
import { validateReminders } from "../public/reminder-policy.mjs";
import { reminderPolicy, reminderDeliveryConfigured, sendScheduledReminders } from "./reminders.mjs";

import { listEvidence, uploadEvidence, evidenceContent } from "./evidence.mjs";
import { correctRecord, deletionFingerprint, recordWasDeleted, minimizeLegacyDeletions, serviceLifecycle, saveServiceLifecycle, requireActiveService } from "./privacy-operations.mjs";
import { privacyRequestDetail, updatePrivacyRequest, createPrivacyRequest } from "./privacy-requests.mjs";
import { DISTRICT_LOGO_MAX_BYTES, checkDistrictLogo } from "../public/district-branding.mjs";

import { invitationRequestLimit, pruneInvitationRateLimits } from "./invitation-security.mjs";
import { staffSummary, inviteStaff, changeStaff, revokeStaffInvite, acceptStaffInvite, requirePortfolioEdit, checkStaffUpdate, ownershipChanges, isAdmin } from "./staff.mjs";

import { districtLicenseSummary, installDistrictLicense, requireDistrictLicense, districtLicensePermitted, licenseRegistrationURL } from "./license-installation.mjs";

// ASSETS is embedded by scripts/build.mjs. No runtime filesystem is used.
export const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Cache-Control": "private, no-store",
  "X-Frame-Options": "DENY",
};
const response = (value, status = 200, extra = {}) =>
  new Response(JSON.stringify(value), {
    status,
    headers: {
      ...SECURITY_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      ...extra,
    },
  });
const primary = (env) =>
  env.DB.withSession ? env.DB.withSession("first-primary") : env.DB;
const q = (db, sql, ...args) => db.prepare(sql).bind(...args);
const all = async (stmt) => (await stmt.all()).results || [];
const allowedStatuses = ["missing", "pending", "reviewed", "not_applicable"];
const actions = new Set([
  "Plan updated",
  "Annual review recorded",
  "Support tier reviewed",
  "Support added",
  "Support progress recorded",
  "WBL record updated",
  "Graduation demonstrations updated",
  "Learning activity saved",
  "Learning evidence reviewed",
  ...requirements.map((r) => "Evidence decision: " + r.id),
]);
const memberScope = (m, alias = "s") => scopeFor(m, alias);

export function validateStudent(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    fail(400, "Invalid student record.");
  const s = {};
  for (const [key, max, required] of [
    ["id", 80, true],
    ["name", 150, true],
    ["school", 150, true],
    ["owner", 150, true],
    ["year", 20, true],
    ["goal", 2000],
    ["benchmark", 2000],
    ["tierReason", 2000],
    ["tierReview", 20],
    ["tierStudentInput", 2000],
    ["tierReviewedAt", 40],
    ["tierReviewedBy", 150],
    ["annualDate", 20],
    ["annualChanges", 2000],
    ["studentVoice", 2000],
    ["nextStep", 2000],
  ])
    s[key] = textField(raw[key] ?? "", key, max, required);
  if (!/^[a-zA-Z0-9_-]+$/.test(s.id)) fail(400, "Invalid student identifier.");
  if (!/^20\d\d[–-]\d\d$/.test(s.year)) fail(400, "Invalid academic year.");
  s.grade = Number(raw.grade);
  s.tier = Number(raw.tier);
  if (![9, 10, 11, 12].includes(s.grade) || ![1, 2, 3].includes(s.tier))
    fail(400, "Invalid grade or support tier.");
  for (const key of ["tierReview", "annualDate"]) validDate(s[key]);
  s.readiness = {};
  for (const k of ["rwc", "math"]) {
    const v = raw.readiness?.[k] || {
      option: "",
      status: "Planned",
      date: "",
      reference: "",
    };
    if (!["Planned", "Verified by school"].includes(v.status))
      fail(400, "Invalid demonstration status.");
    const item = {
      option: textField(v.option || "", "demonstration option", 300),
      status: v.status,
      date: validDate(v.date || ""),
      reference: textField(v.reference || "", "demonstration reference", 300),
    };
    if (
      item.status === "Verified by school" &&
      (!item.option || !item.date || !item.reference)
    )
      fail(
        400,
        "Verified demonstrations require a local option, date and evidence reference.",
      );
    s.readiness[k] = item;
  }
  s.reviews = {};
  for (const r of requirements) {
    const v = raw.reviews?.[r.id];
    if (
      !v ||
      !allowedStatuses.includes(v.status) ||
      (!r.conditional && v.status === "not_applicable")
    )
      fail(400, "Invalid evidence applicability.");
    const a = { status: v.status };
    for (const [key, max] of [
      ["reference", 300],
      ["custodian", 150],
      ["date", 20],
      ["due", 20],
      ["reviewer", 150],
      ["reason", 2000],
    ])
      a[key] = textField(v[key] ?? "", key, max);
    validDate(a.date);
    validDate(a.due);
    a.revision = Number(v.revision);
    a.reviewedRevision = Number(v.reviewedRevision);
    if (
      !Number.isInteger(a.revision) ||
      a.revision < 1 ||
      !Number.isInteger(a.reviewedRevision) ||
      a.reviewedRevision < 0 ||
      a.reviewedRevision > a.revision
    )
      fail(400, "Invalid evidence revision.");
    if (a.status === "reviewed" && (!a.reference || !a.date || !a.custodian))
      fail(400, "Reviewed evidence needs a location, custodian and date.");
    if (a.status === "not_applicable" && a.reason.length < 10)
      fail(400, "An applicability decision requires a reason.");
    s.reviews[r.id] = a;
  }
  if (!Array.isArray(raw.supports) || raw.supports.length > 100)
    fail(400, "Invalid supports.");
  s.supports = raw.supports.map((p) => {
    if (
      !["I", "C", "A", "P"].includes(p.domain) ||
      ![1, 2, 3].includes(Number(p.tier)) ||
      !["Planned", "Active", "Completed", "Paused"].includes(p.status)
    )
      fail(400, "Invalid support.");
    return {
      id: textField(p.id, "support ID", 80, true),
      title: textField(p.title, "objective", 300, true),
      domain: p.domain,
      tier: Number(p.tier),
      owner: textField(p.owner, "owner", 150, true),
      due: validDate(p.due, true),
      progress: textField(p.progress || "", "progress", 2000),
      status: p.status,
    };
  });
  try { s.learningActivities = validateLearningActivities(raw.learningActivities); }
  catch (error) { fail(400, error.message); }
  s.wbl = raw.wbl
    ? {
        term: textField(raw.wbl.term, "term", 80, true),
        updated: validDate(raw.wbl.updated, true),
        opportunity: textField(raw.wbl.opportunity, "opportunity", 300, true),
        connection: textField(
          raw.wbl.connection || "",
          "goal connection",
          2000,
        ),
        funding: raw.wbl.funding === true,
      }
    : null;
  return s;
}

async function audit(db, m, action, studentId = null, schoolId = m.school_id) {
  await q(
    db,
    "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) VALUES(?,?,?,?,?,?,?)",
    token(),
    m.tenant_id,
    schoolId,
    m.id,
    m.name,
    action,
    studentId,
  ).run();
}
async function auditList(db, m) {
  if (m.role === "staff") return all(q(db, "SELECT created_at,action,actor,student_id FROM audit_events WHERE tenant_id=? AND actor_id=? ORDER BY created_at DESC,id DESC LIMIT 100", m.tenant_id, m.id));
  const scope = memberScope(m, "a");
  return all(
    q(
      db,
      `SELECT a.created_at,a.action,a.actor,a.student_id FROM audit_events a WHERE ${scope.sql} ORDER BY a.created_at DESC,a.id DESC LIMIT 100`,
      ...scope.args,
    ),
  );
}
async function requestList(db, m) {
  if (m.role === "staff") return [];
  const scope = memberScope(m);
  return all(
    q(
      db,
      `SELECT p.*,s.version AS record_version FROM privacy_requests p JOIN students s ON s.tenant_id=p.tenant_id AND s.id=p.student_id WHERE ${scope.sql} ORDER BY CASE WHEN p.status IN ('Identity review','Verified · in progress') THEN 0 ELSE 1 END,p.received DESC,p.id LIMIT 500`,
      ...scope.args,
    ),
  );
}
async function authenticate(req, env, db) {
  const jwt = req.headers.get("Cf-Access-Jwt-Assertion");
  let m;
  if (jwt) {
    const claims = await verifyAccessJWT(jwt, env);
    // Bind membership to verified issuer+subject, not a spoofable email header.
    m = await q(
      db,
      "SELECT * FROM memberships WHERE subject=? AND active=1",
      claims.iss + "|" + claims.sub,
    ).first();
  } else if (
    env.ENABLE_BOOTSTRAP === "true" &&
    env.BOOTSTRAP_TOKEN?.length >= 48
  ) {
    const cookie = req.headers
      .get("Cookie")
      ?.match(/(?:^|;\s*)__Host-icap=([a-f0-9]{64})(?:;|$)/)?.[1];
    if (cookie) {
      m = await q(
        db,
        "SELECT m.* FROM sessions se JOIN memberships m ON m.id=se.membership_id WHERE se.token_hash=? AND se.expires_at>? AND se.credential_hash=? AND m.active=1",
        await hash(cookie),
        now(),
        await hash(env.BOOTSTRAP_TOKEN),
      ).first();
    }
  }
  if (!m) fail(401, "School account sign-in is required.");
  const staffGrant = await q(db, "SELECT * FROM staff_access WHERE membership_id=?", m.id).first();
  if (staffGrant) {
    if (staffGrant.tenant_id !== m.tenant_id || staffGrant.school_id !== m.school_id || m.role !== "school_admin") fail(403, "Staff scope is unavailable.");
    if (!["staff", "school_admin"].includes(staffGrant.role)) fail(403, "Account role is unavailable.");
    m = { ...m, ...staffGrant, id: m.id, role: staffGrant.role };
  }
  const tenant = await q(
    db,
    "SELECT * FROM tenants WHERE id=?",
    m.tenant_id,
  ).first();
  if (!tenant) fail(403, "District membership is unavailable.");
  return { m, tenant };
}
async function accountPolicy(db, tenantId) {
  return await q(db, "SELECT ai_mode,external_consent,version,updated_at FROM account_settings WHERE tenant_id=?", tenantId).first()
    || { ai_mode: "none", external_consent: 0, version: 0, updated_at: null };
}
async function accountSummary(db, m, tenant, env) {
  const policy = await accountPolicy(db, tenant.id);
  const canManage = m.role === "district_admin";
  const reminders = await reminderPolicy(db, tenant.id);
  const { recipients, ...reminderView } = reminders;
  return {
    canManage,
    lifecycle: canManage ? await serviceLifecycle(db, tenant.id) : { state: (await serviceLifecycle(db, tenant.id)).state },
    districtLicense: await districtLicenseSummary(db, tenant, env),
    staff: await staffSummary(db, m, env),
    settingsAudit: isAdmin(m) ? await all(q(db, `SELECT a.created_at,a.action,a.actor FROM audit_events a WHERE ${m.role === "district_admin" ? "a.tenant_id=?" : "a.tenant_id=? AND a.school_id=?"} AND (a.action LIKE 'Staff %' OR a.action LIKE 'AI mode%' OR a.action LIKE 'Assigned staff reminder%' OR a.action LIKE 'District logo%' OR a.action LIKE 'School worksheet permissions%') ORDER BY a.created_at DESC,a.id DESC LIMIT 100`, ...(m.role === "district_admin" ? [m.tenant_id] : [m.tenant_id, m.school_id]))) : [],
    logo: await q(db, "SELECT version FROM district_branding WHERE tenant_id=?", m.tenant_id).first(),
    reminders: { ...reminderView, configured: reminderDeliveryConfigured(env),
      ...(canManage ? { recipients, schools: await all(q(db, "SELECT id,name FROM schools WHERE tenant_id=? ORDER BY name", tenant.id)) } : {}) },
    ai: { mode: policy.ai_mode, version: policy.version, updatedAt: policy.updated_at, available: aiAvailability(env) },
    billing: canManage ? (env.HOSTED_SERVICES?.summary ? await env.HOSTED_SERVICES.summary(db, tenant, env) : {
      edition: tenant.edition,
      status: tenant.edition === "self_hosted" ? "not_required" : tenant.billing_status,
      licensedStudents: tenant.licensed_students,
      rosterStudents: (await q(db, "SELECT COUNT(*) AS n FROM students WHERE tenant_id=?", tenant.id).first()).n,
      paidUntil: tenant.paid_until,
      monthlyUnitCents: 25,
      hasSubscription: false,
      hasCustomer: false,
      configured: false,
    }) : null,
  };
}
async function districtLogo(req, env, db, m, tenant) {
  if (req.method === "GET") {
    const logo = await q(db, "SELECT content_type,data FROM district_branding WHERE tenant_id=?", m.tenant_id).first();
    if (!logo) fail(404, "No district logo has been uploaded.");
    return new Response(new Uint8Array(logo.data), { headers: {
      ...SECURITY_HEADERS, "Content-Type": logo.content_type,
      "Content-Security-Policy": "default-src 'none'; sandbox; frame-ancestors 'none'",
    } });
  }
  if (m.role !== "district_admin") fail(403, "Only district administrators can change the district logo.");
  if (req.method === "DELETE") {
    await db.batch([
      q(db, "DELETE FROM district_branding WHERE tenant_id=?", m.tenant_id),
      q(db, "INSERT INTO audit_events(id,tenant_id,actor_id,actor,action) VALUES(?,?,?,?,?)", token(), m.tenant_id, m.id, m.name, "District logo removed"),
    ]);
    return response(await accountSummary(db, m, tenant, env));
  }
  if (req.method !== "PUT") fail(405, "Method not allowed.");
  const type = req.headers.get("Content-Type");
  if (!["image/png", "image/jpeg", "image/webp"].includes(type)) fail(400, "Choose a PNG, JPEG or WebP logo.");
  if (Number(req.headers.get("Content-Length")) > DISTRICT_LOGO_MAX_BYTES) fail(413, "Choose a logo up to 512 KB.");
  const chunks = [];
  let size = 0;
  if (req.body) {
    const reader = req.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > DISTRICT_LOGO_MAX_BYTES) { await reader.cancel(); fail(413, "Choose a logo up to 512 KB."); }
      chunks.push(value);
    }
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  try { checkDistrictLogo(bytes, type); } catch (error) { fail(400, error.message); }
  await db.batch([
    q(db, "INSERT INTO district_branding(tenant_id,content_type,data,version,updated_by) VALUES(?,?,?,?,?) ON CONFLICT(tenant_id) DO UPDATE SET content_type=excluded.content_type,data=excluded.data,version=excluded.version,updated_by=excluded.updated_by,updated_at=CURRENT_TIMESTAMP", m.tenant_id, type, bytes.buffer, token(), m.id),
    q(db, "INSERT INTO audit_events(id,tenant_id,actor_id,actor,action) VALUES(?,?,?,?,?)", token(), m.tenant_id, m.id, m.name, "District logo updated"),
  ]);
  return response(await accountSummary(db, m, tenant, env));
}
async function saveAccount(req, env, db, m, tenant) {
  if (m.role !== "district_admin") fail(403, "Only district administrators can change account settings.");
  const data = await bodyJson(req);
  if (Object.keys(data).some((key) => !["mode", "version", "externalConsent"].includes(key)) ||
      typeof data.mode !== "string" || !Object.hasOwn(AI_MODES, data.mode) || !Number.isSafeInteger(data.version) || data.version < 0)
    fail(400, "Choose a valid AI mode and account version.");
  if (data.mode === "full" && data.externalConsent !== true)
    fail(400, "Acknowledge external processing of feature metadata before enabling Full AI power.");
  const mutation = token();
  const result = await db.batch([
    q(db, "INSERT INTO account_settings(tenant_id,ai_mode,external_consent,version,mutation_id,updated_by) SELECT ?,?,?,1,?,? WHERE (?=0 OR EXISTS(SELECT 1 FROM account_settings WHERE tenant_id=?)) ON CONFLICT(tenant_id) DO UPDATE SET ai_mode=excluded.ai_mode,external_consent=excluded.external_consent,version=account_settings.version+1,mutation_id=excluded.mutation_id,updated_by=excluded.updated_by,updated_at=CURRENT_TIMESTAMP WHERE account_settings.version=?",
      tenant.id, data.mode, data.mode === "full" ? 1 : 0, mutation, m.id, data.version, tenant.id, data.version),
    q(db, "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM account_settings WHERE tenant_id=? AND mutation_id=?)",
      token(), tenant.id, null, m.id, m.name, "AI mode changed: " + AI_MODES[data.mode].label, tenant.id, mutation),
  ]);
  if (!result[0].meta.changes) fail(409, "Account settings changed. Refresh the account panel and try again.");
  return response(await accountSummary(db, m, tenant, env));
}
async function saveReminders(req, env, db, m, tenant) {
  if (m.role !== "district_admin") fail(403, "Only district administrators can change reminder settings.");
  let data;
  try { data = validateReminders(await bodyJson(req)); }
  catch (error) { fail(400, error.message); }
  const schools = new Set((await all(q(db, "SELECT id FROM schools WHERE tenant_id=?", tenant.id))).map((s) => s.id));
  if (data.recipients.some((r) => !schools.has(r.schoolId))) fail(400, "Choose schools in your district for reminder recipients.");
  const mutation = token();
  const { version, ...policy } = data;
  const result = await db.batch([
    q(db, "INSERT INTO reminder_settings(tenant_id,payload,version,mutation_id,updated_by) SELECT ?,?,1,?,? WHERE (?=0 OR EXISTS(SELECT 1 FROM reminder_settings WHERE tenant_id=?)) ON CONFLICT(tenant_id) DO UPDATE SET payload=excluded.payload,version=reminder_settings.version+1,mutation_id=excluded.mutation_id,updated_by=excluded.updated_by,updated_at=CURRENT_TIMESTAMP WHERE reminder_settings.version=?",
      tenant.id, JSON.stringify(policy), mutation, m.id, version, tenant.id, version),
    q(db, "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM reminder_settings WHERE tenant_id=? AND mutation_id=?)",
      token(), tenant.id, null, m.id, m.name, "Assigned staff reminder settings changed", tenant.id, mutation),
  ]);
  if (!result[0].meta.changes) fail(409, "Reminder settings changed. Refresh the account panel and try again.");
  return response(await accountSummary(db, m, tenant, env));
}
async function aiQuestions(req, env, db, m, tenant) {
  let policy = await accountPolicy(db, tenant.id);
  const data = validateAIRequest(await bodyJson(req));
  const check = (p) => {
    if (p.ai_mode === "none" || (p.ai_mode === "full" && !p.external_consent)) fail(403, "AI is turned off for this district.");
    if (p.version !== data.version) fail(409, "AI settings changed. Reopen this form to use the current mode.");
    if (!aiAvailability(env)[p.ai_mode]) fail(503, "This AI mode has not been configured. Manual entry and template helpers remain available.");
  };
  check(policy);
  const bucket = `ai:${tenant.id}:${m.id}:${Math.floor(now() / 60)}`;
  await q(db, "INSERT INTO rate_limits(key,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=attempts+1", bucket, now() + 120).run();
  if ((await q(db, "SELECT attempts FROM rate_limits WHERE key=?", bucket).first()).attempts > 10)
    fail(429, "Please wait a minute before requesting more AI questions.");
  await q(db, "DELETE FROM rate_limits WHERE expires_at<?", now()).run();
  policy = await accountPolicy(db, tenant.id);
  check(policy);
  const suggestion = await generateAIQuestions(env, policy.ai_mode, data.field);
  await requireActiveService(db, tenant.id);
  // A response produced under a revoked policy must not reach a stale tab.
  check(await accountPolicy(db, tenant.id));
  return response({ suggestion, mode: policy.ai_mode, version: policy.version });
}
export function entitled(tenant) {
  return (
    tenant.edition === "self_hosted" ||
    (["active", "trialing"].includes(tenant.billing_status) &&
      tenant.paid_until > now() &&
      tenant.licensed_students > 0)
  );
}
async function aiSearch(req, env, db, m, tenant) {
  const data = validateSearchRequest(await bodyJson(req));
  const check = (policy) => {
    if (policy.ai_mode === "none" || (policy.ai_mode === "full" && !policy.external_consent)) fail(403, "AI is turned off for this district.");
    if (policy.version !== data.version) fail(409, "AI settings changed. Search again using the current mode.");
    if (!aiAvailability(env)[policy.ai_mode]) fail(503, "This AI mode has not been configured. Local search remains available.");
  };
  let policy = await accountPolicy(db, tenant.id);
  check(policy);
  const bucket = `ai:${tenant.id}:${m.id}:${Math.floor(now() / 60)}`;
  await q(db, "INSERT INTO rate_limits(key,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=attempts+1", bucket, now() + 120).run();
  if ((await q(db, "SELECT attempts FROM rate_limits WHERE key=?", bucket).first()).attempts > 10)
    fail(429, "Please wait a minute before requesting more AI answers.");
  await q(db, "DELETE FROM rate_limits WHERE expires_at<?", now()).run();
  // Query only the authenticated district/school; ignore all client context.
  const scope = memberScope(m);
  const rows = await all(q(db, `SELECT s.payload FROM students s WHERE ${scope.sql} ORDER BY s.id LIMIT 10001`, ...scope.args));
  if (rows.length > 10000) fail(413, "Search exceeds the 10,000-record limit. Use a school-scoped account.");
  const context = buildSearchContext(data.query, rows.map((row) => JSON.parse(row.payload)));
  policy = await accountPolicy(db, tenant.id);
  check(policy);
  const answer = await generateSearchAnswer(env, policy.ai_mode, context);
  await requireActiveService(db, tenant.id);
  check(await accountPolicy(db, tenant.id));
  // Queries and answers are intentionally absent from persistent logs/audits.
  return response({ answer, aliases: context.aliases, facts: context.facts, individual: context.individual, matches: context.matches, sources: context.sources, page: context.page,
    mode: policy.ai_mode, version: policy.version });
}
// Existing portfolio snapshots are checked for immutability by reconciliation.
// New snapshots must match the library in the stored portfolio's school. A
// released task can still be completed after its published template changes.
async function authorizeWorksheetChanges(db, member, row, old, updated) {
  const previous = new Map(old.learningActivities.map(activity => [activity.id, activity]));
  let permissions;
  for (const activity of updated.learningActivities) {
    const before = previous.get(activity.id);
    const assigning = (!before && activity.assignment) || (activity.status === "Planned" && before?.status !== "Planned");
    if (assigning) {
      requirePortfolioEdit(member, old);
      permissions ??= await worksheetPermissionsForSchool(db, member, row.school_id);
      if (!permissions.assign) fail(403, "Worksheet assignment is disabled for this account.");
    }
    if (before || !activity.template) continue;
    requirePortfolioEdit(member, old);
    const { resourceId, resourceVersion } = activity;
    let source;
    try {
      source = await resolveWorksheetRevision(db, member, row.school_id, resourceId, resourceVersion);
    } catch (error) {
      if (error.status !== 409 || assigning ||
          !await canStartScheduledWorksheet(db, member, row, resourceId, resourceVersion)) throw error;
      source = await resolveWorksheetRevision(db, member, row.school_id, resourceId, resourceVersion,
        { scheduled: true, allowHistorical: true });
    }
    const canonical = customWorksheetResource(source).custom;
    if (JSON.stringify(activity.template) !== JSON.stringify(canonical)) {
      fail(400, "Use the original worksheet questions from this library version.");
    }
    activity.template = canonical;
  }
}
async function scopedStudent(db, m, id) {
  const scope = memberScope(m);
  const row = await q(
    db,
    `SELECT s.* FROM students s WHERE s.id=? AND ${scope.sql}`,
    id,
    ...scope.args,
  ).first();
  if (!row) fail(404, "Student record not found in your authorized scope.");
  return row;
}
async function roster(db, m, after = "", limit = 200) {
  const scope = memberScope(m);
  const rows = await all(
    q(
      db,
      `SELECT s.id,s.payload,s.version FROM students s WHERE ${scope.sql} AND s.id>? ORDER BY s.id LIMIT ?`,
      ...scope.args,
      after,
      limit + 1,
    ),
  );
  const more = rows.length > limit;
  const page = rows.slice(0, limit);
  return {
    students: page.map((x) => ({
      ...JSON.parse(x.payload),
      version: x.version,
    })),
    cursor: more ? page.at(-1).id : null,
  };
}
async function schoolFor(db, m, name) {
  const row = await q(
    db,
    "SELECT id FROM schools WHERE tenant_id=? AND name=?",
    m.tenant_id,
    name,
  ).first();
  if (!row || (m.role !== "district_admin" && row.id !== m.school_id))
    fail(403, "This school is outside your authorized scope.");
  return row.id;
}
async function bootstrapLogin(req, env, db) {
  if (
    env.ENABLE_BOOTSTRAP !== "true" ||
    !env.BOOTSTRAP_TOKEN ||
    env.BOOTSTRAP_TOKEN.length < 48 ||
    !env.BOOTSTRAP_MEMBERSHIP_ID
  )
    fail(503, "Operator access is not configured.");
  const data = await bodyJson(req);
  const fingerprint = await hash(
    (req.headers.get("CF-Connecting-IP") || "local") +
      "|" +
      env.BOOTSTRAP_TOKEN +
      "|" +
      Math.floor(now() / 600),
  );
  // Atomic attempt count prevents parallel requests from bypassing the threshold.
  await q(
    db,
    "INSERT INTO rate_limits(key,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=attempts+1",
    fingerprint,
    now() + 600,
  ).run();
  const rate = await q(
    db,
    "SELECT attempts FROM rate_limits WHERE key=?",
    fingerprint,
  ).first();
  if (rate.attempts > 8)
    fail(429, "Too many attempts. Try again in ten minutes.");
  const incoming =
    typeof data.token === "string" && data.token.length <= 512
      ? data.token
      : "";
  if (!secureEqual(await hash(incoming), await hash(env.BOOTSTRAP_TOKEN)))
    fail(401, "Invalid operator access key.");
  let m = await q(
    db,
    "SELECT * FROM memberships WHERE id=? AND active=1",
    env.BOOTSTRAP_MEMBERSHIP_ID,
  ).first();
  if (!m && env.ALLOW_INITIAL_SETUP === "true") {
    // Explicit, secret-authorized initial provisioning; never creates schema.
    // Existing disabled memberships cannot be reactivated through this route.
    const exists = await q(
      db,
      "SELECT id FROM memberships WHERE id=?",
      env.BOOTSTRAP_MEMBERSHIP_ID,
    ).first();
    if (exists) fail(403, "The operator membership has been disabled.");
    if (!env.INITIAL_DISTRICT_NAME || !env.INITIAL_SCHOOL_NAME)
      fail(503, "Initial district and school names must be configured.");
    const tenantId = "initial-district",
      schoolId = "initial-school";
    const edition = env.INITIAL_EDITION === "hosted" ? "hosted" : "self_hosted";
    await db.batch([
      q(
        db,
        "INSERT OR IGNORE INTO tenants(id,name,edition) VALUES(?,?,?)",
        tenantId,
        env.INITIAL_DISTRICT_NAME,
        edition,
      ),
      q(
        db,
        "INSERT OR IGNORE INTO schools(id,tenant_id,name) VALUES(?,?,?)",
        schoolId,
        tenantId,
        env.INITIAL_SCHOOL_NAME,
      ),
      q(
        db,
        "INSERT OR IGNORE INTO memberships(id,tenant_id,subject,name,role) VALUES(?,?,?,?,?)",
        env.BOOTSTRAP_MEMBERSHIP_ID,
        tenantId,
        "bootstrap:" + env.BOOTSTRAP_MEMBERSHIP_ID,
        env.INITIAL_ADMIN_NAME || "Workspace administrator",
        "district_admin",
      ),
    ]);
    m = await q(
      db,
      "SELECT * FROM memberships WHERE id=? AND active=1",
      env.BOOTSTRAP_MEMBERSHIP_ID,
    ).first();
  }
  if (!m) fail(403, "Provision the operator membership before signing in.");
  const sessionToken = token();
  await db.batch([
    q(
      db,
      "INSERT INTO sessions(token_hash,membership_id,credential_hash,expires_at) VALUES(?,?,?,?)",
      await hash(sessionToken),
      m.id,
      await hash(env.BOOTSTRAP_TOKEN),
      now() + 1800,
    ),
    q(db, "DELETE FROM sessions WHERE expires_at<?", now()),
    q(db, "DELETE FROM rate_limits WHERE expires_at<?", now()),
    q(
      db,
      "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action) VALUES(?,?,?,?,?,?)",
      token(),
      m.tenant_id,
      m.school_id,
      m.id,
      m.name,
      "Operator session created",
    ),
  ]);
  return response({ ok: true }, 200, {
    "Set-Cookie": `__Host-icap=${sessionToken}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=1800`,
  });
}

export async function route(
  req,
  env,
  assets = globalThis.__ICAP_ASSETS__ || {},
) {
  const u = new URL(req.url),
    path = u.pathname;
  if (req.method === "HEAD") {
    const r = await route(
      new Request(req.url, { headers: req.headers }),
      env,
      assets,
    );
    return new Response(null, { status: r.status, headers: r.headers });
  }
  if (req.method !== "GET" && path !== "/api/billing/webhook") sameOrigin(req);
  if (path === "/api/demo/ai/config" && req.method === "GET")
    return response({ available: demoAIAvailability(env), quota: await demoAIQuota(req, env), invitationsConfigured: demoInvitationsConfigured(env) });
  if (path === "/api/demo/invitations" && req.method === "POST") {
    const sent = await createDemoInvitation(req, env, await bodyJson(req));
    return response({ invitation: sent.invitation, quota: await demoAIQuota(req, env), message: "Invitation link created. Send it with your email app or copy it to share. You and the invited visitor share one AI group allowance." }, 201, { "Set-Cookie": sent.cookie });
  }
  if (path === "/api/demo/invitations/accept" && req.method === "POST") {
    const data = await bodyJson(req);
    if (!data || Object.keys(data).some((key) => key !== "token")) fail(400, "Use the invitation link from the email.");
    const joined = await acceptDemoGroupInvitation(data.token, env);
    return response({ ok: true }, 200, { "Set-Cookie": joined.cookie });
  }
  if (path.startsWith("/api/demo/ai/")) {
    if (req.method !== "POST") fail(405, "Method not allowed.");
    return response(await runDemoAI(req, env, path.slice("/api/demo/ai/".length)));
  }
  if (path === "/api/config" && req.method === "GET")
    return response({
      sso: Boolean(env.ACCESS_TEAM_DOMAIN && env.ACCESS_AUD),
      licenseRegistrationUrl: licenseRegistrationURL(env),
      hostedLabel:
        env.HOSTED_PRICE_LABEL ||
        "$0.25 per student per month, billed monthly ($3 per year).",
    });
  if (path === "/auth/sso" && req.method === "GET") {
    if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD)
      fail(
        503,
        "School identity is not configured yet. Use the operator key or the fictional-data demo.",
      );
    return Response.redirect(u.origin + "/app", 303);
  }
  if (path.startsWith("/api/") || path.startsWith("/auth/")) {
    if (!env.DB) fail(503, "The application database is not configured.");
    const db = primary(env);
    if (path === "/auth/bootstrap" && req.method === "POST")
      return bootstrapLogin(req, env, db);
    if (path === "/api/billing/webhook" && req.method === "POST")
      return env.HOSTED_SERVICES?.webhook ? env.HOSTED_SERVICES.webhook(req, env, db) : response({ error: "Hosted billing is provided by the separate Advocate cloud service." }, 503);
    if (path === "/auth/logout" && req.method === "POST") {
      const cookie = req.headers
        .get("Cookie")
        ?.match(/(?:^|;\s*)__Host-icap=([a-f0-9]{64})/)?.[1];
      if (cookie)
        await q(
          db,
          "DELETE FROM sessions WHERE token_hash=?",
          await hash(cookie),
        ).run();
      return response({ ok: true, logoutUrl: env.ACCESS_TEAM_DOMAIN && env.ACCESS_AUD ? "/cdn-cgi/access/logout?returnTo=" + encodeURIComponent(u.origin + "/login") : "/login" }, 200, {
        "Set-Cookie":
          "__Host-icap=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0",
      });
    }
    if (path === "/auth/invitation" && req.method === "POST") {
      const claims = await verifyAccessJWT(req.headers.get("Cf-Access-Jwt-Assertion"), env);
      const d = await bodyJson(req);
      return response(await acceptStaffInvite(db, claims, d.token), 201);
    }
    const { m, tenant } = await authenticate(req, env, db);
    if (path === "/api/district-license" && req.method === "GET") return response(await districtLicenseSummary(db, tenant, env));
    if (path === "/api/district-license" && req.method === "PUT") return response(await installDistrictLicense(req, db, m, tenant, env));
    if (path === "/api/bootstrap" && req.method === "GET")
      return response({
        session: {
          id: m.id,
          schoolId: m.school_id,
          name: m.name,
          district: tenant.name,
          role: m.role,
          ...(m.role === "staff" ? { ownerName: m.owner_name, canEdit: Boolean(m.can_edit), canReassign: Boolean(m.can_reassign) } : {}),
          edition: tenant.edition,
        },
        entitled: entitled(tenant) && await districtLicensePermitted(db, tenant, env) && (await serviceLifecycle(db, tenant.id)).state === "active",
        account: await accountSummary(db, m, tenant, env),
        schools: (
          await all(
            q(
              db,
              "SELECT name FROM schools WHERE tenant_id=? AND (?='district_admin' OR id=?) ORDER BY name",
              m.tenant_id,
              m.role,
              m.school_id,
            ),
          )
        ).map((s) => s.name),
        audit: await auditList(db, m),
        requests: await requestList(db, m),
      });
    if (path === "/api/account/staff/invitations" && req.method === "POST") {
      if (!isAdmin(m)) fail(403, "Administrator access is required to invite users.");
      await invitationRequestLimit(req, db, m, env);
      await inviteStaff(db, m, env, await bodyJson(req));
      return response({ account: await accountSummary(db, m, tenant, env), audit: await auditList(db, m) }, 201);
    }
    const staffMatch = path.match(/^\/api\/account\/staff\/([a-f0-9]+)$/);
    const staffInviteMatch = path.match(/^\/api\/account\/staff\/invitations\/([a-f0-9]+)$/);
    if (staffMatch && req.method === "PUT") {
      await changeStaff(db, m, staffMatch[1], await bodyJson(req));
      return response({ account: await accountSummary(db, m, tenant, env), audit: await auditList(db, m) });
    }
    if (staffInviteMatch && req.method === "DELETE") {
      await revokeStaffInvite(db, m, staffInviteMatch[1]);
      return response({ account: await accountSummary(db, m, tenant, env), audit: await auditList(db, m) });
    }
    if (path === "/api/account/logo")
      return districtLogo(req, env, db, m, tenant);
    if (path === "/api/account" && req.method === "GET")
      return response(await accountSummary(db, m, tenant, env));
    if (path === "/api/account" && req.method === "PUT")
      return saveAccount(req, env, db, m, tenant);
    if (path === "/api/account/reminders" && req.method === "PUT")
      return saveReminders(req, env, db, m, tenant);
    if (path === "/api/account/lifecycle" && req.method === "PUT") {
      await saveServiceLifecycle(db, m, await bodyJson(req));
      return response(await accountSummary(db, m, tenant, env));
    }
    if (path === "/api/privacy/minimize-deletions" && req.method === "POST") return response(await minimizeLegacyDeletions(db, env, m));
    if (path === "/api/privacy/requests" && req.method === "GET") {
      if (!isAdmin(m)) fail(403, "Administrators manage privacy requests.");
      const scope = memberScope(m), after = u.searchParams.get("after") || "";
      const rows = await all(q(db, `SELECT p.*,s.version AS record_version FROM privacy_requests p JOIN students s ON s.tenant_id=p.tenant_id AND s.id=p.student_id WHERE ${scope.sql} AND p.id>? ORDER BY p.id LIMIT 101`, ...scope.args, after));
      return response({ requests: rows.slice(0,100), cursor: rows.length > 100 ? rows[99].id : null });
    }
    const privacyRequestMatch = path.match(/^\/api\/privacy\/requests\/([^/]+)$/);
    if (privacyRequestMatch && ["GET", "PUT"].includes(req.method)) {
      // Legacy request IDs were arbitrary bounded text. Preserve access through
      // encoded path segments; the database lookup still enforces membership.
      let requestId;
      try { requestId = decodeURIComponent(privacyRequestMatch[1]); }
      catch { fail(400, "Invalid request ID encoding."); }
      requestId = textField(requestId, "request ID", 80, true);
      if (req.method === "GET") return response(await privacyRequestDetail(db, m, requestId, u.searchParams.get("before") || ""));
      return response(await updatePrivacyRequest(db, m, requestId, await bodyJson(req)));
    }
    const correctedCopyMatch = path.match(/^\/api\/corrections\/([A-Za-z0-9_-]+)\/evidence$/);
    if (correctedCopyMatch && req.method === 'POST') {
      if (!isAdmin(m)) fail(403, 'Administrators manage verified corrections.');
      const row = await scopedStudent(db, m, correctedCopyMatch[1]);
      const result = await uploadEvidence(req, db, m, row, { correction: true });
      return response({ ...result, audit: await auditList(db, m) }, 201);
    }
    const correctionMatch = path.match(/^\/api\/corrections\/([A-Za-z0-9_-]+)$/);
    if (correctionMatch && req.method === "POST") {
      const row = await scopedStudent(db, m, correctionMatch[1]);
      const result = await correctRecord(db, m, row, await bodyJson(req), validateStudent);
      return response({ ...result, audit: await auditList(db, m), requests: await requestList(db, m) });
    }

    const evidenceMatch = path.match(/^\/api\/students\/([A-Za-z0-9_-]+)\/evidence(?:\/([A-Za-z0-9_-]+)\/content)?$/);
    if (evidenceMatch) {
      const row = await scopedStudent(db, m, evidenceMatch[1]);
      if (!evidenceMatch[2] && req.method === "GET")
        return response(await listEvidence(db, m.tenant_id, row.id, u.searchParams.get("after") || ""));
      if (!evidenceMatch[2] && req.method === "POST") {
        await requireActiveService(db, tenant.id);
        await requireDistrictLicense(db, tenant, env);
        if (!entitled(tenant)) fail(402, "An active account is required to add evidence. Existing documents remain available.");
        requirePortfolioEdit(m, JSON.parse(row.payload));
        const result = await uploadEvidence(req, db, m, row);
        return response({ ...result, audit: await auditList(db, m) }, 201);
      }
      if (evidenceMatch[2] && req.method === "GET") {
        const { document, bytes } = await evidenceContent(db, m.tenant_id, row.id, evidenceMatch[2]);
        await audit(db, m, u.searchParams.get("download") === "1" ? "Evidence document downloaded" : "Evidence document previewed", row.id, row.school_id);
        return new Response(bytes, { headers: {
          ...SECURITY_HEADERS,
          "Content-Type": document.content_type,
          "Content-Length": String(bytes.length),
          // All file bytes are downloaded into a browser Blob before preview.
          "Content-Disposition": "attachment; filename=\"evidence\"; filename*=UTF-8''" + encodeURIComponent(document.filename).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16)),
          "Content-Security-Policy": "default-src 'none'; sandbox; frame-ancestors 'none'",
        } });
      }
      fail(405, "Method not allowed.");
    }
    const holdMatch = path.match(/^\/api\/holds\/([A-Za-z0-9_-]+)$/);
    if (holdMatch && req.method === "POST") {
      if (m.role !== "district_admin")
        fail(403, "District administrator access is required.");
      const row = await scopedStudent(db, m, holdMatch[1]);
      const d = await bodyJson(req),
        reason = textField(d.reason, "hold reason", 500, true);
      if (!["place", "release"].includes(d.action))
        fail(400, "Invalid hold action.");
      await db.batch([
        d.action === "place"
          ? q(
              db,
              "INSERT INTO retention_holds(id,tenant_id,student_id,reason) VALUES(?,?,?,?)",
              token(),
              m.tenant_id,
              row.id,
              reason,
            )
          : q(
              db,
              "UPDATE retention_holds SET released_at=CURRENT_TIMESTAMP WHERE tenant_id=? AND student_id=? AND released_at IS NULL",
              m.tenant_id,
              row.id,
            ),
        q(
          db,
          "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) VALUES(?,?,?,?,?,?,?)",
          token(),
          m.tenant_id,
          row.school_id,
          m.id,
          m.name,
          d.action === "place"
            ? "Retention hold placed"
            : "Retention hold released: " + reason,
          row.id,
        ),
      ]);
      return response({ ok: true });
    }
    const purgeMatch = path.match(/^\/api\/records\/([A-Za-z0-9_-]+)$/);
    if (purgeMatch && req.method === "DELETE") {
      if (m.role !== "district_admin")
        fail(403, "District administrator access is required.");
      const row = await scopedStudent(db, m, purgeMatch[1]);
      const d = await bodyJson(req),
        s = JSON.parse(row.payload);
      const reason = textField(
        d.reason,
        "retention authority and reason",
        1000,
        true,
      );
      if (d.confirmName !== s.name || d.confirm !== true)
        fail(400, "Confirm the student name and permanent deletion.");
      const deletionId = token();
      const suppression = await deletionFingerprint(env, m.tenant_id, row.id);
      const results = await db.batch([
        q(
          db,
          "INSERT INTO deletion_tombstones(id,tenant_id,student_id,actor_id,reason) SELECT ?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM privacy_requests WHERE tenant_id=? AND student_id=? AND status IN ('Identity review','Verified · in progress')) AND NOT EXISTS(SELECT 1 FROM retention_holds WHERE tenant_id=? AND student_id=? AND released_at IS NULL)",
          deletionId,
          m.tenant_id,
          suppression,
          m.id,
          "approved-district-destruction",
          m.tenant_id,
          row.id,
          m.tenant_id,
          row.id,
        ),
        q(
          db,
          "DELETE FROM privacy_requests WHERE tenant_id=? AND student_id=? AND EXISTS(SELECT 1 FROM deletion_tombstones WHERE id=?)",
          m.tenant_id,
          row.id,
          deletionId,
        ),
        q(
          db,
          "DELETE FROM retention_holds WHERE tenant_id=? AND student_id=? AND EXISTS(SELECT 1 FROM deletion_tombstones WHERE id=?)",
          m.tenant_id,
          row.id,
          deletionId,
        ),
        q(
          db,
          "DELETE FROM disclosure_records WHERE tenant_id=? AND student_id=? AND EXISTS(SELECT 1 FROM deletion_tombstones WHERE id=?)",
          m.tenant_id,
          row.id,
          deletionId,
        ),
        q(
          db,
          "DELETE FROM students WHERE tenant_id=? AND id=? AND EXISTS(SELECT 1 FROM deletion_tombstones WHERE id=?)",
          m.tenant_id,
          row.id,
          deletionId,
        ),
        q(db, "DELETE FROM audit_events WHERE tenant_id=? AND student_id=? AND EXISTS(SELECT 1 FROM deletion_tombstones WHERE id=?)", m.tenant_id, row.id, deletionId),
        q(db, "INSERT INTO audit_events(id,tenant_id,actor_id,actor,action) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM deletion_tombstones WHERE id=?)", token(), m.tenant_id, m.id, m.name, "Approved active record deletion; keyed restore suppression recorded", deletionId),
      ]);
      if (!results[0].meta.changes)
        fail(
          409,
          "An open inspection/correction request or retention hold prevents deletion.",
        );
      return response({ ok: true, scope: "active_database", backupAndProviderDisposal: "pending_separate_verification" });
    }
    if (path === "/api/privacy" && req.method === "POST") {
      if (!isAdmin(m)) fail(403, "Administrators manage privacy requests.");
      const { request: raw } = await bodyJson(req);
      const student = await scopedStudent(db, m, textField(raw?.student_id, "student", 80, true));
      const id = await createPrivacyRequest(db, m, student, raw);
      return response({ requests: await requestList(db, m), detail: await privacyRequestDetail(db, m, id) });
    }
    if (path === "/api/recovery" && req.method === "GET") {
      await audit(db, m, "Record retrieval index accessed");
      return response(await roster(db, m, u.searchParams.get("after") || ""));
    }
    const historyMatch = path.match(/^\/api\/history\/([A-Za-z0-9_-]+)$/);
    if (historyMatch && req.method === "GET") {
      const row = await scopedStudent(db, m, historyMatch[1]);
      const requested = Number(u.searchParams.get("version"));
      if (requested) {
        const v = await q(
          db,
          "SELECT payload,version FROM student_versions WHERE tenant_id=? AND student_id=? AND version=?",
          m.tenant_id,
          row.id,
          requested,
        ).first();
        if (!v) fail(404, "Portfolio version not found.");
        await audit(
          db,
          m,
          "Historical portfolio accessed",
          row.id,
          row.school_id,
        );
        return response({
          student: { ...JSON.parse(v.payload), version: v.version },
        });
      }
      return response({
        versions: await all(
          q(
            db,
            "SELECT version,json_extract(payload,'$.year') AS year,created_at FROM student_versions WHERE tenant_id=? AND student_id=? ORDER BY version DESC LIMIT 200",
            m.tenant_id,
            row.id,
          ),
        ),
      });
    }
    const exportMatch = path.match(/^\/api\/exports\/([A-Za-z0-9_-]+)$/);
    if (exportMatch && req.method === "POST") {
      const row = await scopedStudent(db, m, exportMatch[1]);
      const d = await bodyJson(req);
      if (
        !["student", "staff", "transfer", "record"].includes(d.audience) ||
        !["parent_eligible", "school_official", "transfer", "consent"].includes(
          d.basis,
        ) ||
        !d.verified
      )
        fail(400, "Verify the audience, recipient and disclosure basis.");
      try { Object.assign(d, validateDocumentOptions(d)); }
      catch (error) { fail(400, error.message); }
      d.recipient = textField(d.recipient, "recipient", 300, true);
      d.purpose = textField(d.purpose, "purpose", 300, true);
      let html;
      let exportPayload = JSON.parse(row.payload);
      if (d.version) {
        if (!Number.isInteger(d.version))
          fail(400, "Invalid portfolio version.");
        const historical = await q(
          db,
          "SELECT payload FROM student_versions WHERE tenant_id=? AND student_id=? AND version=?",
          m.tenant_id,
          row.id,
          d.version,
        ).first();
        if (!historical) fail(404, "Portfolio version not found.");
        exportPayload = JSON.parse(historical.payload);
      }
      if (d.audience === "record") {
        const versions = await all(
          q(
            db,
            "SELECT version,payload,created_at FROM student_versions WHERE tenant_id=? AND student_id=? ORDER BY version",
            m.tenant_id,
            row.id,
          ),
        );
        html = JSON.stringify(
          {
            audienceLabel: documentAudiences.staff,
            notice:
              "This handling label does not limit student or parent access rights. Staff review required before disclosure. Includes staff notes and record history. Obtain referenced evidence separately from its approved custodian. Review third-party information and applicable redactions with the school records officer.",
            student: JSON.parse(row.payload),
            scheduleEntries: await all(q(db, "SELECT academic_year,entered_at FROM student_schedule_entries WHERE tenant_id=? AND student_id=? ORDER BY academic_year",m.tenant_id,row.id)),
            correctionNotice: "Historical snapshots may contain superseded factual information. Consult amendments before disclosure. Targeted removals cover active snapshots; backups and external copies require separate handling.",
            amendments: await all(q(db, "SELECT request_id,kind,note,actor,created_at FROM record_amendments WHERE tenant_id=? AND student_id=? ORDER BY created_at,id", m.tenant_id, row.id)),
            evidence: await all(q(db, "SELECT id,student_id,requirement_id,academic_year,filename,content_type,byte_size,sha256,note,uploaded_by,uploader_name,created_at FROM evidence_documents WHERE tenant_id=? AND student_id=? ORDER BY created_at", m.tenant_id, row.id)),
            versions: versions.map((v) => ({
              ...v,
              payload: JSON.parse(v.payload),
            })),
            requests: await all(
              q(
                db,
                "SELECT * FROM privacy_requests WHERE tenant_id=? AND student_id=?",
                m.tenant_id,
                row.id,
              ),
            ),
            requestActivity: await all(q(db, "SELECT request_id,request_version,kind,actor,detail,created_at FROM privacy_request_events WHERE tenant_id=? AND student_id=? ORDER BY created_at,request_id,request_version", m.tenant_id, row.id)),
            disclosures: await all(
              q(
                db,
                "SELECT * FROM disclosure_records WHERE tenant_id=? AND student_id=?",
                m.tenant_id,
                row.id,
              ),
            ),
            holds: await all(
              q(
                db,
                "SELECT reason,created_at,released_at FROM retention_holds WHERE tenant_id=? AND student_id=?",
                m.tenant_id,
                row.id,
              ),
            ),
          },
          null,
          2,
        );
      } else {
        try { html = exportStudent(exportPayload, d).html; }
        catch (error) { fail(400, error.message); }
      }
      await db.batch([
        q(
          db,
          "INSERT INTO disclosure_records(id,tenant_id,school_id,student_id,actor_id,audience,recipient,purpose,basis) VALUES(?,?,?,?,?,?,?,?,?)",
          token(),
          m.tenant_id,
          row.school_id,
          row.id,
          m.id,
          d.audience,
          d.recipient,
          d.purpose,
          d.basis,
        ),
        q(
          db,
          "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) VALUES(?,?,?,?,?,?,?)",
          token(),
          m.tenant_id,
          row.school_id,
          m.id,
          m.name,
          "Document prepared: " + d.audience + " / " + d.documentType + " / " + d.mode,
          row.id,
        ),
      ]);
      return response({
        html,
        format: d.audience === "record" ? "json" : "html",
      });
    }
    if (
      ["/api/billing/checkout", "/api/billing/portal"].includes(path) &&
      req.method === "POST"
    )
      {
        if (m.role !== "district_admin") fail(403, "District administrator access is required for billing.");
        if (!env.HOSTED_SERVICES?.billing) fail(503, "Hosted billing is provided by the separate Advocate cloud service.");
        return env.HOSTED_SERVICES.billing(req, env, db, m, tenant, path);
      }
    await requireActiveService(db, tenant.id);
    await requireDistrictLicense(db, tenant, env);
    if (!entitled(tenant))
      fail(
        402,
        "A hosted subscription is required. Record retrieval remains available.",
      );
    if (path === "/api/school-worksheets" && req.method === "GET") return response(await listSchoolWorksheets(db, m, u.searchParams.get("schoolId")));
    if (path === "/api/school-worksheets" && req.method === "POST") return response(await writeSchoolWorksheet(db, m, await bodyJson(req)));
    if (path === "/api/tasks" && req.method === "GET") return response(await listTasks(db,m,u.searchParams.get("year") || taskCurrentYear(),taskToday()));
    if (path === "/api/tasks" && req.method === "POST") return response(await saveTask(db,m,await bodyJson(req)),201);
    const taskMatch = path.match(/^\/api\/tasks\/([A-Za-z0-9_-]+)(?:\/(completion))?$/);
    if (taskMatch) {
      if (taskMatch[2] && req.method === "PUT") return response(await completeEducatorTask(db,m,taskMatch[1],await bodyJson(req),taskToday()));
      if (!taskMatch[2] && req.method === "GET") return response(await taskDetail(db,m,taskMatch[1],u.searchParams.get("year") || taskCurrentYear(),taskToday(),Number(u.searchParams.get("page") || 0)));
      if (!taskMatch[2] && req.method === "PUT") return response(await saveTask(db,m,await bodyJson(req),taskMatch[1]));
    }
    const rolloverMatch = path.match(/^\/api\/rollover\/([A-Za-z0-9_-]+)$/);
    if (rolloverMatch && req.method === "POST") {
      if (!isAdmin(m)) fail(403, "Administrators manage academic year rollover.");
      const row = await scopedStudent(db, m, rolloverMatch[1]),
        old = JSON.parse(row.payload),
        d = await bodyJson(req);
      const start = Number(old.year.slice(0, 4)) + 1,
        expected = `${start}–${String(start + 1).slice(-2)}`;
      if (
        d.year !== expected ||
        d.version !== row.version ||
        d.confirm !== true
      )
        fail(
          409,
          "Confirm the next academic year and reload the current record before rollover.",
        );
      const s = validateStudent(rollPortfolio(old, expected));
      s.version = row.version + 1;
      const mutation = token();
      const result = await db.batch([
        q(
          db,
          "UPDATE students SET payload=?,version=?,mutation_id=?,updated_at=CURRENT_TIMESTAMP WHERE tenant_id=? AND id=? AND version=?",
          JSON.stringify(s),
          s.version,
          mutation,
          m.tenant_id,
          row.id,
          row.version,
        ),
        q(
          db,
          "INSERT INTO student_versions(tenant_id,student_id,version,payload) SELECT tenant_id,id,version,payload FROM students WHERE tenant_id=? AND id=? AND mutation_id=?",
          m.tenant_id,
          row.id,
          mutation,
        ),
        q(
          db,
          "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) SELECT ?,?,?,?,?,?,id FROM students WHERE tenant_id=? AND id=? AND mutation_id=?",
          mutation,
          m.tenant_id,
          row.school_id,
          m.id,
          m.name,
          "Academic year rolled forward",
          m.tenant_id,
          row.id,
          mutation,
        ),
      ]);
      if (!result[0].meta.changes)
        fail(409, "The record changed. Reload before rollover.");
      return response({ student: s, audit: await auditList(db, m) });
    }
    if (path === "/api/ai/questions" && req.method === "POST")
      return aiQuestions(req, env, db, m, tenant);
    if (path === "/api/ai/search" && req.method === "POST")
      return aiSearch(req, env, db, m, tenant);
    if (path === "/api/students" && req.method === "GET") {
      const page = await roster(db, m, u.searchParams.get("after") || "");
      await audit(db, m, "Roster page accessed");
      return response(page);
    }
    if (path === "/api/students" && req.method === "POST") {
      if (!isAdmin(m)) fail(403, "Administrators create student records.");
      const { student: raw } = await bodyJson(req);
      const s = validateStudent(raw);
      for (const requirement of requirements) {
        const error = evidenceDecisionError(s.reviews[requirement.id]);
        if (error) fail(400, error);
      }
      if (s.learningActivities.length) fail(400, "Create the portfolio before adding worksheets.");
      // New portfolios start with universal access. Higher initial support
      // requires the same staff rationale and student participation as a review.
      s.tierReviewedAt = "";
      s.tierReviewedBy = "";
      if (s.tier !== 1) {
        const error = tierReviewError(s);
        if (error) fail(400, error);
        s.tierReviewedAt = new Date().toISOString();
        s.tierReviewedBy = m.name;
      }
      const school = await schoolFor(db, m, s.school);
      s.version = 1;
      if (await recordWasDeleted(db, env, m.tenant_id, s.id)) fail(409, "A deleted record identifier cannot be reused.");
      const count = await q(
        db,
        "SELECT COUNT(*) AS n FROM students WHERE tenant_id=?",
        m.tenant_id,
      ).first();
      if (tenant.edition === "hosted" && count.n >= tenant.licensed_students)
        fail(
          402,
          "Increase your licensed-student quantity before adding this student.",
        );
      const id = token();
      // A CHECK in the conditional INSERT also enforces seat capacity atomically.
      const inserted = await db.batch([
        q(
          db,
          "INSERT INTO students(id,tenant_id,school_id,payload,version,mutation_id) SELECT ?,?,?,?,?,? WHERE ?='self_hosted' OR (SELECT COUNT(*) FROM students WHERE tenant_id=?)<(SELECT licensed_students FROM tenants WHERE id=?)",
          s.id,
          m.tenant_id,
          school,
          JSON.stringify(s),
          1,
          id,
          tenant.edition,
          m.tenant_id,
          m.tenant_id,
        ),
        q(
          db,
          "INSERT INTO student_versions(tenant_id,student_id,version,payload) SELECT tenant_id,id,version,payload FROM students WHERE tenant_id=? AND id=? AND mutation_id=?",
          m.tenant_id,
          s.id,
          id,
        ),
        q(
          db,
          "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) SELECT ?,?,?,?,?,?,id FROM students WHERE tenant_id=? AND id=? AND mutation_id=?",
          id,
          m.tenant_id,
          school,
          m.id,
          m.name,
          "Student record created",
          m.tenant_id,
          s.id,
          id,
        ),
      ]);
      if (!inserted[0].meta.changes)
        fail(402, "Licensed-student capacity was reached.");
      return response({ student: s }, 201);
    }
    const studentMatch = path.match(/^\/api\/students\/([A-Za-z0-9_-]+)$/);
    if (studentMatch && req.method === "PUT") {
      const row = await scopedStudent(db, m, studentMatch[1]);
      const data = await bodyJson(req);
      const s = validateStudent(data.student);
      if (
        s.id !== row.id ||
        s.year !== JSON.parse(row.payload).year ||
        !Number.isInteger(data.version) ||
        !actions.has(data.action)
      )
        fail(400, "Invalid record update.");
      if (data.version !== row.version) fail(409, "Another administrator changed this record. Reload before saving.");
      const old = validateStudent(JSON.parse(row.payload));
      const learningChanged = JSON.stringify(s.learningActivities) !== JSON.stringify(old.learningActivities);
      if (learningChanged && !["Learning activity saved", "Learning evidence reviewed"].includes(data.action)) fail(400, "Use the worksheet workflow to update learning records.");
      try { reconcileLearningActivities(old.learningActivities, s.learningActivities, { action: data.action, actor: m.name, timestamp: new Date().toISOString() }); }
      catch (error) { fail(400, error.message); }
      if (learningChanged) await authorizeWorksheetChanges(db, m, row, old, s);
      // Every referenced upload must belong to this authenticated district,
      // student and portfolio year. Known document IDs are never authorization.
      for (const documentId of new Set(s.learningActivities.flatMap((activity) => activity.documentIds))) {
        const document = await q(db, "SELECT id FROM evidence_documents WHERE tenant_id=? AND student_id=? AND academic_year=? AND id=?", m.tenant_id, row.id, s.year, documentId).first();
        if (!document) fail(400, "Choose evidence from this student’s current portfolio year.");
      }
      // Reviewer and timestamp always come from the authenticated server.
      s.tierReviewedAt = old.tierReviewedAt;
      s.tierReviewedBy = old.tierReviewedBy;
      checkStaffUpdate(m, old, s);
      if (data.action === "Support tier reviewed") {
        requirePortfolioEdit(m, old);
        const error = tierReviewError(s);
        if (error) fail(400, error);
        s.tierReviewedAt = new Date().toISOString();
        s.tierReviewedBy = m.name;
      } else if (tierReviewChanged(old, s)) {
        fail(400, "Use Review tier to record and approve a support tier decision.");
      }
      const ownerEvents = ownershipChanges(old, s);
      const school = await schoolFor(db, m, s.school);
      if (school !== row.school_id)
        fail(
          400,
          "School transfers require a district-controlled transfer process.",
        );
      for (const r of requirements) {
        const a = s.reviews[r.id],
          b = old.reviews[r.id];
        const explanationError = evidenceDecisionError(a, b, { reaffirm: data.action === "Evidence decision: " + r.id || (r.id === "annual" && data.action === "Annual review recorded") });
        if (explanationError) fail(400, explanationError);
        if (a.revision < b.revision)
          fail(409, "Evidence revisions cannot move backward.");
        const changed = a.reference !== b.reference || a.date !== b.date;
        if (changed && a.revision <= b.revision)
          fail(409, "Updated evidence requires a new revision.");
        if (
          a.status === "reviewed" &&
          JSON.stringify(a) !== JSON.stringify(b)
        ) {
          a.reviewer = m.name;
          a.reviewedRevision = a.revision;
        }
      }
      if (
        (s.goal !== old.goal || s.benchmark !== old.benchmark) &&
        data.action !== "Evidence decision: career"
      ) {
        s.reviews.career.status = "pending";
        s.reviews.career.revision = Math.max(
          s.reviews.career.revision,
          old.reviews.career.revision + 1,
        );
      }
      s.version = data.version + 1;
      const mutation = token();
      const results = await db.batch([
        q(
          db,
          "UPDATE students SET payload=?,version=?,mutation_id=?,updated_at=CURRENT_TIMESTAMP WHERE tenant_id=? AND id=? AND school_id=? AND version=?",
          JSON.stringify(s),
          s.version,
          mutation,
          m.tenant_id,
          s.id,
          row.school_id,
          data.version,
        ),
        q(
          db,
          "INSERT INTO student_versions(tenant_id,student_id,version,payload) SELECT tenant_id,id,version,payload FROM students WHERE tenant_id=? AND id=? AND mutation_id=?",
          m.tenant_id,
          s.id,
          mutation,
        ),
        q(
          db,
          "INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action,student_id) SELECT ?,?,?,?,?,?,id FROM students WHERE tenant_id=? AND id=? AND mutation_id=?",
          mutation,
          m.tenant_id,
          school,
          m.id,
          m.name,
          [data.action === "Support tier reviewed" ? tierReviewAction(old, s) : data.action, ...ownerEvents].join("; "),
          m.tenant_id,
          s.id,
          mutation,
        ),
      ]);
      if (!results[0].meta.changes)
        fail(
          409,
          "Another administrator changed this record. Reload before saving.",
        );
      const stillAssigned = m.role !== "staff" || s.owner === m.owner_name || s.supports.some((p) => p.owner === m.owner_name);
      return response({ student: stillAssigned ? s : null, removedId: stillAssigned ? null : s.id, audit: await auditList(db, m) });
    }
    if (path === "/api/reports" && req.method === "POST") {
      const f = await bodyJson(req);
      const scope = memberScope(m);
      const records = await all(
        q(
          db,
          `SELECT s.payload FROM students s WHERE ${scope.sql} ORDER BY s.id LIMIT 10001`,
          ...scope.args,
        ),
      );
      if (records.length > 10000)
        fail(
          413,
          "This report exceeds 10,000 records. Use an operator-assisted secure export.",
        );
      const rows = records
        .map((x) => JSON.parse(x.payload))
        .filter(
          (s) =>
            (!f.year || s.year === f.year) &&
            (!f.school || s.school === f.school) &&
            (!f.grade || s.grade === Number(f.grade)) &&
            (!f.owner || s.owner === f.owner),
        )
        .map((s) => {
          const c = coverage(s);
          return [
            s.id,
            s.name,
            s.school,
            s.grade,
            s.owner,
            c.done,
            c.total,
            c.excluded,
            s.tier,
            documentAudiences.staff,
          ];
        });
      await audit(db, m, "Progress report exported");
      return response({ rows });
    }
    fail(404, "Endpoint not found.");
  }
  if (req.method !== "GET") fail(405, "Method not allowed.");
  const file =
    {
      "/": "/index.html",
      "/app": "/app.html",
      "/demo": "/demo.html",
      "/demo-join": "/demo-join.html",
      "/login": "/login.html",
      "/join": "/join.html",
      "/license": "/license.html",
      "/license-setup": "/license-setup.html",
    }[path] || path;
  const asset = assets[file];
  if (!asset) return response({ error: "Page not found." }, 404);
  return new Response(asset.base64 ? Uint8Array.from(atob(asset.base64), (c) => c.charCodeAt(0)) : asset.body, {
    headers: {
      ...SECURITY_HEADERS, "Content-Type": asset.type,
      ...(["/app.html", "/demo.html"].includes(file) ? {
        "Permissions-Policy": "camera=(self), microphone=(), geolocation=(), payment=()",
      } : {}),
    },
  });
}
export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(pruneDemoAIRateLimits(env));
    ctx.waitUntil(pruneInvitationRateLimits(env));
    ctx.waitUntil(sendScheduledReminders(env, new Date(event.scheduledTime)).then((result) => {
      if (result.failed) throw new Error("Some assigned staff reminders could not be delivered; the next hourly run will retry.");
    }));
  },
  async fetch(req, env) {
    try {
      return await route(req, env);
    } catch (err) {
      return response(
        {
          error:
            err instanceof HttpError
              ? err.message
              : "The request could not be completed. Contact your district administrator.",
        },
        err instanceof HttpError ? err.status : 500,
        err instanceof HttpError && Number.isSafeInteger(err.retryAfter) ? { "Retry-After": String(err.retryAfter) } : {},
      );
    }
  },
};
