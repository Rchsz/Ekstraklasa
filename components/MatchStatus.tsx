import type { Match } from "@/lib/types";
import { formatShortDate, formatTime } from "@/lib/format";

/** Krótki opis stanu meczu: minuta/połowa, godzina albo "Koniec". */
export default function MatchStatus({ match, withDate = false }: { match: Match; withDate?: boolean }) {
  if (match.status === "live") return <span className="live-tag">{match.liveLabel ?? "na żywo"}</span>;
  if (match.status === "finished") return <span className="status-ft">Koniec</span>;
  return (
    <span className="status-time">
      {withDate && <small>{formatShortDate(match.kickoff)}</small>}
      {formatTime(match.kickoff)}
    </span>
  );
}
