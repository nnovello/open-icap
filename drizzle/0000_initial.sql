CREATE TABLE tenants (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, edition TEXT NOT NULL DEFAULT 'hosted' CHECK(edition IN ('hosted','self_hosted')), stripe_customer TEXT UNIQUE, stripe_subscription TEXT UNIQUE, billing_status TEXT NOT NULL DEFAULT 'inactive', licensed_students INTEGER NOT NULL DEFAULT 0 CHECK(licensed_students>=0), paid_until INTEGER NOT NULL DEFAULT 0, billing_event_at INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE schools (id TEXT NOT NULL, tenant_id TEXT NOT NULL REFERENCES tenants(id), name TEXT NOT NULL, PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,name));
--> statement-breakpoint
CREATE TABLE memberships (id TEXT PRIMARY KEY NOT NULL, tenant_id TEXT NOT NULL REFERENCES tenants(id), subject TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('district_admin','school_admin')), school_id TEXT, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)), FOREIGN KEY(tenant_id,school_id) REFERENCES schools(tenant_id,id), CHECK(role='district_admin' OR school_id IS NOT NULL));
--> statement-breakpoint
CREATE TABLE sessions (token_hash TEXT PRIMARY KEY NOT NULL, membership_id TEXT NOT NULL REFERENCES memberships(id), credential_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE students (id TEXT NOT NULL, tenant_id TEXT NOT NULL REFERENCES tenants(id), school_id TEXT NOT NULL, payload TEXT NOT NULL CHECK(json_valid(payload)), version INTEGER NOT NULL DEFAULT 1, mutation_id TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(tenant_id,id), FOREIGN KEY(tenant_id,school_id) REFERENCES schools(tenant_id,id));
--> statement-breakpoint
CREATE TABLE student_versions (tenant_id TEXT NOT NULL, student_id TEXT NOT NULL, version INTEGER NOT NULL, payload TEXT NOT NULL CHECK(json_valid(payload)), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(tenant_id,student_id,version), FOREIGN KEY(tenant_id,student_id) REFERENCES students(tenant_id,id) ON DELETE CASCADE);
--> statement-breakpoint
CREATE TABLE audit_events (id TEXT PRIMARY KEY NOT NULL, tenant_id TEXT NOT NULL REFERENCES tenants(id), school_id TEXT, actor_id TEXT NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, student_id TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE privacy_requests (id TEXT NOT NULL, tenant_id TEXT NOT NULL, student_id TEXT NOT NULL, type TEXT NOT NULL CHECK(type IN ('Access','Correction')), received TEXT NOT NULL, due TEXT NOT NULL, requester TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('Identity review','Verified · in progress','Responded','Closed')), note TEXT NOT NULL DEFAULT '', PRIMARY KEY(tenant_id,id), FOREIGN KEY(tenant_id,student_id) REFERENCES students(tenant_id,id));
--> statement-breakpoint
CREATE TABLE disclosure_records (id TEXT PRIMARY KEY NOT NULL, tenant_id TEXT NOT NULL REFERENCES tenants(id), school_id TEXT NOT NULL, student_id TEXT NOT NULL, actor_id TEXT NOT NULL, audience TEXT NOT NULL, recipient TEXT NOT NULL, purpose TEXT NOT NULL, basis TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE retention_holds (id TEXT PRIMARY KEY NOT NULL, tenant_id TEXT NOT NULL, student_id TEXT NOT NULL, reason TEXT NOT NULL, released_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(tenant_id,student_id) REFERENCES students(tenant_id,id));
--> statement-breakpoint
CREATE TABLE deletion_tombstones (id TEXT PRIMARY KEY NOT NULL, tenant_id TEXT NOT NULL REFERENCES tenants(id), student_id TEXT NOT NULL, actor_id TEXT NOT NULL, reason TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE billing_events (id TEXT PRIMARY KEY NOT NULL, tenant_id TEXT NOT NULL REFERENCES tenants(id), created INTEGER NOT NULL, processed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE checkout_attempts (tenant_id TEXT PRIMARY KEY NOT NULL REFERENCES tenants(id), request_id TEXT NOT NULL, quantity INTEGER NOT NULL, expires_at INTEGER NOT NULL, checkout_url TEXT);
--> statement-breakpoint
CREATE TABLE rate_limits (key TEXT PRIMARY KEY NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX students_school_idx ON students(tenant_id,school_id);
--> statement-breakpoint
CREATE INDEX audit_scope_idx ON audit_events(tenant_id,school_id,created_at);
--> statement-breakpoint
CREATE INDEX privacy_student_idx ON privacy_requests(tenant_id,student_id,status);
