import { requirements } from "./model.mjs";
import { requirementGuides } from "./guidance.mjs";

export const EVIDENCE_MAX_BYTES = 10 * 1024 * 1024;
export const EVIDENCE_MAX_FILES = 10;
export const EVIDENCE_ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic,.heif,.webp,.gif,.avif,.bmp,.tif,.tiff";
export const EVIDENCE_TYPES = Object.freeze({ pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", heic: "image/heic", heif: "image/heif", webp: "image/webp", gif: "image/gif", avif: "image/avif", bmp: "image/bmp", tif: "image/tiff", tiff: "image/tiff" });
export function evidenceFileType(name) {
  return EVIDENCE_TYPES[String(name).split(".").at(-1).toLowerCase()] || null;
}
export function checkEvidenceFile(file) {
  if (!evidenceFileType(file.name)) throw Error("Choose a PDF, JPEG, PNG, HEIC, HEIF, WebP, GIF, AVIF, BMP or TIFF file.");
  if (!file.size || file.size > EVIDENCE_MAX_BYTES) throw Error("Each evidence file must contain data and be no larger than 10 MB.");
}
export function evidenceSignature(bytes, type) {
  if (bytes.length < 4) return false;
  const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end));
  if (type === "application/pdf") return ascii(0, 5) === "%PDF-";
  if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (type === "image/png") return ascii(1, 4) === "PNG" && bytes[0] === 137 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10;
  if (type === "image/gif") return ["GIF87a", "GIF89a"].includes(ascii(0, 6));
  if (type === "image/webp") return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
  if (type === "image/bmp") return ascii(0, 2) === "BM";
  if (type === "image/tiff") return ["II*\0", "MM\0*"].includes(ascii(0, 4));
  if (["image/heic", "image/heif", "image/avif"].includes(type)) {
    if (bytes.length < 16 || ascii(4, 8) !== "ftyp") return false;
    const size = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
    const brands = [ascii(8, 12)];
    for (let i = 16; i + 4 <= Math.min(size, bytes.length, 256); i += 4) brands.push(ascii(i, i + 4));
    return brands.some((brand) => (type === "image/avif" ? ["avif", "avis"] : ["heic", "heix", "hevc", "hevx", "mif1", "msf1"]).includes(brand));
  }
  return false;
}
const evidenceWords = (value) => String(value).normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(" ") || "";
const evidenceContains = (query, value) => value && (` ${query} `).includes(` ${evidenceWords(value)} `);
const evidenceAliases = { career: ["career goals", "career exploration"], academic: ["academic progress", "transcript"], arts: ["arts"], sequence: ["course sequence", "course plan"], assessment: ["assessment", "test scores"], experience: ["service learning", "community service"], applications: ["resume", "application", "applications"], studies: ["postsecondary studies"], aid: ["scholarship", "financial aid progress"], financial: ["financial understanding", "financial literacy"], apprentice: ["apprenticeship"], awareness: ["aid awareness"], pathways: ["pathway information"], access: ["portfolio access"], annual: ["annual review", "annual plan review"], wbl: ["wbl", "internship", "work based learning"], aidPractice: ["aid practice", "fafsa practice", "casfa practice"] };
// Assignment stays inside ICAP in every AI mode. Never infer identity from file contents.
export function resolveEvidenceAssignment(instruction, students, selectedId = "") {
  const query = evidenceWords(instruction);
  const explicit = students.filter((s) => evidenceContains(query, s.id) || evidenceContains(query, s.name));
  const partial = explicit.length ? explicit : students.filter((s) => evidenceWords(s.name).split(" ").some((part) => part.length > 2 && evidenceContains(query, part)));
  const candidates = partial.length ? partial : !query ? students.filter((s) => s.id === selectedId) : [];
  const student = candidates.length === 1 ? candidates[0] : null;
  // Remove the matched name before resolving requirements (e.g. a student named Art).
  const topic = student ? query.replace(evidenceWords(student.name), "").replace(new RegExp(`\\b${evidenceWords(student.id)}\\b`, "g"), "") : query;
  const matches = requirements.filter((r) => [r.title, requirementGuides[r.id]?.title, ...(evidenceAliases[r.id] || []), `requirement ${r.id}`].some((value) => evidenceContains(topic, value)));
  const contextual = !candidates.length && selectedId && matches.length && /\b(?:this|current|selected) (?:student|portfolio|record)\b/.test(query) ? students.find((s) => s.id === selectedId) : null;
  return { student: student || contextual || null, candidates, requirement: matches.length === 1 ? matches[0] : null, requirements: matches,
    needsChoice: /\b(?:not|except|instead)\b/.test(query) || !(student || contextual) || matches.length > 1 || /\b(requirement|milestone|component)\b/.test(topic) && matches.length !== 1 };
}
export const evidenceSize = (size) => size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / 1024 / 1024).toFixed(1)} MB`;
