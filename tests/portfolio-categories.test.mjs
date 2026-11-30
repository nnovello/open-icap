import test from "node:test";
import assert from "node:assert/strict";
import { organizeDocuments, documentCategory } from "../public/portfolio-categories.mjs";

const documents = [
  { filename: "Transcript.pdf", requirement_id: "academic", created_at: "2026-10-01T12:00:00Z", academic_year: "2026–27" },
  { filename: "Annual plan.pdf", requirement_id: "annual", created_at: "2026-11-01T12:00:00Z", academic_year: "2026–27" },
  { filename: "Arts.pdf", requirement_id: "arts", created_at: "2025-10-01T12:00:00Z", academic_year: "2025–26" },
  { filename: "Resume.pdf", requirement_id: "applications", created_at: "2026-10-02T12:00:00Z" },
  { filename: "Internship.pdf", requirement_id: "wbl", created_at: "2026-10-02T12:00:00Z" },
  { filename: "General.pdf", requirement_id: null, created_at: "2026-10-02T12:00:00Z" },
  { filename: "Legacy.pdf", requirement_id: "unknown", created_at: "2026-10-02T12:00:00Z" },
];

test("category buckets retain every document, including past years and unassigned items", () => {
  const groups = organizeDocuments(documents);
  assert.deepEqual(groups.map((g) => g.category), ["I", "C", "A", "P", "uncategorized"]);
  assert.equal(groups.flatMap((g) => g.documents).length, documents.length);
  assert.deepEqual(groups.find((g) => g.category === "A").documents.map((d) => d.filename), ["Transcript.pdf", "Arts.pdf"]);
  assert.equal(documentCategory(documents.at(-1)), "uncategorized");
});

test("category filters and filename sorting work for grouped and flat views without mutating records", () => {
  const original = structuredClone(documents);
  for (const grouped of [true, false]) {
    const groups = organizeDocuments(documents, { category: "A", sort: "name", grouped });
    assert.deepEqual(groups.flatMap((g) => g.documents).map((d) => d.filename), ["Arts.pdf", "Transcript.pdf"]);
  }
  assert.equal(organizeDocuments(documents, { grouped: false })[0].documents[0].filename, "Annual plan.pdf");
  assert.deepEqual(documents, original);
  assert.deepEqual(organizeDocuments([], { grouped: false }), []);
  assert.deepEqual(organizeDocuments([], { grouped: true }), []);
});
