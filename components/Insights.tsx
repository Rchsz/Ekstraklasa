import type { StandingRow } from "@/lib/types";
import TeamBadge from "./TeamBadge";

const formPoints = (r: StandingRow) => r.form.reduce((s, f) => s + (f === "W" ? 3 : f === "D" ? 1 : 0), 0);

/** Kilka szybkich ciekawostek policzonych z tabeli. */
export default function Insights({ rows }: { rows: StandingRow[] }) {
  if (rows.length === 0) return null;
  const inForm = [...rows].sort((a, b) => formPoints(b) - formPoints(a) || a.position - b.position).slice(0, 3);
  const attack = [...rows].sort((a, b) => b.goalsFor - a.goalsFor)[0];
  const defence = [...rows].sort((a, b) => a.goalsAgainst - b.goalsAgainst)[0];
  const goals = rows.reduce((s, r) => s + r.goalsFor, 0);
  const games = rows.reduce((s, r) => s + r.played, 0) / 2;

  return (
    <div className="insights">
      <div className="card insight">
        <h3 className="insight__title">W formie</h3>
        <p className="insight__hint">punkty z 5 ostatnich meczów</p>
        <ol className="insight__list">
          {inForm.map((r) => (
            <li key={r.team.id}>
              <TeamBadge team={r.team} size={24} />
              <span>{r.team.name}</span>
              <b>{formPoints(r)}</b>
            </li>
          ))}
        </ol>
      </div>
      <div className="insight-pair">
        <div className="card insight insight--stat">
          <h3 className="insight__title">Najlepszy atak</h3>
          <div className="insight__big">
            <TeamBadge team={attack.team} size={40} />
            <span><b>{attack.goalsFor}</b> goli</span>
          </div>
          <p className="insight__hint">{attack.team.name}</p>
        </div>
        <div className="card insight insight--stat">
          <h3 className="insight__title">Najlepsza obrona</h3>
          <div className="insight__big">
            <TeamBadge team={defence.team} size={40} />
            <span><b>{defence.goalsAgainst}</b> straconych</span>
          </div>
          <p className="insight__hint">{defence.team.name}</p>
        </div>
      </div>
      <div className="card insight insight--stat">
        <h3 className="insight__title">Średnio goli na mecz</h3>
        <div className="insight__big">
          <span><b>{games ? (goals / games).toFixed(2).replace(".", ",") : "–"}</b></span>
        </div>
        <p className="insight__hint">{games} rozegranych meczów, {goals} goli</p>
      </div>
    </div>
  );
}
