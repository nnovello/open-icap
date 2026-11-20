// Keep the secret in memory. Fragments never reach HTTP logs or referrers.
const invitationToken = location.hash.slice(1);
history.replaceState(null, '', '/join');
const button = document.querySelector('#accept-invitation');
const status = document.querySelector('#invitation-status');
button.addEventListener('click', async () => {
  button.disabled = true;
  status.textContent = '';
  try {
    if (!/^[a-f0-9]{64}$/.test(invitationToken)) throw Error('Open the complete invitation link from your email.');
    const response = await fetch('/auth/invitation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: invitationToken }) });
    const result = await response.json();
    if (!response.ok) throw Error(result.error || 'Unable to create your account. Sign in with the invited school account.');
    location.replace('/app');
  } catch (problem) { status.textContent = problem.message; button.disabled = false; }
});
