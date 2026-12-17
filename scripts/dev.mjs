import http from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { D1Adapter } from "../tests/d1-adapter.mjs";
import { token } from "../src/security.mjs";
// Local development uses SQLite through a D1-compatible test adapter. Cloudflare
// deployment uses the real binding. Loopback only; never expose this server.
const root = path.resolve(import.meta.dirname, "..");
const port = Number(process.env.ICAP_DEV_PORT || 8787);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error("Invalid ICAP_DEV_PORT.");
const sqlite = new DatabaseSync(path.join(root, ".local-dev.sqlite"));
sqlite.exec("PRAGMA foreign_keys=ON");
if (
  !sqlite.prepare("SELECT name FROM sqlite_master WHERE name='tenants'").get()
)
  sqlite.exec(
    readFileSync(path.join(root, "drizzle/0000_initial.sql"), "utf8"),
  );
sqlite.exec(readFileSync(path.join(root, "drizzle/0001_account_settings.sql"), "utf8"));
sqlite.exec(readFileSync(path.join(root, "drizzle/0002_reminders.sql"), "utf8"));
sqlite.exec(readFileSync(path.join(root, "drizzle/0003_evidence_documents.sql"), "utf8"));
sqlite.exec(readFileSync(path.join(root, "drizzle/0004_district_branding.sql"), "utf8"));
sqlite.exec(readFileSync(path.join(root, "drizzle/0005_staff_access.sql"), "utf8"));
sqlite
  .prepare(
    "INSERT OR IGNORE INTO tenants(id,name,edition) VALUES('local-district','Local school district','self_hosted')",
  )
  .run();
sqlite
  .prepare(
    "INSERT OR IGNORE INTO schools(id,tenant_id,name) VALUES('local-school','local-district','Local high school')",
  )
  .run();
sqlite
  .prepare(
    "INSERT OR IGNORE INTO memberships(id,tenant_id,subject,name,role) VALUES('local-admin','local-district','bootstrap:local','Local administrator','district_admin')",
  )
  .run();
sqlite.exec(readFileSync(path.join(root, "drizzle/0006_district_license.sql"), "utf8"));
if (!sqlite.prepare("PRAGMA table_info(staff_access)").all().some((column) => column.name === "role"))
  sqlite.exec(readFileSync(path.join(root, "drizzle/0007_school_admin_roles.sql"), "utf8"));
if (!sqlite.prepare("SELECT name FROM sqlite_master WHERE name='record_amendments'").get())
  sqlite.exec(readFileSync(path.join(root, "drizzle/0008_privacy_operations.sql"), "utf8"));
if (!sqlite.prepare("PRAGMA table_info(privacy_requests)").all().some((column) => column.name === "workflow"))
  sqlite.exec(readFileSync(path.join(root, "drizzle/0009_privacy_request_workflow.sql"), "utf8"));
if (!sqlite.prepare("SELECT name FROM sqlite_master WHERE name='scheduled_tasks'").get())
  sqlite.exec(readFileSync(path.join(root, "drizzle/0010_scheduled_tasks.sql"), "utf8"));
if (!sqlite.prepare("SELECT name FROM sqlite_master WHERE name='school_worksheet_versions'").get())
  sqlite.exec(readFileSync(path.join(root, "drizzle/0011_school_worksheets.sql"), "utf8"));
if (!sqlite.prepare("SELECT name FROM sqlite_master WHERE name='school_worksheet_settings'").get())
  sqlite.exec(readFileSync(path.join(root, "drizzle/0012_worksheet_permissions.sql"), "utf8"));
let key;
const keyPath = path.join(root, ".dev-access-key");
if (existsSync(keyPath)) key = readFileSync(keyPath, "utf8").trim();
else {
  key = token();
  const { writeFileSync } = await import("node:fs");
  writeFileSync(keyPath, key + "\n", { mode: 0o600 });
}
const env = {
  DB: new D1Adapter(sqlite),
  ENABLE_BOOTSTRAP: "true",
  DISTRICT_LICENSE_MODE: "evaluation",
  BOOTSTRAP_TOKEN: key,
  BOOTSTRAP_MEMBERSHIP_ID: "local-admin",
};
const { default: worker } = await import(
  pathToFileURL(path.join(root, "dist/server/index.js")).href +
    "?dev=" +
    Date.now()
);
const server = http.createServer(async (req, res) => {
  try {
    const u = `http://127.0.0.1:${port}` + req.url;
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const data = Buffer.concat(chunks);
    const headers = new Headers(req.headers);
    if (headers.has("cookie"))
      headers.set(
        "Cookie",
        headers.get("Cookie").replace(/(?:^|;\s*)icap_dev=/g, "__Host-icap="),
      );
    const request = new Request(u, {
      method: req.method,
      headers,
      body: ["GET", "HEAD"].includes(req.method) ? undefined : data,
    });
    const r = await worker.fetch(request, env);
    const h = Object.fromEntries(r.headers);
    if (h["set-cookie"])
      h["set-cookie"] = h["set-cookie"]
        .replace("__Host-icap=", "icap_dev=")
        .replace("; Secure", "");
    res.writeHead(r.status, h);
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch {
    res.writeHead(500);
    res.end("Local development request failed.");
  }
});
server.listen(port, "127.0.0.1", () =>
  console.log(
    `Local: http://127.0.0.1:${port}\nOperator key is in .dev-access-key (local development only).`,
  ),
);
