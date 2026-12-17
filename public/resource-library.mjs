import { resourceCatalog, findResource } from "./resource-catalog.mjs";
import { qualityIndicators, qualityElements } from "./quality-elements.mjs";
import { worksheetSourceLinks } from "./worksheet-document.mjs";
import { escapeHtml as e, requirements, domains, documentAudiences } from "./model.mjs";

export function resourcesForTopic(topic, grade = "", catalog = resourceCatalog) {
  return catalog.filter((resource) => resource.status === "published" && matchesWorksheetTopic(resource, topic) && (!grade || resource.grades.includes(Number(grade))));
}

export function matchesWorksheetTopic(resource, { component, components = [], domain, contextKey, independent = false }) {
  if (domain && resource.domain !== domain) return false;
  if (component && !resource.components.includes(component)) return false;
  if (components.length && !components.some((id) => resource.components.includes(id))) return false;
  if (contextKey && !resource.questions.some((question) => question.contextKey === contextKey)) return false;
  if (independent && resource.components.length) return false;
  return Boolean(component || components.length || contextKey || (independent && domain));
}

export function resourceLibrary() {
  return `<section class="panel panel-pad resource-library" data-resource-library><div class="badge-heading"><h2>Open ICAP worksheets</h2><span class="source-tag">${resourceCatalog.length} activities · about 5 minutes each</span></div><p>Start with a five-minute conversation. Print a page, agree on one action, then scan the page with a phone or laptop. Only staff sign in.</p><div data-school-studio></div><div class="resource-filters"><label>Collection<select data-resource-collection><option value="">All worksheets</option><option value="conversation">Conversation starters</option></select></label><label>Find a worksheet<input type="search" data-resource-search placeholder="Mentoring, costs, course planning…" maxlength="120"></label><label>Planning area<select data-resource-domain><option value="">All areas</option>${Object.entries(domains).map(([id, title]) => `<option value="${e(id)}">${e(title)}</option>`).join("")}</select></label><label>Documentation topic<select data-resource-component><option value="">All topics</option>${requirements.map((r) => `<option value="${e(r.id)}">${e(r.title)}</option>`).join("")}</select></label><label>Quality indicator<select data-resource-indicator><option value="">All indicators</option>${qualityIndicators.map((indicator) => `<option value="${e(indicator.id)}">${e(indicator.title)}</option>`).join("")}</select></label><label>Grade<select data-resource-grade><option value="">All high school</option>${[9,10,11,12].map((value) => `<option value="${value}">Grade ${value}</option>`).join("")}</select></label><label>Audience<select data-resource-audience><option value="">All resources</option><option value="student">For review with students</option><option value="staff">Staff preparation and records</option></select></label></div><div class="actions"><p class="tiny muted" data-resource-count role="status" aria-live="polite"></p><button type="button" class="text-link" data-resource-reset>Clear filters</button></div><div class="resource-grid">${resourceCatalog.slice().sort((a,b) => Number(!!b.conversation) - Number(!!a.conversation)).map((resource) => `<article class="resource-card" data-resource-card="${e(resource.id)}"><div><p class="eyebrow">${resource.conversation ? e(resource.conversation.code + " · " + resource.conversation.topic) : e(domains[resource.domain])} · ${e(resource.minutes)} minutes · ${resource.questions.length} prompts · ${e(resource.grades.length === 4 ? "Grades 9–12" : "Grades " + resource.grades.join(", "))}</p><h3>${e(resource.title)}</h3><p>${e(resource.purpose)}</p><p class="document-audience">${e(documentAudiences[resource.audience])}</p></div><div class="actions"><button type="button" class="btn small primary" data-action="choose-worksheet-student" data-resource="${e(resource.id)}">Use in a student record</button><button type="button" class="btn small" data-action="assign-worksheet" data-resource="${e(resource.id)}">Assign to students</button><button type="button" class="btn small" data-action="view-worksheet-progress" data-resource="${e(resource.id)}">View progress</button><button type="button" class="btn small" data-action="print-resource" data-resource="${e(resource.id)}">Print blank</button></div>${resource.conversation ? '<details><summary>Conversation guide for staff</summary><p>'+e(resource.conversation.open)+'</p><p>'+e(resource.conversation.listen)+'</p><p><strong>Ask together</strong> · '+e(resource.conversation.ask)+'</p></details>' : ""}<details><summary>Official references and evidence guidance</summary><p>${worksheetSourceLinks(resource)}</p><p class="tiny">${e(resource.evidenceNote)}</p><p class="tiny muted">${e(resource.alternative)}</p><p class="tiny muted">Open ICAP authored · Version ${e(resource.version)} · Sources checked ${e(resource.reviewed)}${resource.elements.length ? ` · Source elements: ${resource.elements.map((id) => { const element = qualityElements.find((item) => item.id === id); return e(qualityIndicators.find((indicator) => indicator.id === element.indicator).title + " " + element.label); }).join("; ")}` : ""}</p></details></article>`).join("")}</div><p data-resource-empty class="empty" hidden>No worksheets match these filters. Try another topic or clear the filters.</p><p class="source-note">These are Open ICAP planning resources adapted from government guidance. Their completion does not automatically approve documentation, change support tiers or establish graduation eligibility. Larger tasks can be explored through several short worksheets.</p></section>`;
}

