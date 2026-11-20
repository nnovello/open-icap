import { fail, bodyJson, hash, token } from "./security.mjs";
import { verifyDistrictReceipt } from "./district-license.mjs";
import { DISTRICT_TERMS_HASH } from "./license-policy.mjs";
const licenseQuery = (db, sql, ...args) => db.prepare(sql).bind(...args);
export function licenseRegistrationURL(env) {
  try {
    const u = new URL(env.LICENSE_REGISTRATION_URL || "https://open-icap-advocate-licensing.nnovello.chatgpt.site/register");
    return u.protocol === "https:" && !u.username && !u.password ? u.href : null;
  } catch { return null; }
}
export async function districtLicenseSummary(db, tenant, env) {
  const required = env.DISTRICT_LICENSE_MODE === "required";
  // Existing evaluation deployments remain usable. Production manifests and
  // deployment guidance explicitly require the district license mode.
  if (!required) return { required: false, installed: false, mode: "evaluation", registrationUrl: licenseRegistrationURL(env) };
  const row = await licenseQuery(db, "SELECT receipt_id,registration_id,district_name,jurisdiction,license_version,installed_at FROM district_license_receipts WHERE tenant_id=? ORDER BY installed_at DESC,receipt_id DESC LIMIT 1", tenant.id).first();
  return { required: true, installed: Boolean(row), mode: "district", registrationUrl: licenseRegistrationURL(env), ...(row ? { receiptId: row.receipt_id, registrationId: row.registration_id, districtName: row.district_name, jurisdiction: row.jurisdiction, licenseVersion: row.license_version, installedAt: row.installed_at } : {}) };
}
export async function districtLicensePermitted(db, tenant, env) {
  const status = await districtLicenseSummary(db, tenant, env);
  return !status.required || status.installed;
}
export async function requireDistrictLicense(db, tenant, env) {
  const status = await districtLicenseSummary(db, tenant, env);
  if (status.required && !status.installed) fail(403, "Register your district license and import its receipt before production use. Account settings and record retrieval remain available.");
}
export async function installDistrictLicense(req, db, member, tenant, env) {
  if (member.role !== "district_admin") fail(403, "Only a district administrator may install a district license receipt.");
  const data = await bodyJson(req);
  if (Object.keys(data).some((key) => key !== "receipt")) fail(400, "Submit only the license receipt. The authenticated district determines its installation scope.");
  let claims;
  try {
    claims = await verifyDistrictReceipt(data.receipt, { districtName: tenant.name, termsHash: DISTRICT_TERMS_HASH,
      ...(env.DISTRICT_LICENSE_REGISTRATION_ID ? { registrationId: env.DISTRICT_LICENSE_REGISTRATION_ID } : {}),
      ...(env.DISTRICT_LICENSE_JURISDICTION ? { jurisdiction: env.DISTRICT_LICENSE_JURISDICTION } : {}),
    });
  } catch (error) { fail(400, error.message || "Invalid district license receipt."); }
  const previous = await licenseQuery(db, "SELECT registration_id FROM district_license_receipts WHERE tenant_id=? LIMIT 1", tenant.id).first();
  if (previous && previous.registration_id !== claims.registrationId) fail(409, "This installation is already associated with a different district registration. Contact the installation operator.");
  const receipt = typeof data.receipt === "string" ? JSON.parse(data.receipt) : data.receipt;
  const mutation = token();
  await db.batch([
    licenseQuery(db, "INSERT OR IGNORE INTO district_license_receipts(tenant_id,receipt_id,registration_id,district_name,jurisdiction,license_version,terms_hash,receipt,installed_by,mutation_id) VALUES(?,?,?,?,?,?,?,?,?,?)", tenant.id, claims.receiptId, claims.registrationId, claims.districtName, claims.jurisdiction, claims.licenseVersion, claims.termsHash, JSON.stringify(receipt), member.id, mutation),
    licenseQuery(db, "INSERT INTO audit_events(id,tenant_id,actor_id,actor,action) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM district_license_receipts WHERE tenant_id=? AND receipt_id=? AND mutation_id=?)", token(), tenant.id, member.id, member.name, "District license receipt installed", tenant.id, claims.receiptId, mutation),
  ]);
  return districtLicenseSummary(db, tenant, { ...env, DISTRICT_LICENSE_MODE: "required" });
}
