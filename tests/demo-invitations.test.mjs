import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { D1Adapter } from './d1-adapter.mjs';
import { now } from '../src/security.mjs';
import { staffPanel } from '../public/staff-panel.mjs';
const { default: worker } = await import(process.env.ICAP_TEST_DEMO_BUNDLE || '../src/worker.mjs');
const origin = 'https://icap.test';
const question = { mode: 'full', externalConsent: true, version: 1, field: 'goal' };
const configPath = '/api/demo/ai/config', invitePath = '/api/demo/invitations';
function setup(overrides = {}) {
  const sql = new DatabaseSync(':memory:');
  // Deliberately no student, membership or registration tables.
  sql.exec('CREATE TABLE rate_limits(key TEXT PRIMARY KEY,attempts INTEGER NOT NULL,expires_at INTEGER NOT NULL)');
  const env = { DB: new D1Adapter(sql), APP_ORIGIN: origin, FULL_AI_API_KEY: 'test-ai-secret', FULL_AI_MODEL: 'gpt-4.1-mini', DEMO_AI_ENABLED: 'true', DEMO_INVITES_ENABLED: 'true', INVITATION_RATE_LIMIT_SECRET: 'test-invitation-secret', ...overrides };
  const call = (path, { body, ip = '192.0.2.1', cookie, headers = {} } = {}) => worker.fetch(new Request(origin + path, { method: body ? 'POST' : 'GET', headers: { Origin: origin, 'CF-Connecting-IP': ip, ...(cookie ? { Cookie: cookie } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined }), env);
  const invite = async (i = 1, options = {}) => {
    const response = await call(invitePath, { body: { email: `visitor${i}@example.org`, ownerName: `Visitor ${i}` }, ...options });
    assert.equal(response.status, 201, await response.clone().text());
    const data = await response.json();
    return { data, response, token: new URL(data.invitation.url).hash.slice(1), cookie: response.headers.get('Set-Cookie').split(';')[0] };
  };
  const join = async (token, ip) => {
    const result = await call(invitePath + '/accept', { ip, body: { token } });
    assert.equal(result.status, 200, await result.clone().text());
    return result.headers.get('Set-Cookie').split(';')[0];
  };
  return { sql, env, call, invite, join };
}
const mockAI = () => Response.json({ choices: [{ message: { content: 'Consider your next planning conversation.' } }], usage: { prompt_tokens: 200, completion_tokens: 50, total_tokens: 250 } });

test('real Try It links need no email provider, contain no contact details and grant only a demo group cookie', async () => {
  const f = setup();
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw Error('Preparing an invitation must never send email or invoke AI'); };
  try {
    const prepared = await f.invite();
    assert.equal(new URL(prepared.data.invitation.url).pathname, '/demo-join');
    assert.ok(!prepared.data.invitation.url.includes('visitor1') && !prepared.data.invitation.url.includes('192.0.2.1'));
    assert.equal(prepared.data.invitation.state, 'ready');
    assert.match(prepared.response.headers.get('Set-Cookie'), /__Host-icap-demo-group=.*HttpOnly; Secure; SameSite=Strict/);
    assert.equal(prepared.response.headers.get('Cache-Control'), 'private, no-store');
    const cookie = await f.join(prepared.token, '198.51.100.1');
    assert.match(cookie, /^__Host-icap-demo-group=/);
    assert.equal((await f.call('/api/bootstrap', { cookie })).status, 401);
    const html = staffPanel({ canManage: true, canManageAdmins: true, configured: true, schools: [], members: [], invitations: [prepared.data.invitation] }, [], true);
    assert.match(html, /Send with your email app/);
    assert.match(html, /mailto:visitor1%40example.org/);
    assert.match(html, /Copy invitation link/);
    assert.ok(!html.includes('Email sent'));
    assert.equal((await (await f.call(configPath)).json()).invitationsConfigured, true);
    assert.equal(f.sql.prepare("SELECT COUNT(*) n FROM rate_limits WHERE key LIKE 'demo-ai:%'").get().n, 0, 'An invitation does not create or refund any AI quota');
  } finally { globalThis.fetch = original; }
});

test('sender, invited visitor and further invitees share existing AI usage across different networks', async () => {
  const f = setup(), original = globalThis.fetch;
  const outbound = [];
  globalThis.fetch = async (url, options) => { outbound.push(options.body); return mockAI(); };
  try {
    const first = await f.call('/api/demo/ai/questions', { body: question });
    assert.equal(first.status, 200);
    assert.equal((await first.json()).quota.used, 250);
    const a = await f.invite();
    assert.equal(a.data.quota.used, 250, 'Inviting preserves the sender’s earlier usage');
    const bCookie = await f.join(a.token, '198.51.100.1');
    assert.equal((await (await f.call(configPath, { ip: '198.51.100.1', cookie: bCookie })).json()).quota.used, 250);
    const next = await f.call('/api/demo/ai/questions', { ip: '198.51.100.1', cookie: bCookie, body: question });
    assert.equal(next.status, 200);
    assert.equal((await next.json()).quota.used, 500);
    assert.equal((await (await f.call(configPath, { cookie: a.cookie })).json()).quota.used, 500);
    const b = await f.invite(2, { ip: '198.51.100.1', cookie: bCookie });
    const cCookie = await f.join(b.token, '203.0.113.1');
    assert.equal((await (await f.call(configPath, { ip: '203.0.113.1', cookie: cCookie })).json()).quota.used, 500);
    assert.equal((await f.call('/api/demo/ai/questions', { ip: '203.0.113.1', cookie: cCookie, body: question })).status, 200);
    assert.equal((await (await f.call(configPath)).json()).quota.used, 750);
    assert.equal(f.sql.prepare("SELECT attempts FROM rate_limits WHERE key LIKE 'demo-ai:tokens:global:%'").get().attempts, 750, 'Provider usage is charged globally once, not once per group member');
    assert.ok(outbound.every((body) => !body.includes(a.token) && !body.includes('visitor1@example.org') && !body.includes('198.51.100.1')));
  } finally { globalThis.fetch = original; }
});

test('Full AI and Safe AI share group request pacing across sender and recipient IPs', async () => {
  let safeCalls = 0;
  const f = setup({ SAFE_AI_ISOLATION: 'no-egress-v1', SAFE_AI: { fetch: async () => { safeCalls++; return mockAI(); } } });
  const a = await f.invite();
  const cookie = await f.join(a.token, '198.51.100.1');
  const original = globalThis.fetch;
  let fullCalls = 0;
  globalThis.fetch = async () => { fullCalls++; return mockAI(); };
  try {
    for (let i = 0; i < 5; i++) {
      const result = await f.call('/api/demo/ai/questions', { ip: i % 2 ? '198.51.100.1' : '192.0.2.1', cookie: i % 2 ? cookie : a.cookie, body: { ...question, mode: i % 2 ? 'safe' : 'full' } });
      assert.equal(result.status, 200);
    }
    const denied = await f.call('/api/demo/ai/questions', { ip: '198.51.100.99', cookie, body: question });
    assert.equal(denied.status, 429);
    assert.equal(fullCalls + safeCalls, 5);
    assert.equal((await (await f.call(configPath)).json()).quota.used, 1250);
  } finally { globalThis.fetch = original; }
});

test('in-flight token reservations stop parallel invitees from multiplying a shared group budget', { timeout: 5000 }, async () => {
  const f = setup({ DEMO_AI_DAILY_TOKEN_LIMIT: '2500' });
  const a = await f.invite(), cookie = await f.join(a.token, '198.51.100.1');
  const original = globalThis.fetch;
  let release, started, rejected, denied = 0, calls = 0;
  const admitted = new Promise((resolve) => { started = resolve; });
  const blocked = new Promise((resolve) => { rejected = resolve; });
  globalThis.fetch = async () => { calls++; started(); return new Promise((resolve) => { release = () => resolve(mockAI()); }); };
  try {
    const pending = Promise.all(Array.from({ length: 4 }, (_, i) => f.call('/api/demo/ai/questions', { ip: `198.51.100.${i + 1}`, cookie, body: question }).then((response) => { if (response.status === 429 && ++denied === 3) rejected(); return response; })));
    await Promise.all([admitted, blocked]);
    assert.equal(calls, 1);
    release();
    const responses = await pending;
    assert.equal(responses.filter((response) => response.status === 200).length, 1);
    assert.equal((await (await f.call(configPath, { cookie: a.cookie })).json()).quota.used, 250);
  } finally { globalThis.fetch = original; }
});

test('signed invitation links reject tampering, expire, enforce origin checks and cannot choose a fresh group', async (t) => {
  const f = setup(), invite = await f.invite();
  const tampered = invite.token.slice(0, -1) + (invite.token.endsWith('0') ? '1' : '0');
  assert.equal((await f.call(invitePath + '/accept', { body: { token: tampered } })).status, 403);
  assert.equal((await f.call(invitePath + '/accept', { body: { token: invite.token }, headers: { Origin: 'https://evil.test' } })).status, 403);
  assert.equal((await f.call(invitePath, { body: { ownerName: 'Someone', email: 'someone@example.org', group: 'attacker-group' } })).status, 400);
  assert.equal((await f.call(invitePath, { body: { ownerName: 'Someone', email: 'someone@example.org', url: 'https://evil.test' } })).status, 400);
  t.mock.method(Date, 'now', () => (invite.data.invitation.expiresAt + 1) * 1000);
  assert.equal((await f.call(invitePath + '/accept', { body: { token: invite.token } })).status, 403);
});

test('preparing invitations is paced by group, network and recipient, without depending on an email provider', async () => {
  const f = setup({ INVITATION_ACCOUNT_LIMIT: '1' });
  const first = await f.invite(), cookie = await f.join(first.token, '198.51.100.1');
  assert.equal((await f.call(invitePath, { ip: '198.51.100.1', cookie, body: { ownerName: 'Another visitor', email: 'another@example.org' } })).status, 429);
  assert.equal(f.sql.prepare("SELECT COUNT(*) n FROM rate_limits WHERE key LIKE 'invitation:account:%'").get().n, 1);
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM sqlite_master WHERE name IN (\'students\',\'memberships\')').get().n, 0);
  for (const overrides of [{ DEMO_INVITES_ENABLED: 'false' }, { INVITATION_RATE_LIMIT_SECRET: '' }, { APP_ORIGIN: 'http://insecure.test' }]) {
    const disabled = setup(overrides);
    assert.equal((await disabled.call(invitePath, { body: { ownerName: 'A person', email: 'person@example.org' } })).status, 503);
  }
});
