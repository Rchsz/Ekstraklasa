import type { StandingRow } from "@/lib/types";
import TeamBadge from "./TeamBadge";

const FORM_LABEL = { W: "Z", D: "R", L: "P" } as const; // zwycięstwo, remis, porażka

// Strefy: 1. miejsce Liga Mistrzów, 2-3 eliminacje europejskie, 16-18 spadek.
function zone(pos: number, total: number) {
  if (pos === 1) return "zone--champ";
  if (pos <= 3) return "zone--europe";
  if (pos > total - 3) return "zone--down";
  return "";
}

export default function LeagueTable({ rows }: { rows: StandingRow[] }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th className="num">#</th>
            <th>Drużyna</th>
            <th className="num">M</th>
            <th className="num hide-sm">Z</th>
            <th className="num hide-sm">R</th>
            <th className="num hide-sm">P</th>
            <th className="num hide-sm">Bramki</th>
            <th className="num">+/-</th>
            <th className="num">Pkt</th>
            <th className="hide-xs">Forma</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const diff = r.goalsFor - r.goalsAgainst;
            return (
              <tr key={r.team.id}>
                <td className={`num pos ${zone(r.position, rows.length)}`}><span>{r.position}</span></td>
                <td>
                  <span className="team-cell">
                    <TeamBadge team={r.team} /> {r.team.name}
                  </span>
                </td>
                <td className="num">{r.played}</td>
                <td className="num hide-sm">{r.won}</td>
                <td className="num hide-sm">{r.drawn}</td>
                <td className="num hide-sm">{r.lost}</td>
                <td className="num hide-sm">{r.goalsFor}:{r.goalsAgainst}</td>
                <td className={`num ${diff > 0 ? "plus" : diff < 0 ? "minus" : ""}`}>{diff > 0 ? `+${diff}` : diff}</td>
                <td className="num pts">{r.points}</td>
                <td className="hide-xs">
                  <span className="form">
                    {r.form.map((f, i) => (
                      <span key={i} className={`form__item form__item--${f}`} title={{ W: "Zwycięstwo", D: "Remis", L: "Porażka" }[f]}>
                        {FORM_LABEL[f]}
                      </span>
                    ))}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="table-legend">
        <span><i className="zone-dot zone--champ" /> eliminacje Ligi Mistrzów</span>
        <span><i className="zone-dot zone--europe" /> eliminacje pucharów europejskich</span>
        <span><i className="zone-dot zone--down" /> spadek</span>
      </div>
    </div>
  );
}
