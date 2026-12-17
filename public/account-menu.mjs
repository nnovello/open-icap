import { escapeHtml as e } from "./model.mjs";

export function accountRoleLabel(role) {
  return { district_admin: "District administrator", school_admin: "School administrator", staff: "Educator (staff)" }[role] || "Workspace member";
}

export function accountMenuMarkup(session, demo = false) {
  const role = accountRoleLabel(session.role);
  return `<details class="account-menu" data-account-menu><summary class="icon-button account-menu-toggle" aria-label="Account menu. Signed in as ${e(session.name)}, ${e(role)}" aria-controls="account-menu-options" title="Signed in as ${e(session.name)} · ${e(role)}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg></summary><div class="account-menu-options" id="account-menu-options"><div class="account-menu-identity"><span class="account-menu-status">${demo ? "Signed in · demo" : "Signed in"}</span><strong>${e(session.name)}</strong><span>${e(role)}</span><small>${e(session.district)}</small>${demo && session.role === "district_admin" ? '<small>Full administrator access</small>' : ""}</div><button type="button" data-page="account">Account settings</button><button type="button" data-action="logout">Sign out</button></div></details>`;
}
