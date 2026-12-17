-- A missing settings row means the school uses the defaults at version zero.
CREATE TABLE school_worksheet_settings (
  tenant_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  school_can_manage INTEGER NOT NULL DEFAULT 1 CHECK(school_can_manage IN (0,1)),
  educators_can_customize INTEGER NOT NULL DEFAULT 0 CHECK(educators_can_customize IN (0,1)),
  educators_can_assign INTEGER NOT NULL DEFAULT 1 CHECK(educators_can_assign IN (0,1)),
  version INTEGER NOT NULL CHECK(version > 0),
  PRIMARY KEY(tenant_id,school_id),
  FOREIGN KEY(tenant_id,school_id) REFERENCES schools(tenant_id,id)
);
--> statement-breakpoint
-- Keep the original school history intact. District revisions do not belong
-- to whichever school happened to be selected when the template was saved.
CREATE TABLE district_worksheet_versions (
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK(version > 0),
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  hidden INTEGER NOT NULL CHECK(hidden IN (0,1)),
  mutation_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(tenant_id,id,version)
);
--> statement-breakpoint
CREATE TABLE personal_worksheet_versions (
  tenant_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  membership_id TEXT NOT NULL REFERENCES memberships(id),
  id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK(version > 0),
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  hidden INTEGER NOT NULL CHECK(hidden IN (0,1)),
  mutation_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(tenant_id,school_id,membership_id,id,version),
  FOREIGN KEY(tenant_id,school_id) REFERENCES schools(tenant_id,id)
);
