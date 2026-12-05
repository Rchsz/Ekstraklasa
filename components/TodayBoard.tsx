"use client";
import { useState } from "react";
import type { Match } from "@/lib/types";
import PolandMap from "./PolandMap";
import MatchList from "./MatchList";

// Mapa i lista meczów dzielą zaznaczony mecz: kliknięcie w jednym miejscu podświetla drugie.
export default function TodayBoard({ matches }: { matches: Match[] }) {
  const firstLive = matches.find((m) => m.status === "live") ?? matches[0];
  const [selectedId, setSelectedId] = useState<string | null>(firstLive?.id ?? null);

  return (
    <section className="today">
      <div className="card card--map">
        <h2 className="card__title">Mecze dziś na mapie</h2>
        <PolandMap matches={matches} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
      <div className="card">
        <h2 className="card__title">
          Dzisiejsze mecze <span className="count">{matches.length}</span>
        </h2>
        <MatchList matches={matches} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
    </section>
  );
}
