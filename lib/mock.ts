import type { LeagueData, Match } from "./types";
import { TEAMS, teamFromApi } from "./teams";
import { computeStandings } from "./standings";

// Dane demonstracyjne, gdy API nie odpowiada. Wyniki są zmyślone.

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

const ids = Object.keys(TEAMS);
const t = (id: string) => teamFromApi(id, TEAMS[id].name);

export function mockLeague(): LeagueData {
  // Prosta "historia" sezonu: każdy z każdym raz, wynik z deterministycznej formuły.
  const past: Match[] = [];
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      const s = (i * 7 + j * 3) % 5;
      past.push({
        id: `p${i}-${j}`, home: t(ids[i]), away: t(ids[j]), kickoff: new Date(Date.now() - (i + j) * 86400000).toISOString(),
        status: "finished", homeGoals: (s + i) % 3, awayGoals: (s + j) % 3, round: 1,
      });
    }
  const today: Match[] = [
    { id: "m1", home: t("135298"), away: t("147435"), kickoff: todayAt(12, 15), status: "finished", homeGoals: 2, awayGoals: 1, round: 17 },
    { id: "m2", home: t("134010"), away: t("137670"), kickoff: todayAt(17, 30), status: "live", liveLabel: "2. połowa", homeGoals: 1, awayGoals: 0, round: 17 },
    { id: "m3", home: t("133992"), away: t("135296"), kickoff: todayAt(20, 15), status: "upcoming", round: 17 },
  ];
  return {
    source: "demo",
    season: "demo",
    spotlight: today,
    spotlightIsToday: true,
    round: { number: 17, matches: today },
    standings: computeStandings(past),
    updatedAt: new Date().toISOString(),
  };
}
