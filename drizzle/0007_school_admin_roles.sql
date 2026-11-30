-- Keep the original membership constraint compatible with existing installations.
-- School-scoped accounts resolve to their explicit access role at authentication.
-- Existing Educator grants stay Educators; existing administrators stay admins.
ALTER TABLE staff_access ADD COLUMN role TEXT NOT NULL DEFAULT 'staff' CHECK(role IN ('staff','school_admin'));
--> statement-breakpoint
ALTER TABLE staff_invitations ADD COLUMN role TEXT NOT NULL DEFAULT 'staff' CHECK(role IN ('staff','school_admin'));
--> statement-breakpoint
ALTER TABLE memberships ADD COLUMN access_version INTEGER NOT NULL DEFAULT 1;
--> statement-breakpoint
UPDATE memberships SET access_version=COALESCE((SELECT version FROM staff_access WHERE membership_id=memberships.id),1);