export function mountResourceLibrary(container) {
  for (const library of container.querySelectorAll("[data-resource-library]")) {
    const control = (key) => library.querySelector(`[data-resource-${key}]`);
    const cards = [...library.querySelectorAll("[data-resource-card]")];
    control("grade").value = library.dataset.initialGrade || "";
    control("component").value = library.dataset.initialComponent || "";
    const filter = () => {
      const text = control("search").value.trim().toLowerCase();
      let count = 0;
      for (const card of cards) {
        const resource = findResource(card.dataset.resourceCard);
        const indicator = control("indicator").value;
        const match = card.dataset.schoolHidden !== "yes" && (!control("collection").value || !!resource.conversation) && (!text || [resource.title, resource.purpose, resource.conversation?.code || "", resource.conversation?.topic || "", ...resource.questions.map((q) => q.text), ...resource.elements.map((id) => qualityElements.find((item) => item.id === id).title)].join(" ").toLowerCase().includes(text)) &&
          (!control("domain").value || resource.domain === control("domain").value) && (!control("component").value || resource.components.includes(control("component").value)) &&
          (!indicator || resource.elements.some((id) => qualityElements.find((item) => item.id === id).indicator === indicator)) && (!control("grade").value || resource.grades.includes(Number(control("grade").value))) &&
          (!control("audience").value || resource.audience === control("audience").value);
        card.hidden = !match;
        if (match) count++;
      }
      control("count").textContent = `${count} of ${resourceCatalog.length} worksheets`;
      control("empty").hidden = count > 0;
    };
    for (const input of library.querySelectorAll(".resource-filters input,.resource-filters select")) input.addEventListener(input.tagName === "INPUT" ? "input" : "change", filter);
    control("reset").addEventListener("click", () => { for (const input of library.querySelectorAll(".resource-filters input,.resource-filters select")) input.value = ""; filter(); });
    filter();
  }
}

export function qualityGuidance() {
  return `<section class="panel panel-pad quality-guidance"><h2>What makes planning meaningful?</h2><p>Use these eight quality indicators to choose conversations and evidence. Their 23 elements are optional learning guidance from a prior CDE resource; they are separate from the documentation checklist and its percentages.</p>${qualityIndicators.map((indicator) => `<details class="guide-detail"><summary>${e(indicator.title)}</summary>${qualityElements.filter((element) => element.indicator === indicator.id).map((element) => `<article class="quality-element"><h3>${e(element.label)} · ${e(element.title)}</h3><ul>${element.questions.map((question) => `<li>${e(question)}</li>`).join("")}</ul><p><strong>Possible evidence:</strong> ${e(element.evidence)}</p><p class="tiny muted">High School ICAP Quality Indicators · page ${element.page}. Learning claims need their own explanation; related documentation still requires a separate decision.</p></article>`).join("")}</details>`).join("")}<p class="source-note">Career Awareness preserves the source’s Elements 1, 2 and 4. Examples such as three pathways, a mentor, or early financial planning are suggestions to adapt locally. Use current aid terminology and current rules.</p></section>`;
}
