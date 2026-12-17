const labels = { district_admin: "District Admin", school_admin: "School Admin", staff: "Educator" };

export function demoRoleMarkup(role) {
  return `<div class="demo-role"><span class="demo-pill"><i></i>FICTIONAL DATA</span>
    <select aria-label="Demo role" data-demo-role>${Object.entries(labels).map(([value, label]) =>
      `<option value="${value}"${role === value ? " selected" : ""}>${label}</option>`).join("")}</select></div>`;
}

// Keep edits, additions and deletions when leaving a filtered view. Only
// fictional records outside that view need to be put back on the next switch.
function narrow(state, key, matches) {
  const hidden = [];
  state[key] = state[key].filter((row, index) => {
    if (matches(row)) return true;
    hidden.push({ index, row });
    return false;
  });
  return () => {
    for (const { index, row } of hidden) state[key].splice(index, 0, row);
  };
}

export function createDemoSwitcher(state) {
  if (!state.demo) throw Error("Role previews require the fictional workspace.");
  const district = state.session;
  const directory = state.account.staff;
  const schools = directory.schools;
  let restore = [];
  return role => {
    if (!state.demo || !Object.hasOwn(labels, role) || role === state.session.role) return false;
    for (const reset of restore) reset();
    restore = [];
    const admin = role === "district_admin";
    const educator = role === "staff";
    const member = directory.members.find(m => m.id === (educator ? "demo-educator" : "demo-school-admin"));
    state.session = admin ? district : {
      ...district, role, id: member.id, name: member.ownerName, ownerName: member.ownerName,
      schoolId: member.schoolId, canEdit: member.canEdit, canReassign: member.canReassign
    };
    state.account.canManage = admin;
    directory.canManage = !educator;
    directory.canManageAdmins = admin;
    directory.schools = admin ? schools : schools.filter(s => s.id === member.schoolId);
    state.schoolOptions = directory.schools.map(s => s.name);
    if (!admin) {
      restore.push(narrow(state, "students", student => state.schoolOptions.includes(student.school) &&
        (!educator || student.owner === member.ownerName || student.supports.some(item => item.owner === member.ownerName))));
      const ids = new Set(state.students.map(s => s.id));
      restore.push(narrow(state, "requests", request => !educator && ids.has(request.student_id)));
    }
    Object.assign(state, {
      school: "", grade: "", owner: "", academicYear: "", search: "", rosterPage: 0, queueFilter: "",
      workspaceQuery: "", workspaceFiles: [], taskDetail: null, taskView: "active",
      privacySelected: null, privacyDetail: null, privacyError: "",
      privacyFilters: { view: "open", type: "", search: "", page: 0 },
      worksheetProgress: { assignmentKey: "", grade: "", school: "", status: "pending", page: 0 }
    });
    return true;
  };
}
