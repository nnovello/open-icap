// Invitation codes stay in memory and a server-verified HttpOnly cookie.
// URL fragments are not sent to the server or included in referrers.
const demoInvitationToken = location.hash.slice(1);
history.replaceState(null, '', '/demo-join');
const demoJoinButton = document.querySelector('#join-demo');
const demoJoinStatus = document.querySelector('#demo-invitation-status');
demoJoinButton.addEventListener('click', async () => {
  demoJoinButton.disabled = true;
  demoJoinStatus.textContent = '';
  try {
    const result = await fetch('/api/demo/invitations/accept', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: demoInvitationToken }) });
    const data = await result.json();
    if (!result.ok) throw Error(data.error || 'This invitation could not be joined.');
    location.replace('/demo?section=account');
  } catch (problem) { demoJoinStatus.textContent = problem.message; demoJoinButton.disabled = false; }
});
