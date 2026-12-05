import type { Match } from "./types";

const TZ = "Europe/Warsaw";

export const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));

export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("pl-PL", { weekday: "long", day: "numeric", month: "long", timeZone: TZ }).format(d);

export const formatShortDate = (iso: string) =>
  new Intl.DateTimeFormat("pl-PL", { weekday: "short", day: "numeric", month: "short", timeZone: TZ }).format(new Date(iso));

/** Data w Polsce w formacie RRRR-MM-DD. */
export const warsawDate = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: TZ }).format(d);

export function scoreOrTime(m: Match, sep = "–") {
  if (m.status === "upcoming") return formatTime(m.kickoff);
  return `${m.homeGoals ?? 0}${sep}${m.awayGoals ?? 0}`;
}
