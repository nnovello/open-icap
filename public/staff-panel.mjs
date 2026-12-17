import { escapeHtml as e } from './model.mjs';
const staffPermissions = (value) => `<fieldset data-educator-permissions ${value.role === 'school_admin' ? 'hidden' : ''}><legend>Educator permissions</legend><label class="ai-consent"><input type="checkbox" name="canEdit" ${value.canEdit ? 'checked' : ''}><span>Edit assigned records</span></label><label class="ai-consent"><input type="checkbox" name="canReassign" ${value.canReassign ? 'checked' : ''}><span>Change the owner of assigned items (requires editing)</span></label></fieldset>`;
const roleLabel = (role) => role === 'demo' ? 'Try It visitor · District Admin demo' : role === 'school_admin' ? 'School Admin' : 'Educator (staff)';
const demoEmailLink = (invite) => 'mailto:' + encodeURIComponent(invite.email) + '?subject=' + encodeURIComponent('You are invited to try Open ICAP') + '&body=' + encodeURIComponent(`You are invited to explore Open ICAP with fictional students and full District Admin demo controls.\n\nJoin Try It: ${invite.url}\n\nOur AI use will share one daily group allowance. The link is valid for 7 days. Our demo edits stay separate, and this invitation does not grant access to real district records.`);
const roleControl = (canManageAdmins, role = 'staff') => canManageAdmins
  ? `<label>Permission level<select name="role"><option value="staff" ${role === 'staff' ? 'selected' : ''}>Educator (staff)</option><option value="school_admin" ${role === 'school_admin' ? 'selected' : ''}>School Admin</option></select></label>`
  : `<input type="hidden" name="role" value="staff"><p>Permission level: Educator (staff)</p>`;
export function staffPanel(staff, audit = [], demo = false, includeAudit = true) {
  if (!staff?.canManage) return '';
  const schoolName = (id) => staff.schools.find((s) => s.id === id)?.name || id;
  const members = staff.members.map((m) => {
    const identity = `<h4>${e(m.ownerName)}</h4><p>${e(m.email || '')} · ${e(schoolName(m.schoolId))} · ${roleLabel(m.role)}</p>`;
    if (m.role === 'school_admin' && !staff.canManageAdmins) return `<div class="staff-access-entry">${identity}<p class="muted">${m.active ? 'Account active.' : 'Account inactive.'} District Admins manage School Admin rights.</p></div>`;
    return `<form data-staff-member="${e(m.id)}" data-version="${m.version}" class="staff-access-entry">${identity}${roleControl(staff.canManageAdmins, m.role || 'staff')}<label class="ai-consent"><input type="checkbox" name="active" ${m.active ? 'checked' : ''}><span>Account active</span></label>${staffPermissions(m)}${!m.email ? `<div data-educator-identity ${m.role === 'school_admin' ? 'hidden' : ''}><label>Assigned staff owner name<input name="ownerName" maxlength="150" value="${e(m.ownerName)}"></label><label>School email<input name="email" type="email" maxlength="254"></label><p class="muted">Enter the school email and exact owner name to link this account to assigned work when changing it to Educator.</p></div>` : ''}<p class="form-error" role="alert" data-staff-error></p><button class="btn small">Save access & permissions</button></form>`;
  }).join('');
  const inviteForm = demo ? `<form data-staff-invite data-demo-invite><div class="staff-invite-fields"><label>Recipient name<input name="ownerName" maxlength="150" required></label><label>Recipient email<input name="email" type="email" maxlength="254" required></label></div><p>Create a real invitation link and send it using your own email app, or copy it to share. No email service setup is needed. Their AI usage and yours share one daily group allowance, including Full AI and Safe AI. Inviting more people does not add AI capacity.</p><p class="form-error" role="alert" data-staff-error></p><button class="btn primary" ${!staff.configured ? 'disabled' : ''}>Create Try It invitation</button></form>` : `<form data-staff-invite><div class="staff-invite-fields"><label>Assigned staff owner name<input name="ownerName" maxlength="150" required placeholder="Exact name used on plans and support items"></label><label>School email<input name="email" type="email" maxlength="254" required></label><label>School<select name="schoolId" required><option value="">Choose a school</option>${staff.schools.map((s) => `<option value="${e(s.id)}">${e(s.name)}</option>`).join('')}</select></label>${roleControl(staff.canInviteAdmins ?? staff.canManageAdmins)}</div><p class="muted">Use a unique staff owner name within this school. This links Educator access to existing and future work assigned to that exact name. Keep the owner name stable; choose a distinctive name for staff with the same name.</p>${staffPermissions({ canEdit: true, canReassign: true })}<p class="form-error" role="alert" data-staff-error></p><button class="btn primary" ${!staff.configured ? 'disabled' : ''}>Send invitation</button></form>`;
  return `<section class="panel panel-pad account-staff" aria-labelledby="staff-access-title"><p class="eyebrow">TEAM ACCESS</p><h2 id="staff-access-title">Staff accounts & permissions</h2><p>District Admins can see across schools and change existing School Admin roles. School Admins can invite School Admins and Educators and manage Educator permissions within their own school. Educators (staff) can view portfolios where they own the plan or a support item; edit permissions apply only to their assigned work.</p><p>District Admins and School Admins can invite as many users as they need over time. Sending is paced to prevent spam and automated abuse. ${demo ? 'Invited visitors have full District Admin controls over fictional data.' : (staff.canInviteAdmins ?? staff.canManageAdmins) ? 'Choose School Admin or Educator access for each invitation.' : 'Your administrator manages invitations and access.'}</p><p class="account-notice">${demo ? `${staff.canManageAdmins ? 'Try It has full District Admin access to fictional data.' : 'You are previewing School Admin access to fictional data.'} ${staff.configured ? 'Share real invitation links through your own email app. Shared AI limits follow the invitation link across networks. Prepared invitations are listed for this browser session.' : 'Try It invitation sharing is not available on this installation.'} Permission changes affect this browser’s fictional workspace only.` : staff.configured ? 'Invitations are sent by email and expire after 7 days. The recipient must sign in with the invited school account.' : 'Your hosting operator must configure school sign-in and email delivery before invitations can be sent.'}</p>
  ${inviteForm}
  <h3>Team access</h3>${members || '<p class="muted">No school accounts yet. Accounts appear here after an invitation is accepted.</p>'}
  <h3>Invitations</h3>${staff.invitations.map((i) => `<div class="staff-access-entry"><strong>${e(i.ownerName)}</strong><p>${e(i.email)}${demo ? '' : ' · ' + e(schoolName(i.schoolId))} · ${roleLabel(i.role)}</p><p>${demo && i.state === 'ready' ? 'Ready to share' : e(i.state)} · expires ${e(new Date(i.expiresAt * 1000).toLocaleString('en-US', { timeZone: 'America/Denver' }))} (Denver)</p>${demo && i.url ? `<div data-demo-invitation><label>Invitation link<input type="text" readonly value="${e(i.url)}" aria-label="Invitation link for ${e(i.ownerName)}"></label><div class="actions"><a class="btn primary" href="${e(demoEmailLink(i))}">Send with your email app</a><button class="btn" type="button" data-copy-demo-invite>Copy invitation link</button></div><p class="form-error" role="status" data-demo-copy-status></p></div>` : ''}${!demo && i.state === 'pending'  && (i.canRevoke ?? (i.role !== 'school_admin' || staff.canManageAdmins)) ? `<button type="button" class="btn small" data-revoke-staff-invite="${e(i.id)}">Revoke invitation</button><p class="form-error" role="alert" data-staff-error></p>` : ''}</div>`).join('') || '<p class="muted">No invitations sent.</p>'}
  ${includeAudit ? `<h3>Settings audit log</h3><p class="muted">Recent staff access and district settings changes. Times are shown in UTC. Record edits and ownership changes also appear in Privacy & access → Activity history.</p>${audit.map((a) => `<div class="audit-row"><time>${e(a.created_at.replace('T', ' '))} UTC</time><div><strong>${e(a.action)}</strong><p class="muted">${e(a.actor)}</p></div></div>`).join('') || '<p class="muted">No settings changes recorded.</p>'}` : ""}<p role="status" data-staff-status></p></section>`;
}

