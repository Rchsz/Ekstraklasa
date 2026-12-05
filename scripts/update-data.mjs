// Pobiera wszystkie kolejki sezonu z TheSportsDB i zapisuje je w data/.
// Uruchom: npm run update-data   (najlepiej raz w tygodniu, np. w poniedziałek)
// Darmowy klucz pozwala na 30 zapytań na minutę, więc idziemy powoli i czekamy po błędzie 429.
import { writeFile, mkdir } from "node:fs/promises";

const KEY = process.env.SPORTSDB_KEY || "123";
const now = new Date();
const y = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
const season = process.argv[2] || `${y}-${y + 1}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FIELDS = ["idEvent", "intRound", "strTimestamp", "idHomeTeam", "idAwayTeam", "strHomeTeam", "strAwayTeam", "intHomeScore", "intAwayScore", "strStatus", "strVenue"];

async function round(r) {
  const url = `https://www.thesportsdb.com/api/v1/json/${KEY}/eventsround.php?id=4422&r=${r}&s=${season}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url);
    if (res.status === 429) {
      console.log(`  limit zapytań, czekam minutę...`);
      await sleep(65_000);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} dla kolejki ${r}`);
    return (await res.json()).events ?? [];
  }
  throw new Error(`Nie udało się pobrać kolejki ${r}`);
}

const all = [];
for (let r = 1; r <= 34; r++) {
  const evs = await round(r);
  if (evs.length === 0) break;
  console.log(`Kolejka ${r}: ${evs.length} meczów, zakończonych ${evs.filter((e) => e.strStatus === "FT").length}`);
  all.push(...evs.map((e) => Object.fromEntries(FIELDS.map((f) => [f, e[f] ?? null]))));
  await sleep(2500);
}
await mkdir("data", { recursive: true });
const file = `data/ekstraklasa-${season}.json`;
await writeFile(file, JSON.stringify(all, null, 0).replace(/\},\{/g, "},\n{") + "\n");
console.log(`Zapisano ${all.length} meczów do ${file}`);
