import { fail, token } from "./security.mjs";
import { isCustomWorksheetRef, schoolWorksheetBase, schoolWorksheetPermissions, validateSchoolWorksheet } from "../public/school-worksheet-policy.mjs";

async function worksheetSchoolContext(db, member, requested) {
  if (!member?.tenant_id || !["district_admin", "school_admin", "staff"].includes(member.role) ||
      (member.role === "staff" && !member.id)) {
    fail(403, "School access is required.");
  }
  const district = member.role === "district_admin";
  if (!district && requested && requested !== member.school_id) {
    fail(403, "Choose your own school.");
  }
  const schoolId = district ? requested : member.school_id;
  if (typeof schoolId !== "string" || !schoolId.trim()) fail(400, "Choose one school.");
  const keys = [member.tenant_id, schoolId];
  const row = await db.prepare(`SELECT w.school_can_manage,w.educators_can_customize,w.educators_can_assign,w.version
      FROM schools s LEFT JOIN school_worksheet_settings w ON w.tenant_id=s.tenant_id AND w.school_id=s.id
      WHERE s.tenant_id=? AND s.id=?`).bind(...keys).first();
  if (!row) fail(403, "Choose a school in your district.");
  const settings = {
    schoolCanManage: Boolean(row.school_can_manage ?? 1),
    educatorsCanCustomize: Boolean(row.educators_can_customize),
    educatorsCanAssign: Boolean(row.educators_can_assign ?? 1),
    version: row.version ?? 0,
  };
  return { keys, settings, permissions: schoolWorksheetPermissions(member, settings) };
}

export async function worksheetPermissionsForSchool(db, member, schoolId) {
  return (await worksheetSchoolContext(db, member, schoolId)).permissions;
}

// Only these server-defined partitions can be queried. Personal templates
// follow an authenticated membership, never a caller-supplied owner or name.
function worksheetCollections(member, schoolId, includePersonal) {
  const collection = (scope, columns, args) => ({
    scope, table: `${scope}_worksheet_versions`, columns, args,
    where: columns.map(col => col + "=?").join(" AND "),
  });
  const result = [collection("district", ["tenant_id"], [member.tenant_id])];
  if (schoolId) {
    result.push(collection("school", ["tenant_id", "school_id"], [member.tenant_id, schoolId]));
    if (includePersonal) {
      result.push(collection("personal", ["tenant_id", "school_id", "membership_id"],
        [member.tenant_id, schoolId, member.id]));
    }
  }
  return result;
}

function worksheetVersions(db, collections, filter = "", params = [], order = "ORDER BY id,version DESC") {
  const query = collections.map(c => `SELECT '${c.scope}' AS scope,id,version,payload,hidden
    FROM ${c.table} WHERE ${c.where} ${filter}`).join(" UNION ALL ");
  return db.prepare(query + " " + order).bind(...collections.flatMap(c => [...c.args, ...params]));
}

function worksheetRevision(row) {
  return { ...JSON.parse(row.payload), id: row.id, version: row.version, scope: row.scope };
}

export async function listSchoolWorksheets(db, member, schoolId) {
  const { keys, settings, permissions } = await worksheetSchoolContext(db, member, schoolId);
  const versions = await worksheetVersions(db, worksheetCollections(member, keys[1], permissions.personal)).all();
  const visibility = await db.prepare(`SELECT base_id FROM school_worksheet_visibility
      WHERE tenant_id=? AND school_id=? AND hidden=1 ORDER BY base_id`).bind(...keys).all();
  return {
    schoolId: keys[1], settings, permissions,
    versions: versions.results.map(row => ({ ...worksheetRevision(row), hidden: Boolean(row.hidden) })),
    hiddenBases: visibility.results.map(row => row.base_id),
  };
}

// Only a trusted caller verifying an existing schedule may request history.
// Never accept a template payload or scope supplied on a portfolio record.
export async function resolveWorksheetRevision(db, member, schoolId, resourceId, resourceVersion,
    { allowHistorical = false, assign = false, scheduled = false } = {}) {
  if (!isCustomWorksheetRef(resourceId, resourceVersion)) fail(400, "Choose a versioned worksheet.");
  let includePersonal = false;
  if (schoolId === "" || schoolId == null) {
    if (!scheduled) fail(400, "Choose one school.");
    if (!member?.tenant_id || member.role !== "district_admin") fail(403, "District access is required.");
  } else {
    const context = await worksheetSchoolContext(db, member, schoolId);
    schoolId = context.keys[1];
    includePersonal = !scheduled && context.permissions.personal;
    if (assign && !context.permissions.assign) fail(403, "Worksheet assignment is disabled for this account.");
  }
  const collections = worksheetCollections(member, schoolId, includePersonal);
  const id = resourceId.slice("custom-".length);
  const version = Number(resourceVersion);
  const row = await worksheetVersions(db, collections, allowHistorical ? "AND id=? AND version=?" : "AND id=?",
    allowHistorical ? [id, version] : [id], "ORDER BY version DESC LIMIT 1").first();
  if (!row) fail(404, "Worksheet unavailable in this library.");
  if (row.hidden || row.version !== version) fail(409, "Choose a current, visible worksheet.");
  return worksheetRevision(row);
}

