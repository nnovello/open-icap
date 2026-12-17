CREATE TABLE record_amendments (
  id TEXT PRIMARY KEY NOT NULL,
  tenant_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  note TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(tenant_id,student_id) REFERENCES students(tenant_id,id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX amendments_student_idx ON record_amendments(tenant_id,student_id,created_at);
--> statement-breakpoint
CREATE TABLE service_lifecycle (
  tenant_id TEXT PRIMARY KEY NOT NULL REFERENCES tenants(id),
  state TEXT NOT NULL CHECK(state IN ('active','retrieval')),
  ended_at TEXT NOT NULL DEFAULT '',
  retrieval_until TEXT NOT NULL DEFAULT '',
  destruction_due TEXT NOT NULL DEFAULT '',
  authority_reference TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
