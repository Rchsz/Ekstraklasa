export type MatchStatus = "upcoming" | "live" | "finished";

export interface Team {
  id: string;
  name: string;
  short: string; // 3-literowy skrót
  city: string;
  stadium: string;
  lat: number;
  lon: number;
  color: string; // kolor klubowy do kółka z inicjałami (bez herbów)
}

export interface Match {
  id: string;
  home: Team;
  away: Team;
  kickoff: string; // ISO
  status: MatchStatus;
  minute?: number;
  homeGoals?: number;
  awayGoals?: number;
  round?: string;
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
  source: "api-football" | "demo";
  season: string;
  today: Match[];
  standings: StandingRow[];
  updatedAt: string;
}
