const tiers = [
  ["Universal", "Planning opportunities and support for every student."],
  [
    "Targeted",
    "Additional guidance, a small group or more frequent progress checks for a particular need.",
  ],
  [
    "Intensive",
    "Individualized planning or coordinated support for a particular need or opportunity.",
  ],
];
const tooltipId = "support-tier-tooltip";

export function supportTierContent() {
  return `<h3>What do the support tiers mean?</h3><p>CDE’s model describes a continuum of support. Staff decide the appropriate support with the student; AI cannot assign or change tiers. Missing records, grades and overdue tasks do not determine a tier; they can prompt staff follow-up. Students can request support or a review.</p><dl>${tiers.map(([name, meaning], i) => `<div><dt>Tier ${i + 1} · ${name}</dt><dd>${meaning}</dd></div>`).join("")}</dl><p>Universal access continues at every tier. A tier is a planning decision, not a label for achievement or disability.</p>`;
}

export function tierPill(tier) {
  const number = Number(tier);
  if (!tiers[number - 1]) return "";
  return `<button type="button" class="status tier-pill ${["", "reviewed", "pending", "missing"][number]}" data-action="tier-help" data-tier-help="${number}" aria-label="Tier ${number} · ${tiers[number - 1][0]}. Explain support tiers">Tier ${number} · ${tiers[number - 1][0]}<span class="tier-info" aria-hidden="true">i</span></button>`;
}

export function tooltipPosition(anchor, tip, viewport) {
  const margin = 12,
    gap = 8;
  const left = Math.max(
    margin,
    Math.min(anchor.left, viewport.width - tip.width - margin),
  );
  const below = anchor.bottom + gap;
  const top =
    below + tip.height <= viewport.height - margin
      ? below
      : Math.max(margin, anchor.top - gap - tip.height);
  return { left, top };
}

export function createTierHelpController(doc, win, options = {}) {
  const selector = options.selector || "[data-tier-help]";
  const dataKey = options.dataKey || "tierHelp";
  const id = options.id || tooltipId;
  const content = options.content || supportTierContent;
  let tip,
    anchor,
    pinned = false,
    timer;
  const trigger = (node) => {
    const el = node?.closest?.(selector);
    return el?.dataset?.[dataKey] ? el : null;
  };
  const inside = (node) =>
    !!node && (anchor?.contains(node) || tip?.contains(node));
  const cancel = () => clearTimeout(timer);
  function hide() {
    cancel();
    anchor?.removeAttribute("aria-describedby");
    anchor = null;
    pinned = false;
    if (tip) tip.hidden = true;
  }
  function show(el) {
    cancel();
    if (anchor !== el) hide();
    anchor = el;
    if (!tip) {
      tip = doc.createElement("div");
      tip.id = id;
      tip.className = "tier-tooltip";
      tip.setAttribute("role", "tooltip");
    }
    tip.innerHTML = content(el);
    // Keep the description inside an open modal's accessible subtree.
    (el.closest('[role="dialog"]') || doc.body).append(tip);
    tip.hidden = false;
    el.setAttribute("aria-describedby", id);
    const pos = tooltipPosition(
      el.getBoundingClientRect(),
      tip.getBoundingClientRect(),
      {
        width: win.innerWidth,
        height: win.innerHeight,
      },
    );
    tip.style.left = `${pos.left}px`;
    tip.style.top = `${pos.top}px`;
  }
  function scheduleHide() {
    cancel();
    timer = setTimeout(() => {
      if (!pinned && doc.activeElement !== anchor) hide();
    }, 180);
  }
  doc.addEventListener("pointerover", (ev) => {
    if (ev.pointerType === "touch") return;
    const el = trigger(ev.target);
    if (el && (!pinned || el === anchor)) show(el);
    else if (tip?.contains(ev.target)) cancel();
  });
  doc.addEventListener("pointerout", (ev) => {
    if (inside(ev.target) && !inside(ev.relatedTarget)) scheduleHide();
  });
  doc.addEventListener("focusin", (ev) => {
    const el = trigger(ev.target);
    if (el) show(el);
  });
  doc.addEventListener("focusout", (ev) => {
    if (inside(ev.target) && !inside(ev.relatedTarget)) scheduleHide();
  });
  doc.addEventListener(
    "scroll",
    (ev) => {
      if (anchor && !tip?.contains(ev.target)) hide();
    },
    true,
  );
  win.addEventListener?.("resize", hide);
  return {
    hide,
    click(target) {
      const el = trigger(target);
      if (el) {
        if (el === anchor && pinned) hide();
        else {
          show(el);
          pinned = true;
        }
        return true;
      }
      if (!tip?.contains(target)) hide();
      return false;
    },
    escape() {
      if (!anchor) return false;
      hide();
      return true;
    },
  };
}
