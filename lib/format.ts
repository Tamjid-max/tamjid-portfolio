const MONTH = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const YEAR = new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "UTC" });
const DAY = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatMonth = (d?: string | null) => (d ? MONTH.format(new Date(d)) : "");
export const formatDay = (d?: string | null) => (d ? DAY.format(new Date(d)) : "");

export function formatRange(start?: string | null, end?: string | null, expected?: boolean | null) {
  if (!start && !end) return "";
  // Ranges show years only: most CV dates are known to the year, not the month.
  const year = (d: string) => YEAR.format(new Date(d));
  const to = end ? `${year(end)}${expected ? " (expected)" : ""}` : "Present";
  if (start && end && year(start) === year(end)) return to;
  return start ? `${year(start)} – ${to}` : to;
}
