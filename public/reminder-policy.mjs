export const REMINDER_FREQUENCIES = { 0: "Off · no routine reminders", 1: "Every week", 2: "Every 2 weeks", 4: "Every 4 weeks" };
export const REMINDER_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export function defaultReminders() {
  return { everyWeeks: 0, weekday: 1, hour: 9, timeZone: "America/Denver", criticalDays: [], recipients: [], version: 0 };
}
export function validateReminders(input) {
  const invalid = (message) => { throw new Error(message); };
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      Object.keys(input).some((key) => !["everyWeeks", "weekday", "hour", "timeZone", "criticalDays", "recipients", "version"].includes(key)))
    invalid("Invalid reminder settings.");
  if (![0, 1, 2, 4].includes(input.everyWeeks) || !Number.isInteger(input.weekday) || input.weekday < 0 || input.weekday > 6 ||
      !Number.isInteger(input.hour) || input.hour < 0 || input.hour > 23 || !Number.isSafeInteger(input.version) || input.version < 0)
    invalid("Choose a reminder frequency, day, hour and current settings version.");
  try {
    if (typeof input.timeZone !== "string" || input.timeZone.length > 80) throw Error();
    new Intl.DateTimeFormat("en-US", { timeZone: input.timeZone }).format();
  } catch { invalid("Enter a valid time zone, such as America/Denver."); }
  if (!Array.isArray(input.criticalDays) || input.criticalDays.length > 2 || input.criticalDays.some((day) => ![1, 7].includes(day)) ||
      new Set(input.criticalDays).size !== input.criticalDays.length)
    invalid("Critical-date reminders can be sent 1 day or 1 week before the due date.");
  if (!Array.isArray(input.recipients) || input.recipients.length > 200) invalid("Add up to 200 staff email entries.");
  const seen = new Set();
  const recipients = input.recipients.map((entry) => {
    if (!entry || typeof entry !== "object" || Object.keys(entry).some((key) => !["name", "email", "schoolId"].includes(key)) ||
        typeof entry.name !== "string" || !entry.name.trim() || entry.name.length > 150 ||
        typeof entry.schoolId !== "string" || !entry.schoolId || entry.schoolId.length > 80 ||
        typeof entry.email !== "string" || entry.email.length > 254 || !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9.-]*[a-zA-Z0-9])?\.[a-zA-Z]{2,}$/.test(entry.email))
      invalid("Each staff entry needs an assigned owner name, a valid email and a school.");
    const key = JSON.stringify([entry.schoolId, entry.name.trim()]);
    if (seen.has(key)) invalid("Each assigned owner can have only one email per school.");
    seen.add(key);
    return { name: entry.name.trim(), email: entry.email.toLowerCase(), schoolId: entry.schoolId };
  });
  if ((input.everyWeeks || input.criticalDays.length) && !recipients.length)
    invalid("Add at least one assigned staff email before enabling reminders.");
  return { everyWeeks: input.everyWeeks, weekday: input.weekday, hour: input.hour, timeZone: input.timeZone,
    criticalDays: [...input.criticalDays].sort((a, b) => b - a), recipients, version: input.version };
}
