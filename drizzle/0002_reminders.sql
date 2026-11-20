CREATE TABLE IF NOT EXISTS reminder_settings (
  tenant_id TEXT PRIMARY KEY NOT NULL REFERENCES tenants(id),
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  version INTEGER NOT NULL DEFAULT 1 CHECK(version>0),
  mutation_id TEXT NOT NULL,
  updated_by TEXT NOT NULL REFERENCES memberships(id),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS reminder_deliveries (
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  recipient_hash TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('digest','critical')),
  period TEXT NOT NULL,
  message TEXT NOT NULL CHECK(json_valid(message)),
  created_at INTEGER NOT NULL,
  sent_at INTEGER,
  lease_until INTEGER NOT NULL DEFAULT 0,
  lease_token TEXT,
  PRIMARY KEY(tenant_id,recipient_hash,kind,period)
);
