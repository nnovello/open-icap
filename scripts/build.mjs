import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { validatePublishedResources } from "./validate-resources.mjs";
const root = path.resolve(import.meta.dirname, "..");
await validatePublishedResources();
const decoderRoot = process.env.ICAP_BROWSER_DEPENDENCIES ? path.resolve(process.env.ICAP_BROWSER_DEPENDENCIES) : path.join(root, "node_modules");
const assets = {};
const licenseText = await readFile(path.join(root, "LICENSE"), "utf8");
const { createHash } = await import("node:crypto");
const licenseHash = createHash("sha256").update(licenseText).digest("hex");
const { DISTRICT_TERMS_HASH } = await import("../src/license-policy.mjs");
if (licenseHash !== DISTRICT_TERMS_HASH) throw Error("LICENSE changed without updating its version and receipt policy.");
assets["/license.txt"] = { body: licenseText, type: "text/plain; charset=utf-8" };
for (const name of await readdir(path.join(root, "public"))) {
  if (!/\.(html|css|mjs|svg)$/.test(name) && name !== "gpl-3.0.txt") continue;
  assets["/" + name] = {
    body: await readFile(path.join(root, "public", name), "utf8"),
    type: name.endsWith(".html")
      ? "text/html; charset=utf-8"
      : name.endsWith(".css")
        ? "text/css; charset=utf-8"
        : name.endsWith(".svg")
          ? "image/svg+xml"
          : name.endsWith(".txt")
        ? "text/plain; charset=utf-8"
        : "text/javascript; charset=utf-8",
  };
}
// The fictional demo identity is a local asset, independent of district uploads.
assets["/demo-district-logo.png"] = { base64: (await readFile(path.join(root, "public/demo-district-logo.png"))).toString("base64"), type: "image/png" };
// Decoder is served from this deployment; no student file reaches a CDN.
assets["/heic-decoder.mjs"] = { body: await readFile(path.join(decoderRoot, "heic-to/dist/csp/heic-to.js"), "utf8"), type: "text/javascript; charset=utf-8" };
assets["/heic-license.txt"] = { body: await readFile(path.join(decoderRoot, "heic-to/LICENSE"), "utf8"), type: "text/plain; charset=utf-8" };
for (const [url, file] of [["/pdfjs.mjs", "build/pdf.min.mjs"], ["/pdfjs-worker.mjs", "build/pdf.worker.min.mjs"], ["/pdfjs-license.txt", "LICENSE"]]) {
  assets[url] = { body: await readFile(path.join(decoderRoot, "pdfjs-dist", file), "utf8"), type: url.endsWith(".mjs") ? "text/javascript; charset=utf-8" : "text/plain; charset=utf-8" };
}
for (const dir of ["cmaps", "standard_fonts", "wasm"]) {
  for (const name of await readdir(path.join(decoderRoot, "pdfjs-dist", dir))) {
    const body = await readFile(path.join(decoderRoot, "pdfjs-dist", dir, name));
    assets[`/pdf/${dir}/${name}`] = { base64: body.toString("base64"), type: /\.(?:mjs|js)$/.test(name) ? "text/javascript; charset=utf-8" : name.endsWith(".wasm") ? "application/wasm" : "application/octet-stream" };
  }
}

assets["/demo.html"] = {
  ...assets["/app.html"],
  body: assets["/app.html"].body.replace(
    'data-mode="live"',
    'data-mode="demo"',
  ),
};
const security = (
  await readFile(path.join(root, "src/security.mjs"), "utf8")
).replace(/^export /gm, "");
const resourceModules = (await Promise.all(["quality-elements", "resource-catalog", "school-worksheet-policy", "worksheet-document", "learning-policy", "evidence-review-policy"].map(async (name) => (await readFile(path.join(root, "public", name + ".mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "")))).join("\n");
const model = (
  await readFile(path.join(root, "public/model.mjs"), "utf8")
).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const aiPolicy = (await readFile(path.join(root, "public/ai-policy.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const tierPolicy = (await readFile(path.join(root, "public/tier-policy.mjs"), "utf8")).replace(/^export /gm, "");
const searchGuidance = (await readFile(path.join(root, "public/guidance.mjs"), "utf8")).replace(/^export /gm, "");
const searchContext = (await readFile(path.join(root, "public/search-context.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const ai = (await readFile(path.join(root, "src/ai.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const demoIdentity = (await readFile(path.join(root, "src/demo-identity.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const demoInvitations = (await readFile(path.join(root, "src/demo-invitations.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const demoAI = (await readFile(path.join(root, "src/demo-ai.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const reminderPolicySource = (await readFile(path.join(root, "public/reminder-policy.mjs"), "utf8")).replace(/^export /gm, "");
const reminders = (await readFile(path.join(root, "src/reminders.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const evidencePolicy = (await readFile(path.join(root, "public/evidence-policy.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const evidence = (await readFile(path.join(root, "src/evidence.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const branding = (await readFile(path.join(root, "public/district-branding.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const invitationSecurity = (await readFile(path.join(root, "src/invitation-security.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const staffSource = (await readFile(path.join(root, "src/staff.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const licenseModules = (await Promise.all(["license-keys", "license-policy", "district-license", "license-installation"].map(async (name) => (await readFile(path.join(root, "src", name + ".mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "")))).join("\n");
const privacyOperations = (await readFile(path.join(root, "src/privacy-operations.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const privacyWorkflowSource = (await readFile(path.join(root, "public/privacy-workflow.mjs"), "utf8")).replace(/^export /gm, "");
const privacyRequestsSource = (await readFile(path.join(root, "src/privacy-requests.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const taskPolicySource = (await readFile(path.join(root, "public/task-policy.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const taskSource = (await readFile(path.join(root, "src/tasks.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const schoolWorksheetServer = (await readFile(path.join(root, "src/school-worksheets.mjs"), "utf8")).replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const worker = (
  await readFile(path.join(root, "src/worker.mjs"), "utf8")
).replace(/^import\s[\s\S]*?from\s+["'][^"']+["'];\r?\n/gm, "");
if (/^import\s/m.test(worker)) throw new Error("Unbundled Worker import.");
await rm(path.join(root, "dist"), { recursive: true, force: true });
await mkdir(path.join(root, "dist/server"), { recursive: true });
await mkdir(path.join(root, "dist/.openai"), { recursive: true });
await writeFile(
  path.join(root, "dist/server/index.js"),
  `globalThis.__ICAP_ASSETS__=${JSON.stringify(assets)};\n${security}\n${resourceModules}\n${model}\n${aiPolicy}\n${tierPolicy}\n${searchGuidance}\n${searchContext}\n${ai}\n${demoIdentity}\n${demoInvitations}\n${demoAI}\n${reminderPolicySource}\n${reminders}\n${evidencePolicy}\n${evidence}\n${branding}\n${invitationSecurity}\n${staffSource}\n${licenseModules}\n${privacyOperations}\n${privacyWorkflowSource}\n${privacyRequestsSource}\n${taskPolicySource}\n${taskSource}\n${schoolWorksheetServer}\n${worker}`,
);
try {
  await writeFile(path.join(root, "dist/.openai/hosting.json"), await readFile(path.join(root, ".openai/hosting.json")));
} catch (error) { if (error.code !== "ENOENT") throw error; }
console.log(
  "Built Cloudflare Worker with " +
    Object.keys(assets).length +
    " embedded assets.",
);
