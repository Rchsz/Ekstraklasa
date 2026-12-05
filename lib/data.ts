import { fetchFromSportsDb } from "./sportsdb";
import { mockLeague } from "./mock";
import type { LeagueData } from "./types";

/** Prawdziwe dane z TheSportsDB. Gdy API nie odpowiada, strona pokazuje dane demonstracyjne. */
export async function getLeagueData(): Promise<LeagueData> {
  if (process.env.USE_DEMO_DATA === "1") return mockLeague();
  try {
    return await fetchFromSportsDb();
  } catch (err) {
    console.warn("[dane] TheSportsDB niedostępne, używam danych demo:", err);
    return mockLeague();
  }
}
