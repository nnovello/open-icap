-- Each revision is a complete, immutable snapshot of a blank print template.
-- A late return can still be matched after the school updates or hides it.
CREATE TABLE school_worksheet_versions (
  tenant_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK(version > 0),
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  hidden INTEGER NOT NULL CHECK(hidden IN (0,1)),
  mutation_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(tenant_id,school_id,id,version),
  FOREIGN KEY(tenant_id,school_id) REFERENCES schools(tenant_id,id)
);
--> statement-breakpoint
CREATE TABLE school_worksheet_visibility (
  tenant_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  base_id TEXT NOT NULL,
  hidden INTEGER NOT NULL CHECK(hidden IN (0,1)),
  PRIMARY KEY(tenant_id,school_id,base_id),
  FOREIGN KEY(tenant_id,school_id) REFERENCES schools(tenant_id,id)
);
