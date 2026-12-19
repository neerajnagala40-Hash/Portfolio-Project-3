// Week helpers for the planner. A week runs Monday–Sunday and is keyed by its
// Monday's date, e.g. "2026-12-14". Local time is used (the user's own calendar).
// Why `new Date(y, m, d + n)` instead of adding milliseconds: it stays correct
// across daylight-saving changes, when a day is 23 or 25 hours long.

export const DAYS = [
  { key: 'mon', label: 'Monday', short: 'Mon' },
  { key: 'tue', label: 'Tuesday', short: 'Tue' },
  { key: 'wed', label: 'Wednesday', short: 'Wed' },
  { key: 'thu', label: 'Thursday', short: 'Thu' },
  { key: 'fri', label: 'Friday', short: 'Fri' },
  { key: 'sat', label: 'Saturday', short: 'Sat' },
  { key: 'sun', label: 'Sunday', short: 'Sun' }
];

export const MEALS = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' }
];

function pad(n) {
  return String(n).padStart(2, '0');
}

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDateKey(key) {
  const match = KEY_PATTERN.exec(key || '');
  if (!match) return false;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return toDateKey(date) === key;
}

export function fromDateKey(key) {
  const match = KEY_PATTERN.exec(key);
  if (!match) throw new Error(`Invalid date key: ${key}`);
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function mondayKey(date) {
  // getDay(): Sunday 0 … Saturday 6. Days since Monday: (day + 6) % 7.
  const back = (date.getDay() + 6) % 7;
  return toDateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() - back));
}

export function addDays(key, days) {
  const d = fromDateKey(key);
  return toDateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
}

export function addWeeks(weekKey, weeks) {
  return addDays(weekKey, weeks * 7);
}

export function weekDays(weekKey) {
  return DAYS.map(function withDate(day, index) {
    return { ...day, date: addDays(weekKey, index) };
  });
}

export function slotKey(dayKey, mealKey) {
  return `${dayKey}-${mealKey}`;
}

export function isValidSlotKey(key) {
  const parts = String(key).split('-');
  return parts.length === 2
    && DAYS.some(function sameDay(d) { return d.key === parts[0]; })
    && MEALS.some(function sameMeal(m) { return m.key === parts[1]; });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatShortDate(key) {
  const d = fromDateKey(key);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function formatWeekRange(weekKey) {
  const start = fromDateKey(weekKey);
  const end = fromDateKey(addDays(weekKey, 6));
  const startText = start.getMonth() === end.getMonth()
    ? String(start.getDate())
    : `${start.getDate()} ${MONTHS[start.getMonth()]}`;
  const yearText = end.getFullYear();
  return `${startText} – ${end.getDate()} ${MONTHS[end.getMonth()]} ${yearText}`;
}
