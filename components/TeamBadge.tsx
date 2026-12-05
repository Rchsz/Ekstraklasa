"use client";
import { useState } from "react";
import type { Team } from "@/lib/types";

/** Herb klubu. Gdy obrazek się nie wczyta, pokazujemy kółko z inicjałami w barwie klubu. */
export default function TeamBadge({ team, size = 26 }: { team: Team; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (team.crest && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={team.crest}
        alt=""
        width={size}
        height={size}
        className="crest"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }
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
