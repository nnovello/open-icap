import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import worker from "../src/worker.mjs";
import { D1Adapter } from "./d1-adapter.mjs";
import { hash, now } from "../src/security.mjs";
import { LICENSE_TRUSTED_KEYS } from "../src/license-keys.mjs";
import { verifyDistrictReceipt, receiptEncode } from "../src/district-license.mjs";
import { DISTRICT_TERMS_HASH } from "../src/license-policy.mjs";
import { emptyStudent } from "../public/model.mjs";
const origin = "https://school.test";
const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
LICENSE_TRUSTED_KEYS["district-test"] = await crypto.subtle.exportKey("jwk", pair.publicKey);
async function receipt(changes = {}) {
  const claims = { schema: 1, product: "open-icap", keyId: "district-test", receiptId: crypto.randomUUID(), registrationId: crypto.randomUUID(), acceptanceId: crypto.randomUUID(), evidenceHash: "a".repeat(64), districtName: "District A", jurisdiction: "Colorado", licenseVersion: "1.0", termsHash: DISTRICT_TERMS_HASH, releases: ["0.1.0"], issuedAt: now(), ...changes };
  const payload = receiptEncode(new TextEncoder().encode(JSON.stringify(claims)));
  return { payload, signature: receiptEncode(new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, pair.privateKey, new TextEncoder().encode(payload)))) };
}
async function setup() {
  const sqlite = new DatabaseSync(":memory:"); sqlite.exec("PRAGMA foreign_keys=ON");
  for (const file of readdirSync(new URL("../drizzle/", import.meta.url)).filter((f) => f.endsWith(".sql")).sort()) sqlite.exec(readFileSync(new URL("../drizzle/" + file, import.meta.url), "utf8"));
  sqlite.exec("INSERT INTO tenants(id,name,edition) VALUES('a','District A','self_hosted'),('b','District B','self_hosted'); INSERT INTO schools(id,tenant_id,name) VALUES('school','a','School A'),('school','b','School B'); INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES('admin-a','a','a','Administrator A','district_admin',NULL),('admin-b','b','b','Administrator B','district_admin',NULL),('school-admin','a','school','School administrator','school_admin','school');");
  const env = { DB: new D1Adapter(sqlite), DISTRICT_LICENSE_MODE: "required", ENABLE_BOOTSTRAP: "true", BOOTSTRAP_TOKEN: "a".repeat(64), DISTRICT_LICENSE_JURISDICTION: "Colorado" };
  for (const [id, cookie] of [["admin-a", "b".repeat(64)], ["admin-b", "c".repeat(64)], ["school-admin", "d".repeat(64)]]) sqlite.prepare("INSERT INTO sessions(token_hash,membership_id,credential_hash,expires_at) VALUES(?,?,?,?)").run(await hash(cookie), id, await hash(env.BOOTSTRAP_TOKEN), now() + 3600);
  const call = (path, body, { cookie = "b".repeat(64), method = body ? "PUT" : "GET", headers = {} } = {}) => worker.fetch(new Request(origin + path, { method, headers: { Origin: origin, Cookie: "__Host-icap=" + cookie, ...(body ? { "Content-Type": "application/json" } : {}), ...headers }, ...(body ? { body: JSON.stringify(body) } : {}) }), env);
  return { sqlite, env, call };
}
test("signed receipt validation rejects tampering, wrong product, terms, release, district and unknown keys without network access", async () => {
  const valid = await receipt();
  assert.equal((await verifyDistrictReceipt(valid, { districtName: " District A ", termsHash: DISTRICT_TERMS_HASH })).districtName, "District A");
  const original = globalThis.fetch; globalThis.fetch = () => { throw Error("Receipt verification must be offline"); };
  try { await verifyDistrictReceipt(valid); } finally { globalThis.fetch = original; }
  const altered = { ...valid, payload: receiptEncode(new TextEncoder().encode(JSON.stringify({ ...JSON.parse(new TextDecoder().decode(Buffer.from(valid.payload, "base64url"))), districtName: "District B" }))) };
  await assert.rejects(() => verifyDistrictReceipt(altered), /signature/);
  for (const change of [{ product: "other" }, { keyId: "unknown" }, { releases: ["9.0.0"] }, { licenseVersion: "old" }, { issuedAt: now() + 86400 }]) await assert.rejects(() => receipt(change).then((value) => verifyDistrictReceipt(value)));
  await assert.rejects(() => verifyDistrictReceipt(valid, { districtName: "District B" }), /different district/);
  await assert.rejects(() => verifyDistrictReceipt(valid, { termsHash: "0".repeat(64) }), /different license terms/);
});
test("district administrators import only their own signed receipts, with scoped immutable storage and idempotent audit", async () => {
  const f = await setup(), valid = await receipt();
  assert.equal((await f.call("/api/district-license", { receipt: valid }, { cookie: "" })).status, 401);
  assert.equal((await f.call("/api/district-license", { receipt: valid }, { cookie: "d".repeat(64) })).status, 403);
  assert.equal((await f.call("/api/district-license", { receipt: valid, tenantId: "b" })).status, 400);
  assert.equal((await f.call("/api/district-license", { receipt: valid }, { cookie: "c".repeat(64) })).status, 400);
  assert.equal((await f.call("/api/district-license", { receipt: valid }, { headers: { Origin: "https://elsewhere.test" } })).status, 403);
  const installed = await f.call("/api/district-license", { receipt: valid }); assert.equal(installed.status, 200, await installed.clone().text());
  assert.equal((await installed.json()).installed, true);
  assert.equal((await f.call("/api/district-license", { receipt: valid })).status, 200);
  assert.equal(f.sqlite.prepare("SELECT COUNT(*) n FROM district_license_receipts").get().n, 1);
  assert.equal(f.sqlite.prepare("SELECT COUNT(*) n FROM audit_events WHERE action='District license receipt installed'").get().n, 1);
  assert.equal((await (await f.call("/api/district-license", undefined, { cookie: "c".repeat(64) })).json()).installed, false);
  assert.throws(() => f.sqlite.exec("UPDATE district_license_receipts SET district_name='District B'"), /append only/);
});
test("configured registration and jurisdiction prevent using another district's receipt even with the same displayed name", async () => {
  const f = await setup(), expected = crypto.randomUUID(); f.env.DISTRICT_LICENSE_REGISTRATION_ID = expected;
  assert.equal((await f.call("/api/district-license", { receipt: await receipt() })).status, 400);
  assert.equal((await f.call("/api/district-license", { receipt: await receipt({ registrationId: expected, jurisdiction: "Other state" }) })).status, 400);
  assert.equal((await f.call("/api/district-license", { receipt: await receipt({ registrationId: expected }) })).status, 200);
});
test("production setup blocks ordinary operations until licensed while scoped recovery and privacy controls remain available", async () => {
  const f = await setup();
  const student = emptyStudent({ id: "shared", name: "Private Student", school: "School A", owner: "Administrator A", grade: 10 });
  f.sqlite.prepare("INSERT INTO students(id,tenant_id,school_id,payload,mutation_id) VALUES('shared','a','school',?,'seed')").run(JSON.stringify(student));
  f.sqlite.prepare("INSERT INTO students(id,tenant_id,school_id,payload,mutation_id) VALUES('shared','b','school',?,'seed')").run(JSON.stringify({ ...student, name: "Other District Student", school: "School B" }));
  assert.equal((await f.call("/api/students")).status, 403);
  const bootstrap = await (await f.call("/api/bootstrap")).json(); assert.equal(bootstrap.entitled, false);
  const recovery = await f.call("/api/recovery"); assert.equal(recovery.status, 200); assert.ok(!(await recovery.text()).includes("Other District Student"));
  assert.equal((await f.call("/api/holds/shared", { action: "place", reason: "Active privacy review" }, { method: "POST" })).status, 200);
  assert.equal((await f.call("/api/district-license", { receipt: await receipt() })).status, 200);
  assert.equal((await f.call("/api/students")).status, 200);
});
