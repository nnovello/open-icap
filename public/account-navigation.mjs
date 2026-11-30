import { escapeHtml as e } from './model.mjs';

export function accountNavigationMarkup(sections, selected) {
  return `<div class="account-switcher" data-account-navigation><span class="account-switcher-label">CONTROLS</span><div class="account-tablist" role="tablist" aria-label="Account controls" data-account-tablist><span class="account-nav-slider" aria-hidden="true" data-account-slider></span>${sections.map((section) => `<button type="button" role="tab" id="account-tab-${e(section.id)}" data-account-section="${e(section.id)}" aria-controls="account-panel-${e(section.id)}" aria-selected="${section.id === selected}" tabindex="${section.id === selected ? '0' : '-1'}">${e(section.label)}</button>`).join('')}</div><div class="account-nav-arrows" data-account-nav-arrows hidden><button type="button" data-account-nav-step="-1" aria-label="Scroll control types left">‹</button><button type="button" data-account-nav-step="1" aria-label="Scroll control types right">›</button></div></div>`;
}
export function mountAccountNavigation(root, { changed = () => {} } = {}) {
  const bar = root.querySelector('[data-account-navigation]');
  if (!bar) return () => {};
  const rail = bar.querySelector('[data-account-tablist]'), slider = bar.querySelector('[data-account-slider]');
  const arrows = bar.querySelector('[data-account-nav-arrows]');
  const tabs = [...rail.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[data-account-panel]')];
  const view = root.ownerDocument?.defaultView || window;
  const reducedMotion = () => Boolean(view.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const revealTab = (tab) => {
    const start = tab.offsetLeft - 4, end = start + tab.offsetWidth + 8;
    if (start < rail.scrollLeft) rail.scrollTo({ left: start, behavior: reducedMotion() ? 'auto' : 'smooth' });
    else if (end > rail.scrollLeft + rail.clientWidth) rail.scrollTo({ left: end - rail.clientWidth, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  const measure = () => {
    const active = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
    if (active) { slider.style.width = `${active.offsetWidth}px`; slider.style.transform = `translateX(${active.offsetLeft}px)`; }
    arrows.hidden = rail.scrollWidth <= rail.clientWidth + 1;
    if (active) revealTab(active);
  };
  const select = (tab, focus = false) => {
    const wasPinned = bar.getBoundingClientRect().top <= 20;
    for (const item of tabs) { const active = item === tab; item.setAttribute('aria-selected', String(active)); item.tabIndex = active ? 0 : -1; }
    // Hide existing panels in place so switching never discards unsaved inputs.
    for (const panel of panels) panel.hidden = panel.dataset.accountPanel !== tab.dataset.accountSection;
    changed(tab.dataset.accountSection);
    measure();
    if (wasPinned) bar.scrollIntoView({ block: 'start', behavior: 'auto' });
    if (focus) tab.focus({ preventScroll: true });
  };
  for (const tab of tabs) {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (event) => {
      const index = tabs.indexOf(tab);
      const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
      if (next < 0) return;
      event.preventDefault(); select(tabs[next], true);
    });
  }
  for (const button of arrows.querySelectorAll('button')) button.addEventListener('click', () => rail.scrollBy({ left: Number(button.dataset.accountNavStep) * rail.clientWidth * .7, behavior: reducedMotion() ? 'auto' : 'smooth' }));
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(measure) : null;
  observer?.observe(rail);
  view.addEventListener('resize', measure);
  measure();
  return () => { observer?.disconnect(); view.removeEventListener('resize', measure); };
}
