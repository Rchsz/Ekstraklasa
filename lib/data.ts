import { fetchFromApiFootball } from "./apiFootball";
import { mockLeague } from "./mock";
import type { LeagueData } from "./types";

/** Prawdziwe dane, gdy jest klucz API. W każdym innym przypadku dane demo. */
export async function getLeagueData(): Promise<LeagueData> {
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) return mockLeague();
  try {
    const data = await fetchFromApiFootball(key);
    if (data.standings.length === 0) throw new Error("Pusta tabela");
    return data;
  } catch (err) {
    console.warn("[dane] API-Football niedostępne, używam danych demo:", err);
    return mockLeague();
  }
}
