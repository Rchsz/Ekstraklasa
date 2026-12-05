import type { Match, StandingRow, Team } from "./types";

/**
 * Liczy tabelę z wyników meczów.
 * Kolejność: punkty, bilans bramek, bramki zdobyte. Oficjalny regulamin przy równej liczbie
 * punktów patrzy najpierw na mecze bezpośrednie, więc przy remisie punktowym kolejność może się różnić.
 */
export function computeStandings(matches: Match[]): StandingRow[] {
  const rows = new Map<string, StandingRow & { results: { at: string; r: "W" | "D" | "L" }[] }>();
  const row = (team: Team) => {
    let r = rows.get(team.id);
    if (!r) {
      r = { position: 0, team, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0, form: [], results: [] };
      rows.set(team.id, r);
    }
    if (!r.team.crest && team.crest) r.team = team;
    return r;
  };

  for (const m of matches) {
    const h = row(m.home);
    const a = row(m.away);
    if (m.status !== "finished" || m.homeGoals == null || m.awayGoals == null) continue;
    const sides: [typeof h, number, number][] = [
      [h, m.homeGoals, m.awayGoals],
      [a, m.awayGoals, m.homeGoals],
    ];
    for (const [r, gf, ga] of sides) {
      r.played++;
      r.goalsFor += gf;
      r.goalsAgainst += ga;
      const res = gf > ga ? "W" : gf === ga ? "D" : "L";
      if (res === "W") { r.won++; r.points += 3; }
      else if (res === "D") { r.drawn++; r.points += 1; }
      else r.lost++;
      r.results.push({ at: m.kickoff, r: res });
    }
  }

  return [...rows.values()]
    .sort(
      (x, y) =>
        y.points - x.points ||
        y.goalsFor - y.goalsAgainst - (x.goalsFor - x.goalsAgainst) ||
        y.goalsFor - x.goalsFor ||
        x.team.name.localeCompare(y.team.name, "pl"),
    )
    .map(({ results, ...r }, i) => ({
      ...r,
      position: i + 1,
      form: results.sort((p, q) => p.at.localeCompare(q.at)).slice(-5).map((x) => x.r),
    }));
}
