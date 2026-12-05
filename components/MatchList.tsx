"use client";
import type { Match } from "@/lib/types";
import TeamBadge from "./TeamBadge";
import MatchStatus from "./MatchStatus";

interface Props {
  matches: Match[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  withDate?: boolean;
  compact?: boolean;
}

export default function MatchList({ matches, selectedId, onSelect, withDate, compact }: Props) {
  if (matches.length === 0) return <p className="empty">Brak meczów.</p>;
  return (
    <ul className={`matches ${compact ? "matches--compact" : ""}`}>
      {matches.map((m) => {
        const homeWin = m.status !== "upcoming" && (m.homeGoals ?? 0) > (m.awayGoals ?? 0);
        const awayWin = m.status !== "upcoming" && (m.awayGoals ?? 0) > (m.homeGoals ?? 0);
        return (
          <li key={m.id}>
            <button
              className={`match match--${m.status} ${m.id === selectedId ? "match--active" : ""}`}
              onClick={() => onSelect?.(m.id)}
              disabled={!onSelect}
            >
              <span className="match__time">
                <MatchStatus match={m} withDate={withDate} />
              </span>
              <span className="match__teams">
                <span className={`match__team ${awayWin ? "is-loser" : ""}`}>
                  <TeamBadge team={m.home} size={compact ? 20 : 24} /> {m.home.name}
                </span>
                <span className={`match__team ${homeWin ? "is-loser" : ""}`}>
                  <TeamBadge team={m.away} size={compact ? 20 : 24} /> {m.away.name}
                </span>
              </span>
              <span className="match__score">
                <span className={awayWin ? "is-loser" : ""}>{m.status === "upcoming" ? "" : m.homeGoals}</span>
                <span className={homeWin ? "is-loser" : ""}>{m.status === "upcoming" ? "" : m.awayGoals}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
