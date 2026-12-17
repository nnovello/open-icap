import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../dist/server/index.js";
for (const path of [
  "/",
  "/demo",
  "/app",
  "/worksheet-camera.mjs",
  "/worksheet-camera.css",
  "/school-worksheet-policy.mjs",
  "/school-worksheets.mjs",
  "/school-worksheets.css",
  "/demo-join",
  "/demo-join.mjs",
  "/login",
  "/join",
  "/join.mjs",
  "/staff-panel.mjs",
  "/research.html",
  "/privacy.html",
  "/deployment.html",
  "/app.mjs",
  "/display-privacy.mjs",
  "/privacy-workflow.mjs",
  "/privacy-requests.mjs",
  "/privacy-maintenance.mjs",
  "/model.mjs",
  "/task-policy.mjs",
  "/task-ui.mjs",
  "/demo-learning.mjs",
  "/resource-catalog.mjs",
  "/quality-elements.mjs",
  "/resource-library.mjs",
  "/worksheet-document.mjs",
  "/learning-ui.mjs",
  "/learning-policy.mjs",
  "/worksheet-progress.mjs",
  "/evidence-review-policy.mjs",
  "/guidance.mjs",
  "/tier-help.mjs",
  "/tier-policy.mjs",
  "/entry-guidance.mjs",
  "/guided-entry.mjs",
  "/style.css",
  "/account.mjs",
  "/account-navigation.mjs",
  "/district-branding.mjs",
  "/reminder-policy.mjs",
  "/ai-policy.mjs",
  "/ai-assistance.mjs",
  "/ai-search.mjs",
  "/search-context.mjs",
  "/evidence-policy.mjs",
  "/evidence-ui.mjs",
  "/heic-decoder.mjs",
  "/heic-license.txt",
  "/pdfjs.mjs",
  "/pdfjs-worker.mjs",
  "/pdfjs-license.txt",
  "/gpl-3.0.txt",
  "/third-party.html",
  "/pdf/standard_fonts/LiberationSans-Regular.ttf",
]) {
  const r = await worker.fetch(new Request("https://icap.test" + path), {});
  assert.equal(r.status, 200, path);
  const camera = ["/app", "/demo"].includes(path) ? "camera=(self)" : "camera=()";
  assert.equal(r.headers.get("Permissions-Policy"), camera + ", microphone=(), geolocation=(), payment=()", path);
  assert.equal(r.headers.get("Cache-Control"), "private, no-store");
  assert.ok((await r.text()).length > 0);
}
const demoLogo = await worker.fetch(new Request("https://icap.test/demo-district-logo.png"), {});
assert.equal(demoLogo.status, 200);
assert.equal(demoLogo.headers.get("Content-Type"), "image/png");
assert.deepEqual([...new Uint8Array(await demoLogo.arrayBuffer()).slice(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
assert.equal(
  (await worker.fetch(new Request("https://icap.test/api/students"), {}))
    .status,
  503,
);
for (const path of [
  "/.dev-access-key",
  "/.hosted-access-key",
  "/.local-dev.sqlite",
  "/src/worker.mjs",
])
  assert.equal(
    (await worker.fetch(new Request("https://icap.test" + path), {})).status,
    404,
  );
const artifact = await readFile(
  new URL("../dist/server/index.js", import.meta.url),
  "utf8",
);
for (const filename of [".dev-access-key", ".hosted-access-key"]) {
  try {
    const key = (
      await readFile(new URL("../" + filename, import.meta.url), "utf8")
    ).trim();
    assert.ok(!artifact.includes(key), "Secret must not be embedded");
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
}
console.log(
  "Packaged Worker routes, private file boundaries and secret exclusion verified.",
);
