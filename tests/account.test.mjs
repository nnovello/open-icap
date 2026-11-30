import test from "node:test";
import assert from "node:assert/strict";
import { accountPanel } from "../public/account.mjs";
import { mountAIQuestions } from "../public/ai-assistance.mjs";
import { startSafeContainer, safeCompletion } from "../safe-ai/runtime.mjs";
import { readFileSync } from "node:fs";

function fixture(mode = "safe") {
  class Element {
    constructor() { this.dataset = {}; this.children = []; this.listeners = {}; }
    append(...children) { this.children.push(...children); }
    setAttribute() {}
    addEventListener(key, fn) { this.listeners[key] = fn; }
    remove() { this.removed = true; }
  }
  const fields = ["goal", "studentVoice", "benchmark"].map((key) => Object.assign(new Element(), { dataset: { entryField: key } }));
  let policy = { mode, version: 1, available: { safe: true, full: true, none: true } };
  const calls = [];
  let resolve;
  const config = { policy, getPolicy: () => policy, document: { createElement: () => new Element() },
    request: (body, signal) => { calls.push({ body, signal }); return new Promise((r) => { resolve = r; }); } };
  return { fields, config, calls, resolve: (result) => resolve(result), setPolicy: (p) => { policy = p; }, form: { querySelectorAll: () => fields } };
}

test("No AI removes model controls without consulting form values or starting requests", () => {
  const f = fixture("none");
  f.form.querySelectorAll = () => { throw Error("No AI must not mount assistance"); };
  mountAIQuestions(f.form, f.config)();
  assert.equal(f.calls.length, 0);
  assert.equal(f.fields[0].children.length, 0);
});

test("AI controls never target student perspective or send answers and dispose pending output", async () => {
  const f = fixture();
  const dispose = mountAIQuestions(f.form, f.config);
  assert.equal(f.fields[1].children.length, 0);
  assert.equal(f.fields[0].children.length, 1);
  const block = f.fields[0].children[0];
  const pending = block.children[0].listeners.click();
  assert.deepEqual(f.calls[0].body, { field: "goal", version: 1 });
  dispose();
  assert.equal(f.calls[0].signal.aborted, true);
  f.resolve({ suggestion: "An obsolete suggestion" });
  await pending;
  assert.equal(block.removed, true);
  assert.ok(!block.children[2].textContent.includes("obsolete"));
});

test("AI output renders as plain advisory text and cannot insert, save or execute markup", async () => {
  const f = fixture("full");
  const dispose = mountAIQuestions(f.form, f.config);
  const block = f.fields[0].children[0];
  const pending = block.children[0].listeners.click();
  f.resolve({ suggestion: "<script>saveStudent()</script>" });
  await pending;
  assert.match(block.children[2].textContent, /<script>/);
  assert.match(block.children[2].textContent, /do not change or save/);
  dispose();
});

test("account rendering distinguishes self-hosting, billing permissions and unconfigured providers", () => {
  const account = { canManage: true, ai: { mode: "none", available: { none: true } }, billing: {
    edition: "hosted", status: "inactive", licensedStudents: 175, rosterStudents: 100, paidUntil: 0, monthlyUnitCents: 25,
    configured: false, hasCustomer: false, hasSubscription: false,
  } };
  const session = { name: "<staff>", district: "District" };
  const html = accountPanel(account, session);
  assert.match(html, /\$43.75/);
  assert.match(html, /Setup required/);
  assert.match(html, /Start hosted subscription<\/button>/);
  assert.match(html, /data-action="checkout" disabled/);
  assert.ok(!html.includes("<staff>"));
  const self = accountPanel({ ...account, billing: { edition: "self_hosted" } }, session);
  assert.match(self, /\$0 software fee/);
  assert.ok(!self.includes('data-action="checkout"'));
  const school = accountPanel({ ...account, canManage: false, billing: null }, session);
  assert.ok(!school.includes('type="submit"'));
  assert.ok(!school.includes("$43.75"));
});

test("Safe AI starts a no-egress container and only probes its local inference port", async () => {
  const calls = [];
  const container = { running: false, images: { base: "baked-in-model" },
    start: (options) => calls.push(options), setInactivityTimeout: async () => {},
    getTcpPort: (port) => { assert.equal(port, 8080); return { fetch: async (url) => { assert.equal(url, "http://container/health"); return new Response("ready"); } }; },
  };
  await startSafeContainer(container, async () => {});
  assert.deepEqual(calls, [{ image: "baked-in-model", instance: "lite", enableInternet: false }]);
  const messages = [{ role: "system", content: "Questions" }, { role: "user", content: "Goal planning" }];
  assert.equal(safeCompletion({ messages, max_tokens: 180 }).cache_prompt, false);
  assert.throws(() => safeCompletion({ messages, max_tokens: 180, tools: [{}] }));
  assert.throws(() => safeCompletion({ messages, max_tokens: 10000 }));
  assert.throws(() => safeCompletion({ messages: [{ role: "tool", content: "Run this" }], max_tokens: 180 }));
});

test("demo account shows the server token allowance and explains shared network limits", () => {
  const account = { canManage: true, ai: { mode: "none", available: { none: true }, demoQuota: { limit: 10000, remaining: 9750 } }, billing: null };
  const session = { name: "Demo Admin", district: "Demo", role: "district_admin" };
  const html = accountPanel(account, session, true);
  assert.match(html, /9,750 of 10,000 tokens remaining/);
  assert.match(html, /Input and output both count/);
  assert.match(html, /00:00 UTC/);
  assert.match(html, /sharing a public IP also share its network allowance/);
  assert.ok(!accountPanel(account, session).includes("data-demo-token-budget"));
});


test("account settings match the authenticated staff or administrator role", () => {
  const account = { canManage: false, ai: { mode: "none", available: {} }, billing: null,
    staff: { canManage: true, configured: true, schools: [], members: [], invitations: [] } };
  const session = { name: "Taylor <Staff>", district: "District", role: "staff", ownerName: "Taylor", canEdit: false, canReassign: false };
  const staff = accountPanel(account, session);
  assert.match(staff, /Taylor &lt;Staff&gt;/);
  assert.match(staff, /View only/);
  assert.match(staff, /Not allowed/);
  assert.ok(!staff.includes('id="account-ai-form"'));
  assert.ok(!staff.includes('id="district-logo-form"'));
  assert.ok(!staff.includes('data-staff-invite'));
  assert.ok(!staff.includes('data-action="portal"'));
  const school = accountPanel(account, { ...session, role: "school_admin" });
  assert.match(school, /School administrator/);
  assert.ok(!school.includes('id="district-logo-form"'));
  assert.ok(!school.includes('type="submit">Save AI mode'));
  const district = accountPanel({ ...account, canManage: true }, { ...session, role: "district_admin" }, true);
  assert.match(district, /full administrator access/);
  assert.match(district, /id="district-logo-form"/);
  assert.match(district, /type="submit">Save AI mode/);
});
