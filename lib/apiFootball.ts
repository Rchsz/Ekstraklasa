import type { LeagueData, Match, MatchStatus, StandingRow } from "./types";
import { findTeam } from "./teams";

// API-Football (api-sports.io). Ekstraklasa ma tu identyfikator ligi 106.
// Dokumentacja: https://www.api-football.com/documentation-v3
const BASE = "https://v3.football.api-sports.io";
const LEAGUE_ID = 106;
const TZ = "Europe/Warsaw";

/** Sezon w API to rok jego rozpoczęcia, np. 2026 dla 2026/27. */
export function currentSeason(now = new Date()) {
  return now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
}

async function call<T>(path: string, key: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "x-apisports-key": key },
    // Plan darmowy ma 100 zapytań dziennie, więc odświeżamy co 2 minuty.
    next: { revalidate: 120 },
  });
  if (!res.ok) throw new Error(`API-Football ${res.status}`);
  const json = await res.json();
  const errors = json.errors && Object.keys(json.errors).length ? json.errors : null;
  if (errors) throw new Error(`API-Football: ${JSON.stringify(errors)}`);
  return json.response as T;
}

function mapStatus(short: string): MatchStatus {
  if (["FT", "AET", "PEN", "AWD", "WO"].includes(short)) return "finished";
  if (["1H", "HT", "2H", "ET", "BT", "P", "LIVE", "INT"].includes(short)) return "live";
  return "upcoming";
}

// Minimalne typy odpowiedzi, tylko pola, których używamy.
interface ApiFixture {
  fixture: { id: number; date: string; status: { short: string; elapsed: number | null }; venue: { city: string | null } };
  league: { round: string };
  teams: { home: { name: string }; away: { name: string } };
  goals: { home: number | null; away: number | null };
}
interface ApiStanding {
  league: {
    standings: {
      rank: number;
      team: { name: string };
      points: number;
      goalsDiff: number;
      form: string | null;
      all: { played: number; win: number; draw: number; lose: number; goals: { for: number; against: number } };
    }[][];
  };
}

export async function fetchFromApiFootball(key: string): Promise<LeagueData> {
  const season = currentSeason();
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ }).format(new Date()); // YYYY-MM-DD

  const [fixtures, standingsRes] = await Promise.all([
    call<ApiFixture[]>(`/fixtures?league=${LEAGUE_ID}&season=${season}&date=${date}&timezone=${TZ}`, key),
    call<ApiStanding[]>(`/standings?league=${LEAGUE_ID}&season=${season}`, key),
  ]);

  const today: Match[] = fixtures.map((f) => {
    const status = mapStatus(f.fixture.status.short);
    return {
      id: String(f.fixture.id),
      home: findTeam(f.teams.home.name, f.fixture.venue.city ?? undefined),
      away: findTeam(f.teams.away.name),
      kickoff: f.fixture.date,
      status,
      minute: f.fixture.status.elapsed ?? undefined,
      homeGoals: f.goals.home ?? undefined,
      awayGoals: f.goals.away ?? undefined,
      round: f.league.round.replace("Regular Season - ", "Kolejka "),
    };
  });

  const table = standingsRes[0]?.league.standings[0] ?? [];
  const standings: StandingRow[] = table.map((r) => ({
    position: r.rank,
    team: findTeam(r.team.name),
    played: r.all.played,
    won: r.all.win,
    drawn: r.all.draw,
    lost: r.all.lose,
    goalsFor: r.all.goals.for,
    goalsAgainst: r.all.goals.against,
    points: r.points,
    // API podaje formę od najnowszego meczu, my pokazujemy od najstarszego.
    form: (r.form ?? "").slice(0, 5).split("").reverse().filter((c): c is "W" | "D" | "L" => "WDL".includes(c)),
  }));

  return {
    source: "api-football",
    season: `${season}/${String(season + 1).slice(2)}`,
    today,
    standings,
    updatedAt: new Date().toISOString(),
  };
}
