CREATE TABLE IF NOT EXISTS district_branding (
  tenant_id TEXT PRIMARY KEY NOT NULL REFERENCES tenants(id),
  content_type TEXT NOT NULL CHECK(content_type IN ('image/png','image/jpeg','image/webp')),
  data BLOB NOT NULL CHECK(length(data)>0 AND length(data)<=524288),
  version TEXT NOT NULL,
  updated_by TEXT NOT NULL REFERENCES memberships(id),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
