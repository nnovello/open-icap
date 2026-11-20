CREATE TABLE IF NOT EXISTS account_settings (
  tenant_id TEXT PRIMARY KEY NOT NULL REFERENCES tenants(id),
  ai_mode TEXT NOT NULL DEFAULT 'none' CHECK(ai_mode IN ('full','safe','none')),
  external_consent INTEGER NOT NULL DEFAULT 0 CHECK(external_consent IN (0,1)),
  version INTEGER NOT NULL DEFAULT 1 CHECK(version>0),
  mutation_id TEXT NOT NULL,
  updated_by TEXT NOT NULL REFERENCES memberships(id),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(ai_mode!='full' OR external_consent=1)
);
