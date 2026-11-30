import { fail, now, token, limitedText } from "./security.mjs";
import { aiAvailability, validateAIRequest, validateSearchRequest, generateAIQuestions, generateSearchAnswer } from "./ai.mjs";
import { demoGroupIdentity } from "./demo-identity.mjs";
import { fixtures } from "../public/model.mjs";
import { buildSearchContext } from "../public/search-context.mjs";

export function demoAIAvailability(env) {
  const enabled = env.DEMO_AI_ENABLED === "true" && Boolean(env.DB && (env.DEMO_AI_RATE_LIMIT_SECRET || env.FULL_AI_API_KEY));
  const available = aiAvailability(env);
  return { full: enabled && available.full, safe: enabled && available.safe, none: true };
}

function demoTokenLimits(env) {
  const perVisitor = Number(env.DEMO_AI_DAILY_TOKEN_LIMIT || 10000);
  const global = Number(env.DEMO_AI_GLOBAL_DAILY_TOKEN_LIMIT || 100000);
  if (![perVisitor, global].every((n) => Number.isSafeInteger(n) && n >= 1000 && n <= 10000000))
    fail(503, "Demo AI token limits need configuration. Local search remains available.");
  return { perVisitor, global };
}

export async function demoAIQuota(req, env) {
  const limits = demoTokenLimits(env), timestamp = now(), day = Math.floor(timestamp / 86400);
  let used = 0;
  if (env.DB && (env.DEMO_AI_RATE_LIMIT_SECRET || env.FULL_AI_API_KEY)) {
    const identity = await demoGroupIdentity(req, env);
    const visitors = [...new Set([identity.network, identity.group])];
    const db = env.DB.withSession ? env.DB.withSession("first-primary") : env.DB;
    const budgets = await Promise.all(visitors.map((visitor) => db.prepare("SELECT attempts FROM rate_limits WHERE key=?").bind(`demo-ai:tokens:visitor:${visitor}:${day}`).first()));
    used = Math.max(0, ...budgets.map((budget) => budget?.attempts || 0));
  }
  return { limit: limits.perVisitor, used, remaining: Math.max(0, limits.perVisitor - used), resetsAt: new Date((day + 1) * 86400000).toISOString() };
}

function demoTokenMeter(env, visitors) {
  const db = env.DB.withSession ? env.DB.withSession("first-primary") : env.DB;
  const limits = demoTokenLimits(env), day = Math.floor(now() / 86400);
  const budgetKeys = visitors.map((visitor) => `demo-ai:tokens:visitor:${visitor}:${day}`);
  const globalKey = `demo-ai:tokens:global:${day}`;
  const allKeys = [...budgetKeys, globalKey];
  const receiptKey = `demo-ai:reservation:${token()}`, expires = (day + 1) * 86400;
  let reserved = 0;
  return {
    async reserve(messages, maxOutputTokens) {
      // Conservative upper bound for text-only Chat Completions: one token per
      // UTF-8 byte, protocol headroom, plus the enforced output cap. Reconcile
      // with provider usage afterward. Never send an unbudgeted request.
      reserved = new TextEncoder().encode(JSON.stringify(messages)).byteLength + 1024 + maxOutputTokens;
      const result = await db.batch([
        db.prepare(`INSERT INTO rate_limits(key,attempts,expires_at) SELECT ?,?,? WHERE ${allKeys.map(() => "COALESCE((SELECT attempts FROM rate_limits WHERE key=?),0)+?<=?").join(" AND ")}`).bind(receiptKey, reserved, expires, ...allKeys.flatMap((key) => [key, reserved, key === globalKey ? limits.global : limits.perVisitor])),
        ...allKeys.map((key) => db.prepare("INSERT INTO rate_limits(key,attempts,expires_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM rate_limits WHERE key=?) ON CONFLICT(key) DO UPDATE SET attempts=attempts+excluded.attempts").bind(key, reserved, expires, receiptKey)),
      ]);
      if (!result[0].meta.changes) fail(429, "Today's demo AI token allowance has too little remaining for another response. Local search and manual tools remain available. The allowance resets at 00:00 UTC.");
    },
    async settle(usage) {
      // Missing/untrusted usage or a timeout retains the full reservation. Both
      // cached input and output count. Only validated provider totals can refund.
      if (!usage || ![usage.prompt_tokens, usage.completion_tokens, usage.total_tokens].every((n) => Number.isSafeInteger(n) && n >= 0) ||
          usage.total_tokens < 1 || usage.total_tokens !== usage.prompt_tokens + usage.completion_tokens || usage.total_tokens > reserved) return;
      const receipt = await db.prepare("DELETE FROM rate_limits WHERE key=? AND attempts=? RETURNING attempts").bind(receiptKey, reserved).first();
      if (!receipt) return;
      const refund = reserved - usage.total_tokens;
      await db.batch(allKeys.map((key) => db.prepare("UPDATE rate_limits SET attempts=MAX(0,attempts-?) WHERE key=?").bind(refund, key)));
    },
  };
}

