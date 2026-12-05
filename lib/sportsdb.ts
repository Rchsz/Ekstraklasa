import { readFile } from "node:fs/promises";
import path from "node:path";
import type { LeagueData, Match, MatchStatus } from "./types";
import { teamFromApi } from "./teams";
import { computeStandings } from "./standings";
import { warsawDate } from "./format";
import { applyLiveScores } from "./apiFootball";

// TheSportsDB: darmowe API, działa bez rejestracji (klucz testowy "123").
// Darmowy klucz ucina tabelę do 5 drużyn, dlatego tabelę liczymy sami z wyników kolejek.
// Limit darmowego klucza to 30 zapytań na minutę, więc zakończone kolejki trzymamy w data/.
const KEY = process.env.SPORTSDB_KEY || "123";
const BASE = `https://www.thesportsdb.com/api/v1/json/${KEY}`;
const LEAGUE_ID = 4422; // Polish Ekstraklasa
const MAX_ROUNDS = 34;

export interface SdbEvent {
  idEvent: string;
  intRound: string | null;
  strTimestamp: string | null; // UTC bez strefy, np. "2026-12-05T13:45:00"
  dateEvent: string | null;
  strTime: string | null;
  idHomeTeam: string;
  idAwayTeam: string;
  strHomeTeam: string;
  strAwayTeam: string;
  strHomeTeamBadge?: string | null;
  strAwayTeamBadge?: string | null;
  intHomeScore: string | null;
  intAwayScore: string | null;
  strStatus: string | null;
  strPostponed?: string | null;
  strVenue?: string | null;
}

/** Sezon w formacie TheSportsDB, np. "2026-2027". */
export function currentSeason(now = new Date()) {
  const y = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return `${y}-${y + 1}`;
}

const LIVE = ["1H", "HT", "2H", "ET", "BT", "P", "LIVE", "INT"];
const FINISHED = ["FT", "AET", "PEN", "AWD", "WO", "Match Finished"];
const LIVE_LABEL: Record<string, string> = { "1H": "1. połowa", HT: "przerwa", "2H": "2. połowa", ET: "dogrywka", P: "karne" };

function status(e: SdbEvent): MatchStatus {
  const s = e.strStatus ?? "";
  if (FINISHED.includes(s)) return "finished";
  if (LIVE.includes(s)) return "live";
  return "upcoming";
}

function kickoffIso(e: SdbEvent) {
  const ts = e.strTimestamp ?? `${e.dateEvent}T${e.strTime ?? "00:00:00"}`;
  return new Date(ts.endsWith("Z") || /[+-]\d\d:?\d\d$/.test(ts) ? ts : `${ts}Z`).toISOString();
}

export function toMatch(e: SdbEvent): Match {
  const st = status(e);
  const num = (v: string | null) => (v == null || v === "" ? undefined : Number(v));
  return {
    id: e.idEvent,
    home: teamFromApi(e.idHomeTeam, e.strHomeTeam, e.strHomeTeamBadge),
    away: teamFromApi(e.idAwayTeam, e.strAwayTeam, e.strAwayTeamBadge),
    kickoff: kickoffIso(e),
    status: st,
    liveLabel: st === "live" ? LIVE_LABEL[e.strStatus ?? ""] ?? "na żywo" : undefined,
    homeGoals: st === "upcoming" ? undefined : num(e.intHomeScore),
    awayGoals: st === "upcoming" ? undefined : num(e.intAwayScore),
    round: Number(e.intRound ?? 0),
    venue: e.strVenue ?? undefined,
  };
}

async function getJson(url: string, revalidate: number): Promise<{ events: SdbEvent[] | null }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { next: { revalidate } });
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`TheSportsDB ${res.status}`);
    return res.json();
  }
  throw new Error("TheSportsDB: przekroczony limit zapytań");
}

/** Zapis sezonu w repozytorium (data/), odświeżany skryptem `npm run update-data`. */
async function loadSnapshot(season: string): Promise<SdbEvent[]> {
  const file = process.env.SPORTSDB_FIXTURE || path.join(process.cwd(), "data", `ekstraklasa-${season}.json`);
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return [];
  }
}

