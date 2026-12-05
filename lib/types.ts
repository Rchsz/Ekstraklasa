export type MatchStatus = "upcoming" | "live" | "finished";

export interface Team {
  id: string;
  name: string;
  short: string; // 3-literowy skrót
  city: string;
  stadium: string;
  lat: number;
  lon: number;
  color: string; // kolor klubowy (tło, gdy herb się nie wczyta)
  crest?: string; // adres herbu
}

export interface Match {
  id: string;
  home: Team;
  away: Team;
  kickoff: string; // ISO, UTC
  status: MatchStatus;
  /** Opis stanu meczu na żywo, np. "1. połowa", "przerwa". */
  liveLabel?: string;
  homeGoals?: number;
  awayGoals?: number;
  round: number;
  venue?: string;
}

export interface StandingRow {
  position: number;
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  form: ("W" | "D" | "L")[]; // od najstarszego do najnowszego
}

export interface LeagueData {
  source: "thesportsdb" | "demo";
  season: string;
  /** Mecze pokazywane na mapie: dzisiejsze albo, gdy dziś nic nie ma, najbliższy dzień meczowy. */
  spotlight: Match[];
  spotlightIsToday: boolean;
  /** Bieżąca kolejka w całości. */
  round: { number: number; matches: Match[] } | null;
  standings: StandingRow[];
  updatedAt: string;
}
