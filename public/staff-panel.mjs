import { escapeHtml as e } from './model.mjs';
const staffPermissions = (value) => `<label class="ai-consent"><input type="checkbox" name="canEdit" ${value.canEdit ? 'checked' : ''}><span>Edit assigned records</span></label><label class="ai-consent"><input type="checkbox" name="canReassign" ${value.canReassign ? 'checked' : ''}><span>Change the owner of assigned items (requires editing)</span></label>`;
export function staffPanel(staff, audit = [], demo = false) {
  if (!staff?.canManage) return '';
  const schoolName = (id) => staff.schools.find((s) => s.id === id)?.name || id;
  return `<section class="panel panel-pad account-staff" aria-labelledby="staff-access-title"><p class="eyebrow">TEAM ACCESS</p><h2 id="staff-access-title">Staff accounts & permissions</h2><p>Invite staff to create an account with their school sign-in. Staff can view portfolios where they own the plan or a support item, within the selected school. Edit permissions apply only to their assigned work.</p><p class="account-notice">${demo ? 'Demo only. Invitations and permission changes stay in this session; no email is sent.' : staff.configured ? 'Invitations are sent by email and expire after 7 days. The recipient must sign in with the invited school account.' : 'Your hosting operator must configure school sign-in and email delivery before invitations can be sent.'}</p>
  <form data-staff-invite><div class="staff-invite-fields"><label>Assigned staff owner name<input name="ownerName" maxlength="150" required placeholder="Exact name used on plans and support items"></label><label>School email<input name="email" type="email" maxlength="254" required></label><label>School<select name="schoolId" required><option value="">Choose a school</option>${staff.schools.map((s) => `<option value="${e(s.id)}">${e(s.name)}</option>`).join('')}</select></label></div><p class="muted">Use a unique staff owner name within this school. This links the account to existing and future work assigned to that exact name. Keep the owner name stable; choose a distinctive name for staff with the same name.</p>${staffPermissions({ canEdit: true, canReassign: true })}<p class="form-error" role="alert" data-staff-error></p><button class="btn primary" ${!demo && !staff.configured ? 'disabled' : ''}>${demo ? 'Create demo invitation' : 'Send staff invitation'}</button></form>
  <h3>Staff access</h3>${staff.members.map((m) => `<form data-staff-member="${e(m.id)}" data-version="${m.version}" class="staff-access-entry"><h4>${e(m.ownerName)}</h4><p>${e(m.email)} · ${e(schoolName(m.schoolId))}</p><label class="ai-consent"><input type="checkbox" name="active" ${m.active ? 'checked' : ''}><span>Account active</span></label>${staffPermissions(m)}<p class="form-error" role="alert" data-staff-error></p><button class="btn small">Save staff permissions</button></form>`).join('') || '<p class="muted">No staff accounts yet. Accounts appear here after an invitation is accepted.</p>'}
  <h3>Invitations</h3>${staff.invitations.map((i) => `<div class="staff-access-entry"><strong>${e(i.ownerName)}</strong><p>${e(i.email)} · ${e(schoolName(i.schoolId))}</p><p>${e(i.state)} · expires ${e(new Date(i.expiresAt * 1000).toLocaleString('en-US', { timeZone: 'America/Denver' }))} (Denver)</p>${i.state === 'pending' ? `<button type="button" class="btn small" data-revoke-staff-invite="${e(i.id)}">Revoke invitation</button><p class="form-error" role="alert" data-staff-error></p>` : ''}</div>`).join('') || '<p class="muted">No invitations sent.</p>'}
  <h3>Settings audit log</h3><p class="muted">Recent staff access and district settings changes. Times are shown in UTC. Record edits and ownership changes also appear in Privacy & access → Activity history.</p>${audit.map((a) => `<div class="audit-row"><time>${e(a.created_at.replace('T', ' '))} UTC</time><div><strong>${e(a.action)}</strong><p class="muted">${e(a.actor)}</p></div></div>`).join('') || '<p class="muted">No settings changes recorded.</p>'}<p role="status" data-staff-status></p></section>`;
}
export function mountStaffPanel(root, { save, changed }) {
  const panel = root.querySelector('.account-staff');
  if (!panel) return;
  const run = async (form, path, body, method = 'POST') => {
    const error = form.querySelector('[data-staff-error]');
    error.textContent = '';
    const buttons = [...form.querySelectorAll('button')];
    buttons.forEach((b) => { b.disabled = true; });
    try { await changed(await save(path, body, method)); }
    catch (problem) { error.textContent = problem.message; }
    finally { buttons.forEach((b) => { b.disabled = false; }); }
  };
  const permissions = (form) => ({ canEdit: form.elements.canEdit.checked, canReassign: form.elements.canReassign.checked });
  panel.querySelector('[data-staff-invite]').addEventListener('submit', (event) => {
    event.preventDefault(); const form = event.currentTarget, d = new FormData(form);
    run(form, '/api/account/staff/invitations', { ownerName: d.get('ownerName'), email: d.get('email'), schoolId: d.get('schoolId'), ...permissions(form) });
  });
  for (const form of panel.querySelectorAll('[data-staff-member]')) form.addEventListener('submit', (event) => {
    event.preventDefault(); run(form, '/api/account/staff/' + form.dataset.staffMember, { active: form.elements.active.checked, version: Number(form.dataset.version), ...permissions(form) }, 'PUT');
  });
  for (const button of panel.querySelectorAll('[data-revoke-staff-invite]')) button.addEventListener('click', () => run(button.parentElement, '/api/account/staff/invitations/' + button.dataset.revokeStaffInvite, undefined, 'DELETE'));
}
