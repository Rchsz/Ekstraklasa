import type { Team } from "./types";

// Kluby Ekstraklasy z przybliżonymi współrzędnymi stadionów.
// API nie podaje współrzędnych, więc trzymamy je tutaj.
// "aliases" pomagają dopasować nazwy z zewnętrznego API.
export const TEAMS: (Team & { aliases: string[] })[] = [
  { id: "lech", name: "Lech Poznań", short: "LPO", city: "Poznań", stadium: "Enea Stadion", lat: 52.3973, lon: 16.8587, color: "#1b4ea0", aliases: ["lech"] },
  { id: "rakow", name: "Raków Częstochowa", short: "RCZ", city: "Częstochowa", stadium: "Stadion Rakowa", lat: 50.7756, lon: 19.135, color: "#c8102e", aliases: ["rakow", "raków"] },
  { id: "jagiellonia", name: "Jagiellonia Białystok", short: "JAG", city: "Białystok", stadium: "Stadion Miejski", lat: 53.1068, lon: 23.1497, color: "#d4a017", aliases: ["jagiellonia"] },
  { id: "pogon", name: "Pogoń Szczecin", short: "POG", city: "Szczecin", stadium: "Stadion im. F. Krygiera", lat: 53.4366, lon: 14.5187, color: "#7a1f3d", aliases: ["pogon", "pogoń"] },
  { id: "legia", name: "Legia Warszawa", short: "LEG", city: "Warszawa", stadium: "Stadion Wojska Polskiego", lat: 52.2206, lon: 21.0406, color: "#1f7a3e", aliases: ["legia"] },
  { id: "cracovia", name: "Cracovia", short: "CRA", city: "Kraków", stadium: "Stadion im. J. Piłsudskiego", lat: 50.0577, lon: 19.9227, color: "#b3122d", aliases: ["cracovia"] },
  { id: "gornik", name: "Górnik Zabrze", short: "GÓR", city: "Zabrze", stadium: "Arena Zabrze", lat: 50.2958, lon: 18.7699, color: "#2d6bb5", aliases: ["gornik", "górnik"] },
  { id: "gks", name: "GKS Katowice", short: "GKS", city: "Katowice", stadium: "Arena Katowice", lat: 50.249, lon: 19.001, color: "#e0a400", aliases: ["gks katowice", "katowice"] },
  { id: "motor", name: "Motor Lublin", short: "MOT", city: "Lublin", stadium: "Motor Lublin Arena", lat: 51.2246, lon: 22.5536, color: "#e3b505", aliases: ["motor"] },
  { id: "piast", name: "Piast Gliwice", short: "PIA", city: "Gliwice", stadium: "Stadion Miejski", lat: 50.3064, lon: 18.696, color: "#1d3f8f", aliases: ["piast"] },
  { id: "widzew", name: "Widzew Łódź", short: "WID", city: "Łódź", stadium: "Stadion Widzewa", lat: 51.765, lon: 19.5122, color: "#b0142a", aliases: ["widzew"] },
  { id: "korona", name: "Korona Kielce", short: "KOR", city: "Kielce", stadium: "Exbud Arena", lat: 50.8619, lon: 20.6222, color: "#e9a800", aliases: ["korona"] },
  { id: "lechia", name: "Lechia Gdańsk", short: "LGD", city: "Gdańsk", stadium: "Polsat Plus Arena", lat: 54.3897, lon: 18.6403, color: "#0f7b3a", aliases: ["lechia"] },
  { id: "radomiak", name: "Radomiak Radom", short: "RAD", city: "Radom", stadium: "Stadion im. B. Brysia", lat: 51.4118, lon: 21.1648, color: "#1e8a45", aliases: ["radomiak"] },
  { id: "zaglebie", name: "Zagłębie Lubin", short: "ZAG", city: "Lubin", stadium: "KGHM Zagłębie Arena", lat: 51.4096, lon: 16.187, color: "#e67300", aliases: ["zaglebie", "zagłębie"] },
  { id: "arka", name: "Arka Gdynia", short: "ARK", city: "Gdynia", stadium: "Stadion Miejski", lat: 54.4979, lon: 18.5313, color: "#f2c200", aliases: ["arka"] },
  { id: "wisla-plock", name: "Wisła Płock", short: "WPŁ", city: "Płock", stadium: "Orlen Stadion", lat: 52.5524, lon: 19.6873, color: "#2b5fae", aliases: ["wisla plock", "wisła płock", "plock"] },
  { id: "termalica", name: "Bruk-Bet Termalica", short: "TER", city: "Nieciecza", stadium: "Stadion Bruk-Bet", lat: 50.0329, lon: 20.8577, color: "#ef7d00", aliases: ["termalica", "nieciecza", "bruk-bet"] },
];

export const TEAM_BY_ID = Object.fromEntries(TEAMS.map((t) => [t.id, t]));

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l");

/** Dopasowuje nazwę z API do naszego klubu. Gdy nie znajdzie, zwraca klub bez współrzędnych mapy. */
export function findTeam(apiName: string, city?: string): Team {
  const n = normalize(apiName);
  const hit = TEAMS.find((t) => t.aliases.some((a) => n.includes(normalize(a))));
  if (hit) return hit;
  return {
    id: n.replace(/\s+/g, "-"),
    name: apiName,
    short: apiName.slice(0, 3).toUpperCase(),
    city: city ?? "",
    stadium: "",
    lat: NaN,
    lon: NaN,
    color: "#5b6b82",
  };
}
