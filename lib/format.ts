import type { Match } from "./types";

export const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Warsaw" }).format(new Date(iso));

export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("pl-PL", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Warsaw" }).format(d);

export function scoreOrTime(m: Match, sep = "–") {
  if (m.status === "upcoming") return formatTime(m.kickoff);
  return `${m.homeGoals ?? 0}${sep}${m.awayGoals ?? 0}`;
}
