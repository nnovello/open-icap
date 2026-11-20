-- Staff grants supplement school-scoped memberships. Authentication resolves
-- these grants to the effective staff role before any authorization check.
CREATE TABLE IF NOT EXISTS staff_access (
  membership_id TEXT PRIMARY KEY NOT NULL REFERENCES memberships(id),
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  school_id TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  email TEXT NOT NULL,
  can_edit INTEGER NOT NULL CHECK(can_edit IN (0,1)),
  can_reassign INTEGER NOT NULL CHECK(can_reassign IN (0,1)),
  version INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY(tenant_id,school_id) REFERENCES schools(tenant_id,id),
  UNIQUE(tenant_id,school_id,owner_name),
  UNIQUE(tenant_id,email)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS staff_invitations (
  id TEXT PRIMARY KEY NOT NULL,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  school_id TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  email TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  can_edit INTEGER NOT NULL CHECK(can_edit IN (0,1)),
  can_reassign INTEGER NOT NULL CHECK(can_reassign IN (0,1)),
  state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted','revoked','failed','expired')),
  expires_at INTEGER NOT NULL,
  created_by TEXT NOT NULL REFERENCES memberships(id),
  membership_id TEXT REFERENCES memberships(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(tenant_id,school_id) REFERENCES schools(tenant_id,id)
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS staff_pending_owner ON staff_invitations(tenant_id,school_id,owner_name) WHERE state='pending';
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS staff_pending_email ON staff_invitations(tenant_id,email) WHERE state='pending';