const roundUrl = (round: number, season: string) => `${BASE}/eventsround.php?id=${LEAGUE_ID}&r=${round}&s=${season}`;
const isFinished = (e: SdbEvent) => FINISHED.includes(e.strStatus ?? "");
const startsBefore = (e: SdbEvent, t: number) => new Date(kickoffIso(e)).getTime() < t;

/**
 * Zakończone kolejki bierzemy z zapisu w repozytorium, a z API dociągamy tylko to, co może się zmienić:
 * kolejki z meczami trwającymi albo zaczynającymi się w ciągu 36 h oraz kolejki nowsze niż zapis.
 * Dzięki temu zwykle wystarczają 1-3 zapytania, a darmowy limit (30 na minutę) nie jest problemem.
 */
async function fetchSeasonEvents(season: string, now: Date): Promise<SdbEvent[]> {
  const snapshot = await loadSnapshot(season);
  if (process.env.SPORTSDB_OFFLINE === "1") return snapshot;

  const byRound = new Map<number, SdbEvent[]>();
  for (const e of snapshot) {
    const r = Number(e.intRound ?? 0);
    byRound.set(r, [...(byRound.get(r) ?? []), e]);
  }
  const soon = now.getTime() + 36 * 3600 * 1000;
  const hot = [...byRound.entries()]
    .filter(([, evs]) => evs.some((e) => !isFinished(e) && startsBefore(e, soon)))
    .map(([r]) => r);

  let budget = 8; // maksymalnie tyle zapytań na jedno odświeżenie strony
  try {
    for (const r of hot) {
      if (budget-- <= 0) break;
      const evs = (await getJson(roundUrl(r, season), 60)).events;
      if (evs?.length) byRound.set(r, evs);
    }

    // Kolejki, których nie ma jeszcze w zapisie, aż do pierwszej całkiem odległej.
    let r = Math.max(0, ...byRound.keys()) + 1;
    while (r <= MAX_ROUNDS && budget-- > 0) {
      const evs = (await getJson(roundUrl(r, season), 300)).events ?? [];
      if (evs.length === 0) break;
      byRound.set(r, evs);
      const earliest = Math.min(...evs.map((e) => new Date(kickoffIso(e)).getTime()));
      if (earliest > now.getTime() + 7 * 24 * 3600 * 1000) break;
      r++;
    }
  } catch (err) {
    // Limit zapytań albo brak sieci: zostajemy przy tym, co już mamy.
    if (byRound.size === 0) throw err;
    console.warn("[dane] Część kolejek nie została odświeżona:", err);
  }
  return [...byRound.values()].flat();
}

export async function fetchFromSportsDb(now = new Date()): Promise<LeagueData> {
  const season = currentSeason(now);
  const events = await fetchSeasonEvents(season, now);
  if (events.length === 0) throw new Error("Brak meczów w sezonie");

  // Ten sam mecz bywa w dwóch kolejkach (przełożone spotkania), więc usuwamy duplikaty.
  const matches = [...new Map(events.map((e) => [e.idEvent, toMatch(e)])).values()].sort((a, b) =>
    a.kickoff.localeCompare(b.kickoff),
  );

  // Opcjonalnie: dokładniejsze wyniki na żywo z API-Football (gdy jest klucz).
  await applyLiveScores(matches, now);

  const today = warsawDate(now);
  const todays = matches.filter((m) => warsawDate(new Date(m.kickoff)) === today);
  let spotlight = todays;
  if (spotlight.length === 0) {
    const next = matches.find((m) => m.status !== "finished" && m.kickoff > now.toISOString());
    spotlight = next ? matches.filter((m) => warsawDate(new Date(m.kickoff)) === warsawDate(new Date(next.kickoff))) : [];
  }

  // Bieżąca kolejka: ta z dzisiejszymi meczami, a w przeciwnym razie najbliższa niedokończona.
  const roundNo =
    spotlight[0]?.round ??
    matches.find((m) => m.status !== "finished")?.round ??
    matches[matches.length - 1].round;
  const roundMatches = matches.filter((m) => m.round === roundNo);

  return {
    source: "thesportsdb",
    season: season.replace(/-(\d\d)(\d\d)$/, "/$2"),
    spotlight,
    spotlightIsToday: todays.length > 0,
    round: { number: roundNo, matches: roundMatches },
    standings: computeStandings(matches),
    updatedAt: now.toISOString(),
  };
}
