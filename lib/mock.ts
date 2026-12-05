import type { LeagueData, Match, StandingRow } from "./types";
import { TEAM_BY_ID as T } from "./teams";

// Dane demonstracyjne: zmyślone wyniki, żeby strona działała bez klucza API.

/** Dzisiejsza data o podanej godzinie czasu polskiego, niezależnie od strefy serwera. */
function todayAt(hh: number, mm: number) {
  const tz = "Europe/Warsaw";
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: tz }).format(new Date());
  const offset =
    new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" })
      .formatToParts(new Date())
      .find((p) => p.type === "timeZoneName")
      ?.value.replace("GMT", "") || "+01:00";
  const pad = (n: number) => String(n).padStart(2, "0");
  return new Date(`${date}T${pad(hh)}:${pad(mm)}:00${offset}`).toISOString();
}

export function mockLeague(): LeagueData {
  const today: Match[] = [
    { id: "m1", home: T.korona, away: T.motor, kickoff: todayAt(12, 15), status: "finished", homeGoals: 2, awayGoals: 1, round: "Kolejka 17" },
    { id: "m2", home: T.lechia, away: T.pogon, kickoff: todayAt(14, 45), status: "finished", homeGoals: 1, awayGoals: 1, round: "Kolejka 17" },
    { id: "m3", home: T.lech, away: T.rakow, kickoff: todayAt(17, 30), status: "live", minute: 67, homeGoals: 1, awayGoals: 0, round: "Kolejka 17" },
    { id: "m4", home: T.jagiellonia, away: T.widzew, kickoff: todayAt(17, 30), status: "live", minute: 61, homeGoals: 0, awayGoals: 0, round: "Kolejka 17" },
    { id: "m5", home: T.legia, away: T.gornik, kickoff: todayAt(20, 15), status: "upcoming", round: "Kolejka 17" },
  ];

  // [id, M, W, R, P, bramki+, bramki-, forma]
  const raw: [string, number, number, number, number, number, number, string][] = [
    ["lech", 16, 10, 3, 3, 31, 16, "WWDWL"],
    ["rakow", 16, 9, 4, 3, 24, 13, "WDWWW"],
    ["jagiellonia", 16, 8, 5, 3, 28, 19, "DWWLW"],
    ["legia", 16, 8, 4, 4, 26, 17, "WLWDW"],
    ["gornik", 16, 8, 3, 5, 22, 18, "LWWWD"],
    ["pogon", 16, 7, 4, 5, 25, 21, "WDLWD"],
    ["cracovia", 16, 7, 3, 6, 21, 20, "LWDWL"],
    ["gks", 16, 6, 5, 5, 20, 19, "DDWLW"],
    ["widzew", 16, 6, 4, 6, 19, 18, "WLLDW"],
    ["korona", 16, 5, 7, 4, 17, 16, "DDDWW"],
    ["motor", 16, 6, 3, 7, 22, 27, "LWLWL"],
    ["zaglebie", 16, 5, 5, 6, 18, 20, "DLWDL"],
    ["piast", 16, 4, 7, 5, 15, 17, "DDLDW"],
    ["radomiak", 16, 5, 3, 8, 21, 26, "LLWLW"],
    ["arka", 16, 4, 5, 7, 14, 21, "WDLLD"],
    ["wisla-plock", 16, 4, 4, 8, 15, 23, "LDWLL"],
    ["lechia", 16, 3, 5, 8, 18, 29, "LLDWD"],
    ["termalica", 16, 2, 4, 10, 13, 31, "LLLDL"],
  ];
  const standings: StandingRow[] = raw.map(([id, played, won, drawn, lost, gf, ga, form], i) => ({
    position: i + 1,
    team: T[id],
    played, won, drawn, lost,
    goalsFor: gf, goalsAgainst: ga,
    points: won * 3 + drawn,
    form: form.split("") as StandingRow["form"],
  }));

  return { source: "demo", season: "demo", today, standings, updatedAt: new Date().toISOString() };
}
