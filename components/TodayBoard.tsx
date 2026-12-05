"use client";
import { useState } from "react";
import type { Match } from "@/lib/types";
import PolandMap from "./PolandMap";
import MatchList from "./MatchList";
import { formatDate } from "@/lib/format";

// Mapa i lista meczów dzielą zaznaczony mecz: kliknięcie w jednym miejscu podświetla drugie.
export default function TodayBoard({ matches, isToday }: { matches: Match[]; isToday: boolean }) {
  const first = matches.find((m) => m.status === "live") ?? matches.find((m) => m.status === "upcoming") ?? matches[0];
  const [selectedId, setSelectedId] = useState<string | null>(first?.id ?? null);
  const dayLabel = matches[0] ? formatDate(new Date(matches[0].kickoff)) : "";

  return (
    <section className="today">
      <div className="card card--map">
        <div className="card__head">
          <h2 className="card__title">Mapa meczów</h2>
          <span className="card__sub">{isToday ? "dzisiaj" : dayLabel}</span>
        </div>
        <PolandMap matches={matches} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
      <div className="card">
        <div className="card__head">
          <h2 className="card__title">{isToday ? "Mecze dziś" : "Najbliższe mecze"}</h2>
          <span className="count">{matches.length}</span>
        </div>
        {matches.length === 0 ? (
          <p className="empty">Brak zaplanowanych meczów.</p>
        ) : (
          <MatchList matches={matches} selectedId={selectedId} onSelect={setSelectedId} withDate={!isToday} />
        )}
      </div>
    </section>
  );
}
