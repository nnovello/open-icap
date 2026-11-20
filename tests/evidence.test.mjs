import test from "node:test";
import assert from "node:assert/strict";
import { fixtures, requirements } from "../public/model.mjs";
import { checkEvidenceFile, evidenceFileType, evidenceSignature, resolveEvidenceAssignment } from "../public/evidence-policy.mjs";
import { aiSearchMarkup, mountAISearch } from "../public/ai-search.mjs";

test("evidence formats use an explicit allowlist, size limits and content signatures", () => {
  for (const name of ["proof.PDF", "photo.jpeg", "phone.HEIC", "phone.heif", "photo.png", "photo.avif", "photo.webp", "scan.tiff", "image.gif", "image.bmp"])
    assert.doesNotThrow(() => checkEvidenceFile({ name, size: 4096 }));
  for (const name of ["proof.pdf.html", "script.svg", "page.html", "a.exe"]) assert.throws(() => checkEvidenceFile({ name, size: 10 }));
  assert.throws(() => checkEvidenceFile({ name: "proof.pdf", size: 0 }));
  assert.throws(() => checkEvidenceFile({ name: "proof.pdf", size: 10485761 }));
  assert.equal(evidenceSignature(new TextEncoder().encode("%PDF-1.4\n"), evidenceFileType("proof.pdf")), true);
  assert.equal(evidenceSignature(new TextEncoder().encode("<html>fake PDF</html>"), "application/pdf"), false);
  const heic = new Uint8Array(24); heic[3] = 24; heic.set(new TextEncoder().encode("ftypheic"), 4);
  assert.equal(evidenceSignature(heic, "image/heic"), true);
  assert.equal(evidenceSignature(heic, "image/avif"), false);
});

test("plain-language assignments resolve exact records, disambiguate requirements and never guess an unknown student", () => {
  const students = fixtures();
  const s = students[2];
  const result = resolveEvidenceAssignment(`Assign these files to ${s.name}, annual review requirement`, students);
  assert.equal(result.student.id, s.id);
  assert.equal(result.requirement.id, "annual");
  assert.equal(result.needsChoice, false);
  assert.equal(resolveEvidenceAssignment(`Add this to ${s.id}`, students).student.id, s.id);
  assert.equal(resolveEvidenceAssignment(`Add to ${s.id}`, students).requirement, null);
  assert.equal(resolveEvidenceAssignment("Assign to Nonexistent Person career goals", students, s.id).needsChoice, true);
  assert.equal(resolveEvidenceAssignment("Assign to another student annual review", students, s.id).student, null);
  assert.equal(resolveEvidenceAssignment("annual review for this student", students, s.id).student.id, s.id);
  assert.equal(resolveEvidenceAssignment(`Assign ${s.id} career goals and annual review`, students).needsChoice, true);
  const duplicate = [{ id: "a", name: "Alex Smith" }, { id: "b", name: "Alex Smith" }];
  assert.equal(resolveEvidenceAssignment("Assign Alex Smith annual review", duplicate).needsChoice, true);
  assert.equal(resolveEvidenceAssignment("Assign student a annual review", duplicate).student.id, "a");
  for (const r of requirements) {
    const assignment = resolveEvidenceAssignment(`Assign ${s.id} to requirement ${r.id}`, students);
    assert.equal(assignment.requirement?.id, r.id, r.id);
  }
});

test("search attachment filenames respect display privacy and are escaped", () => {
  const files = [{ name: '<private-student>.png', size: 100 }];
  assert.ok(!aiSearchMarkup({ mode: "none" }, "", false, files).includes("private-student"));
  const visible = aiSearchMarkup({ mode: "none" }, "", true, files);
  assert.ok(visible.includes("&lt;private-student&gt;.png"));
  assert.ok(!visible.includes("<private-student>"));
  assert.ok(visible.includes("data-search-files"));
});

