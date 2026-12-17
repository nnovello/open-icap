export function createDisplayPrivacyIdleTimer(eventTarget, onIdle) {
  let visible = false;
  let timer;
  const activityEvents = ["mousemove", "mousedown", "wheel", "pointerdown", "touchstart", "keydown"];
  const reset = () => {
    clearTimeout(timer);
    if (!visible) return;
    timer = setTimeout(() => {
      visible = false;
      onIdle();
    }, 10_000);
  };
  for (const event of activityEvents)
    eventTarget.addEventListener(event, reset, { capture: true, passive: true });
  return {
    setVisible(value) {
      visible = value;
      reset();
    },
    dispose() {
      visible = false;
      clearTimeout(timer);
      for (const event of activityEvents) eventTarget.removeEventListener(event, reset, true);
    },
  };
}

// Presentation masking only. Original records stay intact for authorized edits
// and exports. Visibility is deliberately never persisted between page loads.
export function createDisplayPrivacy() {
  const students = new Map();
  const alias = (map, key, label) => {
    if (!map.has(key)) map.set(key, `${label} ${String(map.size + 1).padStart(3, "0")}`);
    return map.get(key);
  };
  return {
    visible: false,
    student(student) {
      return this.visible ? student.name : alias(students, student.id, "Student");
    },
    text(value, hidden = "Hidden · reveal to view") {
      return this.visible ? value : hidden;
    },
    avatar(name) {
      return this.visible ? name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("") : "••";
    },
  };
}
