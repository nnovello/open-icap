import { domains, requirements, escapeHtml as e } from "./model.mjs";

export const categoryDescriptions = {
  I: "The student’s interests, personal goals, next steps and annual plan reviews.",
  C: "Career exploration, experiences connected to work or service, and work-based learning.",
  A: "Classes, credits, academic progress, course plans and assessment results.",
  P: "Preparation for life after high school, including applications, financial aid and transferable records.",
};
export const categoryOrder = ["I", "C", "A", "P", "uncategorized"];
export const categoryName = (key) => domains[key] || "Uncategorized";

export function categoryHelpContent(el) {
  const key = el.dataset.categoryHelp;
  return `<h3>${e(key)} · ${e(domains[key])}</h3><p>${e(categoryDescriptions[key])}</p><p>Documents use the category of their assigned documentation item. These icons identify the planning area; review status is shown separately.</p>`;
}
// Person, compass, open book and graduation cap share the app's outline style.
const categoryIconPaths = {
  I: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M5 21v-2a7 7 0 0 1 14 0v2",
  C: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M16 8l-3 5-5 3 3-5z",
  A: "M12 6v15 M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2",
  P: "m2 9 10-5 10 5-10 5z M6 11v6c3 3 9 3 12 0v-6 M22 9v8",
};
export function categoryBadge(key) {
  return `<button type="button" class="category-badge" data-category-help="${e(key)}" aria-label="${e(domains[key])}. Explain category"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${categoryIconPaths[key]}"/></svg></button>`;
}
export function documentCategory(document) {
  return requirements.find((r) => r.id === document.requirement_id)?.domain || "uncategorized";
}
export function organizeDocuments(documents, { category = "", sort = "newest", grouped = true } = {}) {
  const sorted = documents.filter((d) => !category || documentCategory(d) === category).sort((a, b) =>
    sort === "name"
      ? a.filename.localeCompare(b.filename, undefined, { numeric: true, sensitivity: "base" })
      : (Number(b.created_at) - Number(a.created_at) || String(b.created_at).localeCompare(String(a.created_at))) || a.filename.localeCompare(b.filename),
  );
  if (!grouped) return sorted.length ? [{ category: "", documents: sorted }] : [];
  return categoryOrder.map((key) => ({ category: key, documents: sorted.filter((d) => documentCategory(d) === key) })).filter((group) => group.documents.length);
}
