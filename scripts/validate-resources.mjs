import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { resourceRevisions, resourceSources, validateResourceCatalog } from "../public/resource-catalog.mjs";

const resourceCanonical = (value) => JSON.stringify(value, (_key, item) => item && typeof item === "object" && !Array.isArray(item) ? Object.fromEntries(Object.keys(item).sort().map((key) => [key, item[key]])) : item);
export async function validatePublishedResources({ publish = false } = {}) {
  validateResourceCatalog();
  const manifestURL = new URL("../docs/resource-manifest.json", import.meta.url);
  let manifest;
  try { manifest = JSON.parse(await readFile(manifestURL, "utf8")); }
  catch (error) { if (error.code !== "ENOENT" || !publish) throw error; manifest = { schemaVersion: 1, versions: {} }; }
  if (manifest.schemaVersion !== 1 || !manifest.versions || typeof manifest.versions !== "object") throw Error("Invalid published resource manifest.");
  const current = {};
  for (const resource of resourceRevisions.filter((item) => item.status !== "draft")) {
    const { status, ...content } = resource;
    const key = resource.id + "@" + resource.version;
    const sources = resource.sources.map((reference) => ({ reference, source: resourceSources[reference.id] }));
    current[key] = createHash("sha256").update(resourceCanonical({ content, sources })).digest("hex");
    if (manifest.versions[key] && manifest.versions[key] !== current[key]) throw Error(`Published worksheet ${key} or its sources changed. Retain it and add a new template/source version.`);
    if (!manifest.versions[key] && !publish) throw Error(`Publish the new worksheet version ${key} with node scripts/validate-resources.mjs --publish after source review.`);
  }
  for (const key of Object.keys(manifest.versions)) if (!current[key]) throw Error(`Keep published worksheet ${key} available for saved responses and history.`);
  if (publish) await writeFile(manifestURL, JSON.stringify({ schemaVersion: 1, versions: { ...manifest.versions, ...current } }, null, 2) + "\n");
  return Object.keys(current).length;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(`Validated ${await validatePublishedResources({ publish: process.argv.includes("--publish") })} retained worksheet versions.`);
