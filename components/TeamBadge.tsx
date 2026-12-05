import type { Team } from "@/lib/types";

// Kółko z inicjałami w barwie klubu, zamiast herbów (prawa do herbów mają kluby).
export default function TeamBadge({ team, size = 26 }: { team: Team; size?: number }) {
  const initials = team.name
    .split(/[\s-]+/)
    .filter((w) => /^\p{Lu}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <span className="badge" style={{ background: team.color, width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      {initials}
    </span>
  );
}
