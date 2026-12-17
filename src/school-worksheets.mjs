import { fail, token } from "./security.mjs";
import { schoolWorksheetBase, validateSchoolWorksheet } from "../public/school-worksheet-policy.mjs";

async function worksheetSchoolScope(db, member, requested) {
  if (!member?.tenant_id || !["district_admin", "school_admin", "staff"].includes(member.role)) {
    fail(403, "School access is required.");
  }
  const district = member.role === "district_admin";
  if (!district && requested && requested !== member.school_id) {
    fail(403, "Choose your own school.");
  }
  const schoolId = district ? requested : member.school_id;
  if (typeof schoolId !== "string" || !schoolId.trim()) fail(400, "Choose one school.");
  const scope = [member.tenant_id, schoolId];
  const school = await db.prepare("SELECT id FROM schools WHERE tenant_id=? AND id=?").bind(...scope).first();
  if (!school) fail(403, "Choose a school in your district.");
  return scope;
}

async function schoolWorksheetSnapshot(db, scope) {
  const versions = await db.prepare(`SELECT id,version,payload,hidden FROM school_worksheet_versions
      WHERE tenant_id=? AND school_id=? ORDER BY id,version DESC`).bind(...scope).all();
  const visibility = await db.prepare(`SELECT base_id FROM school_worksheet_visibility
      WHERE tenant_id=? AND school_id=? AND hidden=1 ORDER BY base_id`).bind(...scope).all();
  return {
    schoolId: scope[1],
    versions: versions.results.map(row => ({
      ...JSON.parse(row.payload), id: row.id, version: row.version, hidden: Boolean(row.hidden),
    })),
    hiddenBases: visibility.results.map(row => row.base_id),
  };
}

export async function listSchoolWorksheets(db, member, schoolId) {
  return schoolWorksheetSnapshot(db, await worksheetSchoolScope(db, member, schoolId));
}

export async function writeSchoolWorksheet(db, member, body) {
  if (!["school_admin", "district_admin"].includes(member?.role)) {
    fail(403, "A school or district administrator must manage the worksheet library.");
  }
  const action = body?.action;
  if (!["save", "hide", "show"].includes(action)) fail(400, "Choose a worksheet action.");
  const scope = await worksheetSchoolScope(db, member, body.schoolId);
  const audit = (description, condition = "", ...params) => db.prepare(
    `INSERT INTO audit_events(id,tenant_id,school_id,actor_id,actor,action)
      SELECT ?,?,?,?,?,? ${condition}`
  ).bind(token(), ...scope, member.id, member.name, description, ...params);
  if (body.id != null && typeof body.id !== "string") fail(400, "Invalid worksheet identifier.");
  if (!body.id && action !== "save") {
    try { schoolWorksheetBase(body.baseId); } catch (error) { fail(400, error.message); }
    await db.batch([
      db.prepare(`INSERT INTO school_worksheet_visibility(tenant_id,school_id,base_id,hidden) VALUES(?,?,?,?)
        ON CONFLICT(tenant_id,school_id,base_id) DO UPDATE SET hidden=excluded.hidden`)
        .bind(...scope, body.baseId, Number(action === "hide")),
      audit(action === "hide" ? "Catalog worksheet hidden" : "Catalog worksheet restored"),
    ]);
    return schoolWorksheetSnapshot(db, scope);
  }

  const id = body.id || crypto.randomUUID();
  const old = body.id ? await db.prepare(`SELECT version,payload,hidden FROM school_worksheet_versions
      WHERE tenant_id=? AND school_id=? AND id=? ORDER BY version DESC LIMIT 1`).bind(...scope, id).first() : null;
  if (body.id && !old) fail(404, "Worksheet unavailable in this school.");
  const conflict = "The worksheet changed. Refresh the library before saving.";
  if (old && old.version !== body.version) fail(409, conflict);
  if (!old && body.version != null && body.version !== 0) fail(400, "Create a new worksheet without a prior version.");
  let payload = old?.payload;
  if (action === "save") {
    try {
      payload = JSON.stringify(validateSchoolWorksheet(body, old ? JSON.parse(old.payload) : null));
    } catch (error) { fail(400, error.message); }
  }
  const hidden = action === "save" ? (old?.hidden ?? 0) : Number(action === "hide");
  const version = (old?.version ?? 0) + 1;
  const mutation = token();
  const description = { save: "School worksheet saved", hide: "School worksheet hidden", show: "School worksheet restored" }[action];
  // Two concurrent editors may read the same prior version. The primary key
  // elects one writer, and only the winning mutation may produce an audit row.
  const [write] = await db.batch([
    db.prepare(`INSERT INTO school_worksheet_versions(tenant_id,school_id,id,version,payload,hidden,mutation_id)
      VALUES(?,?,?,?,?,?,?) ON CONFLICT(tenant_id,school_id,id,version) DO NOTHING`)
      .bind(...scope, id, version, payload, hidden, mutation),
    audit(description, `WHERE EXISTS (SELECT 1 FROM school_worksheet_versions
      WHERE tenant_id=? AND school_id=? AND id=? AND version=? AND mutation_id=?)`, ...scope, id, version, mutation),
  ]);
  if (write.meta.changes !== 1) fail(409, conflict);
  return { ...(await schoolWorksheetSnapshot(db, scope)), id, version };
}