export function validateDemoAIRequest(data, feature) {
  const input = feature === "questions" ? "field" : "query";
  if (!data || Array.isArray(data) || typeof data !== "object" ||
      Object.keys(data).some((key) => ![input, "version", "mode", "externalConsent"].includes(key)) ||
      !["none", "safe", "full"].includes(data.mode) || typeof data.externalConsent !== "boolean")
    fail(400, "Use an approved demo AI feature and mode. Do not send records or files.");
  const validated = (feature === "questions" ? validateAIRequest : validateSearchRequest)({ [input]: data[input], version: data.version });
  if (data.mode === "none") fail(403, "AI is turned off for this demo session.");
  if (data.mode === "full" && !data.externalConsent) fail(403, "Acknowledge external metadata processing before using Full AI power.");
  return { ...validated, mode: data.mode };
}

export async function pruneDemoAIRateLimits(env) {
  if (!env.DB) return;
  const db = env.DB.withSession ? env.DB.withSession("first-primary") : env.DB;
  await db.prepare("DELETE FROM rate_limits WHERE key LIKE 'demo-ai:%' AND expires_at<?").bind(now()).run();
}

async function limitDemoAI(req, env) {
  const db = env.DB.withSession ? env.DB.withSession("first-primary") : env.DB;
  const timestamp = now();
  // Cloudflare supplies this header. Store only a secret-salted digest, never IPs,
  // queries, answers, record identifiers, or browser-provided session identifiers.
  const identity = await demoGroupIdentity(req, env);
  const visitors = [...new Set([identity.network, identity.group])];
  const configuredDaily = Number(env.DEMO_AI_DAILY_LIMIT || 500);
  if (!Number.isSafeInteger(configuredDaily) || configuredDaily < 1 || configuredDaily > 5000)
    fail(503, "Demo AI request limits need configuration. Local search remains available.");
  const minute = Math.floor(timestamp / 60), day = Math.floor(timestamp / 86400);
  for (const [key, limit, expires] of [
    ...visitors.map((visitor) => [`demo-ai:visitor:${visitor}:${minute}`, 5, (minute + 2) * 60]),
    [`demo-ai:minute:${minute}`, 20, (minute + 2) * 60],
    [`demo-ai:day:${day}`, configuredDaily, (day + 1) * 86400],
  ]) {
    // Conditional increment is atomic across Workers and concurrent requests.
    const admitted = await db.prepare("INSERT INTO rate_limits(key,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=attempts+1 WHERE attempts<? RETURNING attempts").bind(key, expires, limit).first();
    if (!admitted) fail(429, key.startsWith("demo-ai:day:") ? "Today's demo AI allowance has been used. Local search and manual tools remain available." : "Please wait a minute before requesting more demo AI assistance.");
  }
  await pruneDemoAIRateLimits(env);
  return visitors;
}

export async function runDemoAI(req, env, feature) {
  if (!["questions", "search"].includes(feature)) fail(404, "Demo AI feature not found.");
  if (!req.headers.get("Content-Type")?.startsWith("application/json")) fail(415, "Use application/json.");
  const raw = await limitedText(req, 4096);
  let data;
  try { data = JSON.parse(raw); } catch { fail(400, "Invalid JSON."); }
  const input = validateDemoAIRequest(data, feature);
  if (!demoAIAvailability(env)[input.mode]) fail(503, "This demo AI mode has not been configured. Local search and manual tools remain available.");
  const visitors = await limitDemoAI(req, env);
  const meter = demoTokenMeter(env, visitors);
  if (feature === "questions") return { suggestion: await generateAIQuestions(env, input.mode, input.field, meter), mode: input.mode, version: input.version, quota: await demoAIQuota(req, env) };
  // Server-owned fixtures only. Never authenticate a demo visitor, read student
  // tables, accept client context/records, or forward request headers to a model.
  const context = buildSearchContext(input.query, fixtures());
  return { answer: await generateSearchAnswer(env, input.mode, context, meter), aliases: context.aliases, mode: input.mode, version: input.version, quota: await demoAIQuota(req, env) };
}
