// Shared workflow rules. Authorization, timestamps and durable history are
// enforced by the server; the fictional demo uses the same transition rules.
export const privacyChannels = { secure_portal: 'Approved secure portal', encrypted_transfer: 'Approved encrypted transfer', in_person: 'In person', postal: 'Approved postal delivery', other_approved: 'Other approved secure channel' };
export const privacyMethods = { school_record: 'School-held verification record', in_person: 'In-person verification', approved_channel: 'Established approved channel', other: 'Other district-approved method' };
export function privacyWorkflow(request) {
  if (request.workflow && typeof request.workflow === 'object') return request.workflow;
  try { return JSON.parse(request.workflow || '{}'); } catch { return {}; }
}
export const privacyCaseDate = (timestamp = new Date().toISOString()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(timestamp));
export const privacyComplete = (request) => ['Responded', 'Closed'].includes(request.status);
export function privacyNextAction(request) {
  const w = privacyWorkflow(request);
  if (request.status === 'Closed') return 'Completed';
  if (request.status === 'Responded') return 'Review and close';
  if (!w.verification) return request.status === 'Verified · in progress' ? 'Record verification details' : 'Verify identity and rights';
  if (!w.response) return request.type === 'Correction' ? 'Review correction and prepare response' : 'Review record and prepare response';
  if (request.record_version && w.response.recordVersion !== request.record_version) return 'Review changed record and prepare again';
  return 'Deliver reviewed response';
}
const privacyRequiredText = (value, label, max = 1000) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) throw Error(`Enter ${label} (up to ${max} characters).`);
  return value.trim();
};
export function advancePrivacyRequest(request, action, data, actor, timestamp = new Date().toISOString()) {
  const w = structuredClone(privacyWorkflow(request));
  let status = request.status, note = request.note || '';
  const stamp = { at: timestamp, by: actor.name, actorId: actor.id };
  if (status === 'Closed' && !['reopen', 'assign', 'note'].includes(action)) throw Error('Reopen this request before changing its workflow.');
  if (status === 'Responded' && ['verify', 'prepare', 'deliver'].includes(action)) throw Error('Reopen this request before revising its response.');
  switch (action) {
    case 'assign':
      w.owner = data.ownerId ? { id: data.ownerId, name: data.ownerName } : null;
      break;
    case 'note': note = privacyRequiredText(data.note, 'a process note', 2000); break;
    case 'verify':
      if (!Object.hasOwn(privacyMethods,data.method) || !['Parent / guardian', 'Eligible student', 'Authorized representative'].includes(data.rightsHolder) || data.confirmed !== true) throw Error('Confirm identity, educational-record rights and any required authority.');
      w.verification = { ...stamp, method: data.method, rightsHolder: data.rightsHolder, reference: privacyRequiredText(data.reference, 'a verification reference', 500) };
      // A changed verification requires a fresh review before delivery.
      w.response = null; w.delivery = null; w.closure = null;
      status = 'Verified · in progress'; break;
    case 'prepare':
      if (!w.verification) throw Error('Record identity and rights verification before preparing the response.');
      if (!['fulfilled', 'partial', 'declined'].includes(data.decision) || data.reviewed !== true) throw Error('Choose a response decision and confirm the disclosure review.');
      w.response = { ...stamp, decision: data.decision, summary: privacyRequiredText(data.summary, 'the response scope and decision', 2000), reviewed: true, recordVersion: data.recordVersion };
      w.delivery = null; status = 'Verified · in progress'; break;
    case 'deliver': {
      if (!w.verification || !w.response) throw Error('Verify rights and record the reviewed response before recording delivery.');
      const date = data.date;
      if (!Object.hasOwn(privacyChannels,data.channel) || data.recipientVerified !== true) throw Error('Choose the secure delivery channel and confirm the verified recipient.');
      if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date + 'T12:00:00Z').toISOString().slice(0,10) !== date || date < request.received || date > privacyCaseDate(timestamp)) throw Error('Delivery must be a valid date between receipt and today.');
      w.delivery = { ...stamp, date, channel: data.channel, reference: privacyRequiredText(data.reference, 'the delivery reference', 500), recipientVerified: true };
      status = 'Responded'; break;
    }
    case 'close':
      if (!['responded', 'withdrawn', 'no_disclosure'].includes(data.outcome)) throw Error('Choose a closure outcome.');
      if (data.outcome === 'responded' && (status !== 'Responded' || !w.delivery)) throw Error('Record delivery before closing as responded.');
      if (status === 'Responded' && data.outcome !== 'responded') throw Error('This request already has a response. Close it as responded or reopen it.');
      w.closure = { ...stamp, outcome: data.outcome, reason: privacyRequiredText(data.reason, 'the closure decision and authority', 1000) };
      status = 'Closed'; break;
    case 'reopen':
      if (!privacyComplete(request)) throw Error('This request is already open.');
      w.reopened = { ...stamp, reason: privacyRequiredText(data.reason, 'the reason for reopening', 1000) };
      w.response = null; w.delivery = null; w.closure = null;
      status = w.verification ? 'Verified · in progress' : 'Identity review'; break;
    default: throw Error('Choose a supported request action.');
  }
  return { ...request, workflow: w, status, note, version: (request.version || 1) + 1 };
}
