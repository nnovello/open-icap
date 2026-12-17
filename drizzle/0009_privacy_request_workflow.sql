-- Existing statuses remain intact; verification or delivery provenance is never
-- inferred from a legacy status or free-text note.
ALTER TABLE privacy_requests ADD COLUMN workflow TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(workflow));
--> statement-breakpoint
ALTER TABLE privacy_requests ADD COLUMN version INTEGER NOT NULL DEFAULT 1;
--> statement-breakpoint
CREATE TABLE privacy_request_events (
  id TEXT PRIMARY KEY NOT NULL,
  tenant_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  request_version INTEGER NOT NULL,
  kind TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor TEXT NOT NULL,
  detail TEXT NOT NULL CHECK(json_valid(detail)),
  created_at TEXT NOT NULL,
  FOREIGN KEY(tenant_id,request_id) REFERENCES privacy_requests(tenant_id,id) ON DELETE CASCADE,
  FOREIGN KEY(tenant_id,student_id) REFERENCES students(tenant_id,id) ON DELETE CASCADE,
  UNIQUE(tenant_id,request_id,request_version)
);
--> statement-breakpoint
CREATE INDEX privacy_request_events_idx ON privacy_request_events(tenant_id,request_id,request_version);
