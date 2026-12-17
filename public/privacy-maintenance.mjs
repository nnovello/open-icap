// Maintenance dialogs use the existing reveal gate and authenticated API.
export async function correctionDialog(request, student, documents, ui) {
  const { field, area, options, open, submit } = ui;
  const choices = [['fields', 'Student profile and plan'], ...documents.flatMap((d) => [['replacement:' + d.id, 'Add a corrected copy: ' + d.filename], ['metadata:' + d.id, 'Correct file details: ' + d.filename], ['remove:' + d.id, 'Remove mistaken file: ' + d.filename]]), ...(student.learningActivities || []).map((a) => ['worksheet:' + a.id, 'Remove mistaken worksheet: ' + a.resourceId])];
  open('Choose a correction', 'This action is linked to the verified request. Ordinary planning access is not required.', options('Record to correct', 'target', choices, 'fields'), async (choice) => {
    ui.next(() => {
      const [kind, objectId] = choice.target.split(':');
      let fields;
      if (kind === 'fields') fields = field('Student name', 'name', student.name) + options('Grade', 'grade', [9,10,11,12], student.grade) + area('Postsecondary goal', 'goal', student.goal, false) + area('Yearly benchmark', 'benchmark', student.benchmark, false) + area('Student perspective', 'studentVoice', student.studentVoice, false) + area('Agreed next step', 'nextStep', student.nextStep, false);
      else if (kind === 'metadata') {
        const document = documents.find((d) => d.id === objectId);
        fields = field('Filename · keep the file extension', 'filename', document.filename) + area('Evidence note', 'evidenceNote', document.note, false);
      } else if (kind === 'replacement') fields = '<label>Corrected evidence file<input type="file" name="correctedFile" accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.heif" required></label><p>The original remains available until a separate approved removal. New evidence needs staff review.</p>';
      else fields = '<label class="checkbox-label"><input name="confirm" type="checkbox" required> I authorize targeted removal, have reviewed preservation duties and will handle backup and external copies through the approved process.</label>';
      fields += area('Correction decision and authority · avoid unnecessary personal detail', 'note', '', true);
      open(kind === 'fields' ? 'Correct student information' : kind === 'metadata' ? 'Correct evidence details' : kind === 'replacement' ? 'Add a corrected evidence copy' : 'Remove a mistaken record', 'Other open requests and retention holds block removal. Corrections remain in the full-record history. This does not certify disposal of backups or external copies.', fields, async (data) => {
        const body = { requestId: request.id, version: student.version, note: data.note, kind: kind === 'fields' ? 'fields' : kind === 'worksheet' ? 'worksheet' : 'evidence' };
        if (kind === 'replacement') Object.assign(body, { operation: 'corrected-copy', documentId: objectId, file: data.correctedFile });
        else if (kind === 'fields') body.patch = { name: data.name, grade: Number(data.grade), goal: data.goal, benchmark: data.benchmark, studentVoice: data.studentVoice, nextStep: data.nextStep };
        else if (kind === 'worksheet') Object.assign(body, { operation: 'remove', activityId: objectId, confirm: data.confirm === 'on' });
        else Object.assign(body, { documentId: objectId, operation: kind === 'metadata' ? 'metadata' : 'remove', ...(kind === 'metadata' ? { patch: { filename: data.filename, note: data.evidenceNote } } : { confirm: data.confirm === 'on' }) });
        await submit(body);
      }, kind === 'fields' || kind === 'metadata' || kind === 'replacement' ? 'Save correction' : 'Remove record');
    });
  }, 'Continue');
}

export function lifecycleDialog(current, ui) {
  const { field, area, options, open, submit } = ui;
  open('Service end and record retrieval', 'Record the dates in the signed agreement. Retrieval mode stops ordinary planning, inference and reminders. It preserves scoped access, corrections, holds and approved deletion. Billing cancellation alone does not establish contract termination.', options('Service state', 'state', [['retrieval','Retrieval and correction only'],['active','Active service under approved agreement']], current.state) + field('Agreement end date · required for retrieval mode', 'endedAt', current.ended_at, 'date', false) + field('Retrieval period ends', 'retrievalUntil', current.retrieval_until, 'date', false) + field('Active-data destruction due', 'destructionDue', current.destruction_due, 'date', false) + area('Agreement or authority reference · no student information', 'authorityReference', current.authority_reference), async (data) => submit({ ...data, version: current.version }), 'Save service state');
}
