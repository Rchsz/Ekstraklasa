import type { Match } from "@/lib/types";
import TeamBadge from "./TeamBadge";
import MatchStatus from "./MatchStatus";

// Wyróżniony mecz w nagłówku: najpierw trwający, potem najbliższy, a na koniec ostatni zakończony.
export function pickSpotlight(matches: Match[]) {
  return (
    matches.find((m) => m.status === "live") ??
    matches.find((m) => m.status === "upcoming") ??
    matches[matches.length - 1]
  );
}

export default function Spotlight({ match }: { match: Match }) {
  const label = match.status === "live" ? "Teraz gra" : match.status === "upcoming" ? "Następny mecz" : "Ostatni wynik";
  return (
    <div className={`spot spot--${match.status}`}>
      <div className="spot__head">
        <span>{label}</span>
        <span>Kolejka {match.round}</span>
      </div>
      <div className="spot__body">
        <div className="spot__team">
          <TeamBadge team={match.home} size={64} />
          <strong>{match.home.name}</strong>
        </div>
        <div className="spot__mid">
          <div className="spot__score">
            {match.status === "upcoming" ? "vs" : `${match.homeGoals ?? 0} : ${match.awayGoals ?? 0}`}
          </div>
          <MatchStatus match={match} withDate />
        </div>
        <div className="spot__team">
          <TeamBadge team={match.away} size={64} />
          <strong>{match.away.name}</strong>
        </div>
      </div>
      {(match.venue || match.home.stadium) && <div className="spot__venue">{match.home.stadium || match.venue}, {match.home.city}</div>}
    </div>
  );
}