export function staffAuditPanel(audit = []) {
  return `<section class="panel panel-pad account-activity" aria-labelledby="account-activity-title"><p class="eyebrow">ACCESS & SETTINGS</p><h2 id="account-activity-title">Settings activity</h2><p class="muted">Recent staff access and district settings changes. Times are shown in UTC. Record edits and ownership changes also appear in Privacy & access → Activity history.</p>${audit.map((a) => `<div class="audit-row"><time>${e(a.created_at.replace('T', ' '))} UTC</time><div><strong>${e(a.action)}</strong><p class="muted">${e(a.actor)}</p></div></div>`).join('') || '<p class="muted">No settings changes recorded.</p>'}</section>`;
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
  for (const form of panel.querySelectorAll('form')) {
    if (!form.elements.role) continue;
    const syncRole = () => {
      const educator = form.elements.role.value === 'staff';
      form.querySelector('[data-educator-permissions]').hidden = !educator;
      const identity = form.querySelector('[data-educator-identity]');
      if (identity) {
        identity.hidden = !educator;
        for (const input of identity.querySelectorAll('input')) input.required = educator;
      }
    };
    form.elements.role.addEventListener('change', syncRole);
    syncRole();
  }
  const permissions = (form) => ({ role: form.elements.role.value, canEdit: form.elements.canEdit.checked, canReassign: form.elements.canReassign.checked });
  panel.querySelector('[data-staff-invite]').addEventListener('submit', (event) => {
    event.preventDefault(); const form = event.currentTarget, d = new FormData(form);
    if (form.hasAttribute('data-demo-invite')) {
      run(form, '/api/demo/invitations', { ownerName: d.get('ownerName'), email: d.get('email') });
      return;
    }
    run(form, '/api/account/staff/invitations', { ownerName: d.get('ownerName'), email: d.get('email'), schoolId: d.get('schoolId'), ...permissions(form) });
  });
  for (const form of panel.querySelectorAll('[data-staff-member]')) form.addEventListener('submit', (event) => {
    event.preventDefault(); const form = event.currentTarget, d = new FormData(form);
    run(form, '/api/account/staff/' + form.dataset.staffMember, { active: form.elements.active.checked, version: Number(form.dataset.version), ...(form.elements.email ? { email: d.get('email'), ownerName: d.get('ownerName') } : {}), ...permissions(form) }, 'PUT');
  });
  for (const button of panel.querySelectorAll('[data-copy-demo-invite]')) button.addEventListener('click', async () => {
    const entry = button.closest('[data-demo-invitation]'), input = entry.querySelector('input');
    try { await navigator.clipboard.writeText(input.value); entry.querySelector('[data-demo-copy-status]').textContent = 'Invitation link copied.'; }
    catch { input.select(); entry.querySelector('[data-demo-copy-status]').textContent = 'Select and copy the invitation link above.'; }
  });
  for (const button of panel.querySelectorAll('[data-revoke-staff-invite]')) button.addEventListener('click', () => run(button.parentElement, '/api/account/staff/invitations/' + button.dataset.revokeStaffInvite, undefined, 'DELETE'));
}
