"use client";
import { POLAND_OUTLINE } from "@/lib/poland-outline";
import { TEAMS } from "@/lib/teams";
import type { Match } from "@/lib/types";
import { formatTime, scoreOrTime } from "@/lib/format";

// Prosta projekcja: długość geograficzna ściśnięta o cos(52°), żeby Polska nie była "rozciągnięta".
const K = Math.cos((52 * Math.PI) / 180);
const lons = POLAND_OUTLINE.map((p) => p[0]);
const lats = POLAND_OUTLINE.map((p) => p[1]);
const minX = Math.min(...lons) * K, maxX = Math.max(...lons) * K;
const minLat = Math.min(...lats), maxLat = Math.max(...lats);
const W = 1000;
const SCALE = W / (maxX - minX);
const H = (maxLat - minLat) * SCALE;
const PAD = 60;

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

export default function PolandMap({ matches, selectedId, onSelect }: Props) {
  const busyCities = new Set(matches.map((m) => m.home.id));
  const selected = matches.find((m) => m.id === selectedId) ?? null;

  return (
    <div className="map">
      <svg viewBox={`0 0 ${W + PAD * 2} ${H + PAD * 2}`} role="img" aria-label="Mapa Polski z dzisiejszymi meczami">
        <path d={outlinePath} className="map__land" />

        {/* Pozostałe stadiony jako ciche kropki */}
        {TEAMS.filter((t) => !busyCities.has(t.id)).map((t) => {
          const p = project(t.lon, t.lat);
          return (
            <g key={t.id} className="map__club">
              <circle cx={p.x} cy={p.y} r={5} />
              <title>{`${t.name}, ${t.stadium}`}</title>
            </g>
          );
        })}

        {/* Mecze dnia: znacznik na stadionie gospodarza */}
        {matches
          .filter((m) => Number.isFinite(m.home.lat))
          .map((m) => {
            const p = project(m.home.lon, m.home.lat);
            const label = `${m.home.short} ${scoreOrTime(m)} ${m.away.short}`;
            const w = label.length * 11 + 24;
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
                <circle r={10} className="marker__dot" />
                <g className="marker__label" transform={`translate(${-w / 2},${-50})`}>
                  <rect width={w} height={30} rx={15} className="marker__pill" />
                  <text x={w / 2} y={20} textAnchor="middle" className="marker__text">
                    {label}
                  </text>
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
            <strong>{selected.home.name}</strong>
            <span className="map__card-score">{scoreOrTime(selected, " : ")}</span>
            <strong>{selected.away.name}</strong>
          </div>
          <div className="map__card-meta">
            {selected.status === "live"
              ? `Trwa, ${selected.minute}. minuta`
              : selected.status === "finished"
                ? "Koniec meczu"
                : `Początek o ${formatTime(selected.kickoff)}`}
            {selected.round ? ` · ${selected.round}` : ""}
          </div>
        </div>
      )}
    </div>
  );
}
