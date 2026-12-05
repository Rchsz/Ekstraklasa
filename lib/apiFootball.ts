import type { Match, MatchStatus } from "./types";
import { TEAMS } from "./teams";
import { warsawDate } from "./format";

// API-Football (api-sports.io), opcjonalnie: klucz w API_FOOTBALL_KEY.
// Darmowy plan nie daje dostępu do bieżącego sezonu przez ?league=&season=,
// ale zapytanie o wszystkie mecze z danego dnia (?date=) działa. Z niego bierzemy
// minutę i wynik dzisiejszych meczów Ekstraklasy (liga 106).
// Limit darmowego planu: 100 zapytań dziennie, dlatego trzymamy własny cache:
// 5 minut w trakcie meczów, 60 minut poza nimi, a w dni bez meczów nie pytamy wcale.
const BASE = "https://v3.football.api-sports.io";
const LEAGUE_ID = 106;

interface ApiFixture {
  fixture: { id: number; date: string; status: { short: string; elapsed: number | null } };
  league: { id: number };
  teams: { home: { name: string }; away: { name: string } };
  goals: { home: number | null; away: number | null };
}

let cache: { key: string; at: number; data: ApiFixture[] } | null = null;

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l");

// Słowo kluczowe z nazwy klubu, które występuje też w nazwie z API-Football (np. "Lech Poznan").
const KEYWORDS: [string, string][] = Object.entries(TEAMS).map(([id, t]) => {
  const n = normalize(t.name);
  const key = n.startsWith("wisla") || n.startsWith("gks") ? n : n.split(" ")[0];
  return [id, key.replace("-", " ")];
});

function teamId(apiName: string) {
  const n = normalize(apiName).replace("-", " ");
  return KEYWORDS.find(([, k]) => n.includes(k))?.[0];
}

function status(short: string): MatchStatus {
  if (["FT", "AET", "PEN", "AWD", "WO"].includes(short)) return "finished";
  if (["1H", "HT", "2H", "ET", "BT", "P", "LIVE", "INT", "SUSP"].includes(short)) return "live";
  return "upcoming";
}

async function todaysFixtures(key: string, date: string, ttlMs: number): Promise<ApiFixture[]> {
  if (cache && cache.key === date && Date.now() - cache.at < ttlMs) return cache.data;
  const res = await fetch(`${BASE}/fixtures?date=${date}&timezone=Europe/Warsaw`, {
    headers: { "x-apisports-key": key },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`API-Football ${res.status}`);
  const json = await res.json();
  if (json.errors && Object.keys(json.errors).length) throw new Error(`API-Football: ${JSON.stringify(json.errors)}`);
  const data = (json.response as ApiFixture[]).filter((f) => f.league.id === LEAGUE_ID);
  cache = { key: date, at: Date.now(), data };
  return data;
}

/**
 * Nadpisuje stan i wynik dzisiejszych meczów danymi z API-Football (dokładna minuta, szybsze wyniki).
 * Nic nie robi bez klucza albo gdy dziś nie ma meczów. Błędy API nie psują strony.
 */
export async function applyLiveScores(matches: Match[], now: Date) {
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) return;
  const today = warsawDate(now);
  const todays = matches.filter((m) => warsawDate(new Date(m.kickoff)) === today);
  if (todays.length === 0) return;

  // Czy jakiś mecz trwa albo zaraz się zacznie (wtedy odświeżamy co 5 minut)?
  const t = now.getTime();
  const busy = todays.some((m) => {
    const k = new Date(m.kickoff).getTime();
    return t > k - 15 * 60_000 && t < k + 150 * 60_000;
  });

  try {
    const fixtures = await todaysFixtures(key, today, busy ? 5 * 60_000 : 60 * 60_000);
    for (const f of fixtures) {
      const home = teamId(f.teams.home.name);
      const away = teamId(f.teams.away.name);
      const m = todays.find((x) => x.home.id === home && x.away.id === away);
      if (!m) continue;
      m.status = status(f.fixture.status.short);
      m.homeGoals = f.goals.home ?? undefined;
      m.awayGoals = f.goals.away ?? undefined;
      if (m.status === "live") {
        m.liveLabel = f.fixture.status.short === "HT" ? "przerwa" : f.fixture.status.elapsed ? `${f.fixture.status.elapsed}'` : "na żywo";
      } else m.liveLabel = undefined;
    }
  } catch (err) {
    console.warn("[dane] API-Football: pomijam wyniki na żywo:", err);
  }
}