// Exercise the mounted UI through its events; uploads are observed at the
// application boundary so staging or matching cannot silently save anything.
function searchHarness({ mode = "none", visible = false, upload } = {}) {
  const makeNode = () => ({
    listeners: {}, value: "", hidden: true, innerHTML: "", disabled: false,
    classList: { add() {}, remove() {} }, setAttribute() {}, focus() {}, contains() { return true; },
    addEventListener(type, handler) { this.listeners[type] = handler; },
  });
  const container = makeNode(), input = makeNode(), form = makeNode(), panel = makeNode(), attachmentList = makeNode(), fileInput = makeNode(), button = makeNode();
  const doc = makeNode(); container.ownerDocument = doc;
  const nodes = { "#workspace-query": input, form, "#workspace-search-results": panel, "[data-search-files]": fileInput, ".workspace-attachments": attachmentList };
  container.querySelector = (selector) => nodes[selector];
  form.querySelector = () => button;
  panel.querySelector = () => makeNode();
  let staged = [], requests = 0, pickerOpened = 0;
  const saves = [], roster = fixtures();
  fileInput.click = () => pickerOpened++;
  const policy = { mode, version: 1, available: { full: true, safe: true } };
  const dispose = mountAISearch(container, { policy, getPolicy: () => policy, students: () => roster,
    initialDetailsVisible: visible,
    request: async () => { requests++; }, onQuery() {}, onFiles: (files) => { staged = [...files]; },
    onEvidence: async (files, assignment, onUploaded, canView) => {
      saves.push({ files, assignment });
      assert.equal(canView(), true);
      if (upload) await upload(files, assignment, onUploaded, canView);
      else files.forEach(onUploaded);
    },
  });
  const click = (selector, dataset = {}) => container.listeners.click({ target: { closest: (query) => query === selector ? { dataset } : null } });
  const choose = (selector, value) => container.listeners.change({ target: { value, matches: (query) => query === selector } });
  const type = (value) => { input.value = value; input.listeners.input(); };
  const drop = (files) => container.listeners.drop({ dataTransfer: { files }, preventDefault() {} });
  const submit = () => form.listeners.submit({ preventDefault() {} });
  return { input, panel, attachmentList, fileInput, button, doc, container, roster, saves, click, choose, type, drop, submit, dispose,
    staged: () => staged, requests: () => requests, pickerOpened: () => pickerOpened };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
const proof = { name: "private-student.pdf", size: 500 };

test("the plus control opens the picker with details hidden and explains the approval flow", () => {
  const html = aiSearchMarkup({ mode: "none" }, "", false);
  assert.ok(!/data-search-attach[^>]*disabled/.test(html));
  assert.match(html, /aria-describedby="search-attach-tip"/);
  assert.match(html, /id="search-attach-tip"[^>]*role="tooltip"/);
  assert.match(html, /Choose a student and requirement, then review and approve/);
  const h = searchHarness();
  h.click("[data-search-attach]");
  assert.equal(h.pickerOpened(), 1);
  h.fileInput.files = [proof]; h.fileInput.listeners.change();
  assert.deepEqual(h.staged(), [proof]);
  assert.ok(!h.attachmentList.innerHTML.includes(proof.name));
  assert.ok(!h.panel.innerHTML.includes(h.roster[0].name));
  assert.match(h.panel.innerHTML, /only in search/);
  h.click("[data-search-privacy]");
  assert.match(h.attachmentList.innerHTML, /private-student.pdf/);
  assert.match(h.panel.innerHTML, /data-evidence-student/);
  assert.match(h.panel.innerHTML, /data-evidence-requirement/);
  assert.equal(h.saves.length, 0);
  h.dispose();
});

test("every AI mode stages, matches and reviews locally, saving only after explicit approval", async () => {
  for (const mode of ["none", "full", "safe"]) {
    const h = searchHarness({ mode });
    h.drop([proof]);
    h.type("Assign to s3, annual review"); h.submit();
    assert.equal(h.saves.length, 0);
    assert.ok(!h.panel.innerHTML.includes("data-evidence-approve"));
    h.click("[data-search-privacy]");
    h.submit();
    assert.match(h.panel.innerHTML, /Review attachment/);
    assert.match(h.panel.innerHTML, /Approve & upload/);
    assert.ok(h.panel.innerHTML.includes(h.roster[2].name));
    assert.ok(h.panel.innerHTML.includes(h.roster[2].year));
    assert.equal(h.saves.length, 0, "pressing Review must never upload");
    h.click("[data-evidence-approve]");
    h.click("[data-evidence-approve]"); // A double click cannot duplicate an upload.
    await settle();
    assert.deepEqual(h.saves, [{ files: [proof], assignment: { studentId: "s3", requirementId: "annual", academicYear: h.roster[2].year } }]);
    assert.equal(h.requests(), 0, mode + " must not transmit assignment instructions or files to a model");
    assert.deepEqual(h.staged(), []);
    assert.match(h.panel.innerHTML, /1 document added/);
    h.dispose();
  }
});

test("student-only and ambiguous instructions require a specific requirement and student", async () => {
  const h = searchHarness({ visible: true });
  h.drop([proof]);
  h.type("Assign to s3"); h.submit(); h.click("[data-evidence-approve]");
  assert.equal(h.saves.length, 0);
  assert.match(h.panel.innerHTML, /Choose both a student and a requirement/);
  h.type("Assign to Unknown Person, annual review"); h.submit();
  assert.ok(!h.panel.innerHTML.includes("data-evidence-approve"));
  h.choose("[data-evidence-student]", "s4");
  h.choose("[data-evidence-requirement]", "annual");
  h.submit(); // Explicit choices must survive the old instruction in the search field.
  h.click("[data-evidence-approve]"); await settle();
  assert.equal(h.saves[0].assignment.studentId, "s4");
  assert.equal(h.saves[0].assignment.requirementId, "annual");
  h.dispose();
});

test("editing instructions, files or destination invalidates approval and cancellation saves nothing", () => {
  const h = searchHarness({ visible: true });
  h.drop([proof]); h.type("Assign to s3 annual review"); h.submit();
  h.type("Assign to s4 career goals");
  h.click("[data-evidence-approve]"); assert.equal(h.saves.length, 0);
  h.submit();
  h.drop([{ name: "new.png", size: 100 }]);
  h.click("[data-evidence-approve]"); assert.equal(h.saves.length, 0);
  h.submit(); h.click("[data-remove-attachment]", { removeAttachment: "1" });
  h.click("[data-evidence-approve]"); assert.equal(h.saves.length, 0);
  h.submit(); h.click("[data-evidence-edit]");
  h.choose("[data-evidence-student]", "s5");
  h.click("[data-evidence-approve]"); assert.equal(h.saves.length, 0);
  h.click("[data-evidence-cancel]");
  assert.deepEqual(h.staged(), []);
  assert.equal(h.panel.hidden, true);
  h.dispose();
});

test("hiding search details removes names and filenames and invalidates an existing review", () => {
  const h = searchHarness();
  h.drop([proof]); h.click("[data-search-privacy]");
  h.type("Assign to s3 annual review"); h.submit();
  h.click("[data-search-privacy]");
  assert.ok(!h.panel.innerHTML.includes(h.roster[2].name));
  assert.ok(!h.panel.innerHTML.includes(proof.name));
  assert.equal(h.attachmentList.innerHTML, "");
  assert.equal(h.input.value, "");
  h.click("[data-evidence-approve]"); assert.equal(h.saves.length, 0);
  h.click("[data-search-privacy]");
  assert.ok(!h.panel.innerHTML.includes("data-evidence-approve"));
  h.dispose();
});

test("a changed portfolio year cannot receive files approved for the old record", () => {
  const h = searchHarness({ visible: true });
  h.drop([proof]); h.type("Assign to s3 annual review"); h.submit();
  h.roster[2].year = "2030–31";
  h.click("[data-evidence-approve]");
  assert.equal(h.saves.length, 0);
  assert.match(h.panel.innerHTML, /record or files changed/);
  h.dispose();
});

test("partial failures retain only unsaved files and require a new review and approval", async () => {
  let attempts = 0;
  const h = searchHarness({ visible: true, upload: async (files, assignment, onUploaded) => {
    onUploaded(files[0]);
    if (++attempts === 1) throw Error("1 file saved. Remaining file is ready to retry.");
  } });
  const second = { name: "second.png", size: 100 };
  h.drop([proof, second]); h.type("Assign to s3 annual review"); h.submit();
  h.click("[data-evidence-approve]"); await settle();
  assert.deepEqual(h.staged(), [second]);
  assert.match(h.panel.innerHTML, /Remaining file is ready to retry/);
  h.click("[data-evidence-approve]"); assert.equal(h.saves.length, 1);
  h.click("[data-evidence-review]"); h.click("[data-evidence-approve]"); await settle();
  assert.equal(h.saves.length, 2);
  assert.deepEqual(h.saves[1].files, [second]);
  assert.deepEqual(h.staged(), []);
  h.dispose();
});
