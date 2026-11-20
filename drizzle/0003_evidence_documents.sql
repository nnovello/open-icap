CREATE TABLE IF NOT EXISTS evidence_documents (
  id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  requirement_id TEXT,
  academic_year TEXT NOT NULL,
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK(byte_size>0 AND byte_size<=10485760),
  sha256 TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  uploaded_by TEXT NOT NULL,
  uploader_name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY(tenant_id,id),
  FOREIGN KEY(tenant_id,student_id) REFERENCES students(tenant_id,id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS evidence_student_idx ON evidence_documents(tenant_id,student_id,academic_year,requirement_id,created_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS evidence_chunks (
  tenant_id TEXT NOT NULL,
  document_id TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  data BLOB NOT NULL CHECK(length(data)<=524288),
  PRIMARY KEY(tenant_id,document_id,chunk_index),
  FOREIGN KEY(tenant_id,document_id) REFERENCES evidence_documents(tenant_id,id) ON DELETE CASCADE
);
