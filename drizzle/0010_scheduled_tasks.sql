CREATE TABLE scheduled_tasks (
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  id TEXT NOT NULL,
  school_id TEXT,
  authority TEXT NOT NULL CHECK(authority IN ('district_admin','school_admin')),
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  version INTEGER NOT NULL DEFAULT 1,
  mutation_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(tenant_id,id),
  FOREIGN KEY(tenant_id,school_id) REFERENCES schools(tenant_id,id)
);
--> statement-breakpoint
CREATE INDEX scheduled_tasks_school_idx ON scheduled_tasks(tenant_id,school_id);
--> statement-breakpoint
CREATE TABLE educator_task_completions (
  tenant_id TEXT NOT NULL,
  task_id TEXT NOT NULL,
  academic_year TEXT NOT NULL,
  membership_id TEXT NOT NULL REFERENCES memberships(id),
  completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0,1)),
  version INTEGER NOT NULL DEFAULT 1,
  actor_id TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(tenant_id,task_id,academic_year,membership_id),
  FOREIGN KEY(tenant_id,task_id) REFERENCES scheduled_tasks(tenant_id,id) ON DELETE CASCADE
);
--> statement-breakpoint
-- Store only entry time, to give students added after release a useful deadline.
-- Cascading deletion removes these records with their student.
CREATE TABLE student_schedule_entries (
  tenant_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  academic_year TEXT NOT NULL,
  entered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(tenant_id,student_id,academic_year),
  FOREIGN KEY(tenant_id,student_id) REFERENCES students(tenant_id,id) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO student_schedule_entries(tenant_id,student_id,academic_year)
  SELECT tenant_id,id,replace(json_extract(payload,'$.year'),'-','–') FROM students;
--> statement-breakpoint
CREATE TRIGGER student_schedule_insert AFTER INSERT ON students BEGIN
  INSERT OR IGNORE INTO student_schedule_entries(tenant_id,student_id,academic_year)
    VALUES(NEW.tenant_id,NEW.id,replace(json_extract(NEW.payload,'$.year'),'-','–'));
END;
--> statement-breakpoint
CREATE TRIGGER student_schedule_year AFTER UPDATE OF payload ON students
WHEN json_extract(NEW.payload,'$.year')<>json_extract(OLD.payload,'$.year') BEGIN
  INSERT OR IGNORE INTO student_schedule_entries(tenant_id,student_id,academic_year)
    VALUES(NEW.tenant_id,NEW.id,replace(json_extract(NEW.payload,'$.year'),'-','–'));
END;