function worksheetSettingsWrite(db, body, { keys, settings, permissions }) {
  if (!permissions.school) fail(403, "You cannot change this school's worksheet permissions.");
  const patch = body.settings;
  const fields = ["schoolCanManage", "educatorsCanCustomize", "educatorsCanAssign"];
  if (!patch || typeof patch !== "object" || Array.isArray(patch) ||
      !fields.some(key => Object.hasOwn(patch, key)) ||
      Object.keys(patch).some(key => key !== "version" && (!fields.includes(key) || typeof patch[key] !== "boolean"))) {
    fail(400, "Provide worksheet permissions as true or false.");
  }
  const expected = body.version ?? patch.version;
  if (!Number.isSafeInteger(expected) || expected < 0) fail(400, "Provide the worksheet permissions version.");
  if (expected !== settings.version) fail(409, "Worksheet permissions changed. Refresh before saving.");
  const next = { ...settings, ...patch };
  if (!permissions.district && next.schoolCanManage !== settings.schoolCanManage) {
    fail(403, "Only district administrators can change school administration rights.");
  }
  return db.prepare(`INSERT INTO school_worksheet_settings
      (tenant_id,school_id,school_can_manage,educators_can_customize,educators_can_assign,version)
      VALUES(?,?,?,?,?,?) ON CONFLICT(tenant_id,school_id) DO UPDATE SET
      school_can_manage=excluded.school_can_manage, educators_can_customize=excluded.educators_can_customize,
      educators_can_assign=excluded.educators_can_assign, version=excluded.version WHERE version=?`)
    .bind(...keys, ...fields.map(key => Number(next[key])), expected + 1, expected);
}

export async function writeSchoolWorksheet(db, member, body) {
  const action = body?.action;
  if (!["save", "hide", "show", "permissions"].includes(action)) fail(400, "Choose a worksheet action.");
  const context = await worksheetSchoolContext(db, member, body.schoolId);
  const { keys, permissions, settings } = context;
  const commit = async (statement, description, districtWide = false) => {
    // Only a successful write may produce an audit entry, even for competing
    // requests that both read the same prior version.
    const [write] = await db.batch([
      statement,
      db.prepare(`INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action)
        SELECT ?,?,?,?,?,? WHERE changes()=1`)
        .bind(token(), keys[0], districtWide ? null : keys[1], member.id, member.name, description),
    ]);
    if (write.meta.changes !== 1) fail(409, "The worksheet or permissions changed. Refresh before saving.");
    return listSchoolWorksheets(db, member, keys[1]);
  };
  if (action === "permissions") {
    return commit(worksheetSettingsWrite(db, body, context), "School worksheet permissions updated");
  }

  const scope = body.scope ?? "school";
  if (!["school", "district", "personal"].includes(scope)) fail(400, "Choose a worksheet library.");
  if (!permissions[scope]) fail(403, "You cannot manage this worksheet library.");
  if (body.id != null && typeof body.id !== "string") fail(400, "Invalid worksheet identifier.");

  // An administrator may revoke a grant between the read and the write.
  // Require the policy version that authorized this operation at commit.
  const guard = permissions.district ? "1" :
    "COALESCE((SELECT version FROM school_worksheet_settings WHERE tenant_id=? AND school_id=?),0)=?";
  const guardArgs = permissions.district ? [] : [...keys, settings.version];
  if (!body.id && action !== "save") {
    if (scope !== "school") fail(403, "Catalog visibility is managed for one school.");
    try { schoolWorksheetBase(body.baseId); } catch (error) { fail(400, error.message); }
    return commit(
      db.prepare(`INSERT INTO school_worksheet_visibility(tenant_id,school_id,base_id,hidden)
        SELECT ?,?,?,? WHERE ${guard}
        ON CONFLICT(tenant_id,school_id,base_id) DO UPDATE SET hidden=excluded.hidden`)
        .bind(...keys, body.baseId, Number(action === "hide"), ...guardArgs),
      action === "hide" ? "Catalog worksheet hidden" : "Catalog worksheet restored",
    );
  }

  const collection = worksheetCollections(member, keys[1], permissions.personal).find(c => c.scope === scope);
  const id = body.id || crypto.randomUUID();
  const old = body.id ? await worksheetVersions(db, [collection], "AND id=?", [id], "ORDER BY version DESC LIMIT 1").first() : null;
  if (body.id && !old) fail(404, "Worksheet unavailable in this library.");
  if (old && old.version !== body.version) fail(409, "The worksheet changed. Refresh the library before saving.");
  if (!old && body.version != null && body.version !== 0) fail(400, "Create a new worksheet without a prior version.");
  let payload = old?.payload;
  if (action === "save") {
    try {
      payload = JSON.stringify(validateSchoolWorksheet(body, old ? JSON.parse(old.payload) : null));
    } catch (error) { fail(400, error.message); }
  }
  const hidden = action === "save" ? (old?.hidden ?? 0) : Number(action === "hide");
  const version = (old?.version ?? 0) + 1;
  const label = { district: "District", school: "School", personal: "Personal" }[scope];
  const verb = { save: "saved", hide: "hidden", show: "restored" }[action];
  const { table, columns, args } = collection;
  const result = await commit(
    db.prepare(`INSERT INTO ${table}(${columns.join(",")},id,version,payload,hidden,mutation_id)
      SELECT ${columns.map(() => "?").join(",")},?,?,?,?,? WHERE ${guard}
      ON CONFLICT(${columns.join(",")},id,version) DO NOTHING`)
      .bind(...args, id, version, payload, hidden, token(), ...guardArgs),
    `${label} worksheet ${verb}`, scope === "district",
  );
  return { ...result, id, version };
}
