const MONTH = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const DAY = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatMonth = (d?: string | null) => (d ? MONTH.format(new Date(d)) : "");
export const formatDay = (d?: string | null) => (d ? DAY.format(new Date(d)) : "");

export function formatRange(start?: string | null, end?: string | null, expected?: boolean | null) {
  if (!start && !end) return "";
  const to = end ? `${formatMonth(end)}${expected ? " (expected)" : ""}` : "Present";
  return start ? `${formatMonth(start)} – ${to}` : to;
}
