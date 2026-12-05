"use client";
import { useState } from "react";
import { POLAND_OUTLINE } from "@/lib/poland-outline";
import { TEAMS } from "@/lib/teams";
import TeamBadge from "./TeamBadge";
import type { Match } from "@/lib/types";
import type { Team } from "@/lib/types";
import { formatTime, scoreOrTime } from "@/lib/format";

/** Herb w SVG; pod spodem kółko w barwie klubu, widoczne, gdy obrazka brak. */
function MapCrest({ team, x, y, size }: { team: Team; x: number; y: number; size: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <g>
      <circle cx={x + size / 2} cy={y + size / 2} r={size / 2} fill={team.color} />
      <text x={x + size / 2} y={y + size / 2 + 5} textAnchor="middle" className="marker__init">
        {team.short.slice(0, 2)}
      </text>
      {team.crest && !failed && (
        <image href={team.crest} x={x - 1} y={y - 1} width={size + 2} height={size + 2} onError={() => setFailed(true)} />
      )}
    </g>
  );
}

// Prosta projekcja: długość geograficzna ściśnięta o cos(52°), żeby Polska nie była "rozciągnięta".
const K = Math.cos((52 * Math.PI) / 180);
const lons = POLAND_OUTLINE.map((p) => p[0]);
const lats = POLAND_OUTLINE.map((p) => p[1]);
const minX = Math.min(...lons) * K, maxX = Math.max(...lons) * K;
const minLat = Math.min(...lats), maxLat = Math.max(...lats);
const W = 1000;
const SCALE = W / (maxX - minX);
const H = (maxLat - minLat) * SCALE;
const PAD = 70;

const project = (lon: number, lat: number) => ({
  x: PAD + (lon * K - minX) * SCALE,
  y: PAD + (maxLat - lat) * SCALE,
});

const outlinePath =
  POLAND_OUTLINE.map(([lon, lat], i) => {
    const { x, y } = project(lon, lat);
    return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join("") + "Z";

interface Props {
  matches: Match[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const C = 42; // rozmiar herbu na mapie
const PILL_H = 58;

/** Rozmiar etykiety meczu na mapie. */
function labelSize(m: Match) {
  const text = scoreOrTime(m);
  const textW = text.length * 16 + 14;
  return { text, textW, w: C * 2 + textW + 24 };
}

/**
 * Ustawia etykiety nad stadionami tak, żeby się nie nakładały
 * (np. Katowice, Zabrze i Gliwice leżą bardzo blisko). Kolidującą etykietę przesuwamy wyżej.
 */
function layoutLabels(matches: Match[]) {
  const placed: { x0: number; x1: number; y: number }[] = [];
  const out = new Map<string, number>(); // id meczu -> przesunięcie etykiety w górę
  const items = matches
    .filter((m) => Number.isFinite(m.home.lat))
    .map((m) => ({ m, p: project(m.home.lon, m.home.lat), w: labelSize(m).w }))
    .sort((a, b) => b.p.y - a.p.y); // od dołu mapy
  for (const { m, p, w } of items) {
    let lift = 84;
    const x0 = p.x - w / 2, x1 = p.x + w / 2;
    for (;;) {
      const y = p.y - lift;
      const hit = placed.some((b) => x0 < b.x1 + 6 && x1 > b.x0 - 6 && Math.abs(b.y - y) < PILL_H + 8);
      if (!hit) break;
      lift += 22;
    }
    placed.push({ x0, x1, y: p.y - lift });
    out.set(m.id, lift);
  }
  return out;
}

export default function PolandMap({ matches, selectedId, onSelect }: Props) {
  const lifts = layoutLabels(matches);
  const busyCities = new Set(matches.map((m) => m.home.id));
  const selected = matches.find((m) => m.id === selectedId) ?? null;

  return (
    <div className="map">
      <svg viewBox={`0 0 ${W + PAD * 2} ${H + PAD * 2}`} role="img" aria-label="Mapa Polski z dzisiejszymi meczami">
        <defs>
          <linearGradient id="land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#eef3ff" />
            <stop offset="1" stopColor="#dde6fa" />
          </linearGradient>
        </defs>
        <path d={outlinePath} className="map__land" />

        {/* Pozostałe stadiony jako ciche kropki */}
        {Object.entries(TEAMS).filter(([id]) => !busyCities.has(id)).map(([id, t]) => {
          const p = project(t.lon, t.lat);
          return (
            <g key={id} className="map__club">
              <circle cx={p.x} cy={p.y} r={5} />
              <title>{`${t.name}, ${t.stadium}`}</title>
            </g>
          );
        })}

        {/* Mecze: znacznik na stadionie gospodarza z herbami i wynikiem */}
        {matches
          .filter((m) => Number.isFinite(m.home.lat))
          .sort((a, b) => Number(a.id === selectedId) - Number(b.id === selectedId)) // zaznaczony na wierzchu
          .map((m) => {
            const p = project(m.home.lon, m.home.lat);
            const { text, textW, w } = labelSize(m);
            const lift = lifts.get(m.id) ?? 84;
            const active = m.id === selectedId;
            return (
              <g
                key={m.id}
                className={`marker marker--${m.status} ${active ? "marker--active" : ""}`}
                transform={`translate(${p.x},${p.y})`}
                onClick={() => onSelect(m.id)}
                tabIndex={0}
                role="button"
                aria-label={`${m.home.name} kontra ${m.away.name}, ${m.home.city}`}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(m.id)}
              >
                {m.status === "live" && <circle r={14} className="marker__pulse" />}
                <circle r={12} className="marker__dot" />
                {lift > 84 && <line x1={0} y1={0} x2={0} y2={-lift + PILL_H} className="marker__leader" />}
                <g className="marker__label" transform={`translate(${-w / 2},${-lift})`}>
                  <rect width={w} height={58} rx={29} className="marker__pill" />
                  <MapCrest team={m.home} x={8} y={8} size={C} />
                  <text x={8 + C + 12 + textW / 2} y={38} textAnchor="middle" className="marker__text">
                    {text}
                  </text>
                  <MapCrest team={m.away} x={w - 8 - C} y={8} size={C} />
                  <path d={`M${w / 2 - 10},57 L${w / 2},70 L${w / 2 + 10},57`} className="marker__tip" />
                </g>
              </g>
            );
          })}
      </svg>

      <div className="map__legend">
        <span><i className="dot dot--live" /> na żywo</span>
        <span><i className="dot dot--upcoming" /> dziś później</span>
        <span><i className="dot dot--finished" /> zakończony</span>
        <span><i className="dot dot--club" /> stadion bez meczu</span>
      </div>

      {selected && (
        <div className="map__card">
          <div className="map__card-place">
            {selected.home.stadium}, {selected.home.city}
          </div>
          <div className="map__card-teams">
            <span className="map__card-team">
              <TeamBadge team={selected.home} size={36} />
              <strong>{selected.home.name}</strong>
            </span>
            <span className="map__card-score">{scoreOrTime(selected, " : ")}</span>
            <span className="map__card-team map__card-team--away">
              <strong>{selected.away.name}</strong>
              <TeamBadge team={selected.away} size={36} />
            </span>
          </div>
          <div className="map__card-meta">
            {selected.status === "live"
              ? `Trwa: ${selected.liveLabel ?? "na żywo"}`
              : selected.status === "finished"
                ? "Koniec meczu"
                : `Początek o ${formatTime(selected.kickoff)}`}
            {` · Kolejka ${selected.round}`}
          </div>
        </div>
      )}
    </div>
  );
}
