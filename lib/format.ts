const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MS_PER_DAY = 86_400_000;

/** Bangladeshi Taka with lakh grouping, e.g. ৳4,82,000. */
export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-IN")}`;
}

export function isValidISODate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function toUTCDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function addDays(iso: string, amount: number): string {
  const date = toUTCDate(iso);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

/** "Dec 26" */
export function formatShort(iso: string): string {
  const date = toUTCDate(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

/** "Fri, Dec 26" */
export function formatWeekday(iso: string): string {
  const date = toUTCDate(iso);
  return `${WEEKDAYS[date.getUTCDay()]}, ${formatShort(iso)}`;
}

export function weekdayShort(iso: string): string {
  return WEEKDAYS[toUTCDate(iso).getUTCDay()];
}

export function dayOfMonth(iso: string): number {
  return toUTCDate(iso).getUTCDate();
}

/** Inclusive rental days: a Dec 26 pickup and Dec 28 return counts as 3 days. */
export function inclusiveDays(start: string, end: string): number {
  return Math.round((toUTCDate(end).getTime() - toUTCDate(start).getTime()) / MS_PER_DAY) + 1;
}

export function formatRange(start: string, end: string): string {
  return start === end ? formatShort(start) : `${formatShort(start)} – ${formatShort(end)}`;
}

export function getUpcomingDates(from: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => addDays(from, index));
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
