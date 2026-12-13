import type { Schedule } from "./registry";

/** India has no daylight saving, so IST is a fixed UTC+05:30. */
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Grace after a scheduled time before a run counts as missed. */
export const MISSED_GRACE_MS = 45 * 60 * 1000;

function istParts(t: number) {
  const d = new Date(t + IST_OFFSET_MS);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), day: d.getUTCDate(), weekday: d.getUTCDay() };
}

function istTime(y: number, m: number, day: number, hour: number, minute: number) {
  return Date.UTC(y, m, day, hour, minute) - IST_OFFSET_MS;
}

/** The most recent scheduled time at or before `now`, or null if the schedule has no fixed time. */
export function previousRun(s: Schedule, now: number): number | null {
  if (s.kind === "on-demand") return null;
  if (s.kind === "weekly" && s.hour === undefined) return null;
  const hour = s.hour ?? 0;
  const minute = s.minute ?? 0;
  const p = istParts(now);
  let t = istTime(p.y, p.m, p.day, hour, minute);
  if (s.kind === "daily") return t <= now ? t : t - DAY_MS;
  // weekly
  const back = (p.weekday - s.weekday + 7) % 7;
  t -= back * DAY_MS;
  return t <= now ? t : t - 7 * DAY_MS;
}

export function nextRun(s: Schedule, now: number): number | null {
  const prev = previousRun(s, now);
  if (prev === null) return null;
  return prev + (s.kind === "daily" ? DAY_MS : 7 * DAY_MS);
}

export function describeSchedule(s: Schedule): string {
  const hhmm = (h = 0, m = 0) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} IST`;
  if (s.kind === "daily") return `Daily ${hhmm(s.hour, s.minute)}`;
  if (s.kind === "weekly") {
    const day = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"][s.weekday];
    return s.hour === undefined ? day : `${day} ${hhmm(s.hour, s.minute)}`;
  }
  return "When started";
}

const fmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatIST(t: number | string | null | undefined): string {
  if (t === null || t === undefined) return "—";
  const ms = typeof t === "string" ? Date.parse(t) : t;
  if (Number.isNaN(ms)) return "—";
  return `${fmt.format(ms)} IST`;
}

export function timeAgo(t: string | number | undefined, now: number): string {
  if (t === undefined) return "never";
  const ms = typeof t === "string" ? Date.parse(t) : t;
  const s = Math.max(0, Math.round((now - ms) / 1000));
  if (s < 10) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export function timeUntil(t: number, now: number): string {
  const m = Math.round((t - now) / 60000);
  if (m <= 0) return "now";
  if (m < 60) return `in ${m}m`;
  const h = Math.floor(m / 60);
  if (h < 48) return `in ${h}h ${m % 60}m`;
  return `in ${Math.round(h / 24)}d`;
}
