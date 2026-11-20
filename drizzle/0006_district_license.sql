CREATE TABLE IF NOT EXISTS district_license_receipts (tenant_id TEXT NOT NULL REFERENCES tenants(id), receipt_id TEXT NOT NULL, registration_id TEXT NOT NULL, district_name TEXT NOT NULL, jurisdiction TEXT NOT NULL, license_version TEXT NOT NULL, terms_hash TEXT NOT NULL, receipt TEXT NOT NULL CHECK(json_valid(receipt)), installed_by TEXT NOT NULL REFERENCES memberships(id), mutation_id TEXT NOT NULL, installed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(tenant_id,receipt_id), UNIQUE(receipt_id));
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS district_license_no_update BEFORE UPDATE ON district_license_receipts BEGIN SELECT RAISE(ABORT,'District license receipts are append only'); END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS district_license_no_delete BEFORE DELETE ON district_license_receipts BEGIN SELECT RAISE(ABORT,'District license receipts are append only'); END;
