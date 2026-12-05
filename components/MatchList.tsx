"use client";
import type { Match } from "@/lib/types";
import { formatTime } from "@/lib/format";
import TeamBadge from "./TeamBadge";

interface Props {
  matches: Match[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const ORDER = { live: 0, upcoming: 1, finished: 2 } as const;

export default function MatchList({ matches, selectedId, onSelect }: Props) {
  if (matches.length === 0) {
    return <p className="empty">Dziś nie ma meczów Ekstraklasy. Zajrzyj do tabeli poniżej.</p>;
  }
  const sorted = [...matches].sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.kickoff.localeCompare(b.kickoff));

  return (
    <ul className="matches">
      {sorted.map((m) => (
        <li key={m.id}>
          <button
            className={`match match--${m.status} ${m.id === selectedId ? "match--active" : ""}`}
            onClick={() => onSelect(m.id)}
          >
            <span className="match__time">
              {m.status === "live" ? (
                <span className="live-tag">{m.minute}&apos;</span>
              ) : m.status === "finished" ? (
                "Koniec"
              ) : (
                formatTime(m.kickoff)
              )}
            </span>
            <span className="match__teams">
              <span className="match__team">
                <TeamBadge team={m.home} size={22} /> {m.home.name}
              </span>
              <span className="match__team">
                <TeamBadge team={m.away} size={22} /> {m.away.name}
              </span>
            </span>
            <span className="match__score">
              <span>{m.status === "upcoming" ? "–" : m.homeGoals}</span>
              <span>{m.status === "upcoming" ? "–" : m.awayGoals}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
