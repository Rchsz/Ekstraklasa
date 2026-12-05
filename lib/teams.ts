import type { Team } from "./types";

// Kluby Ekstraklasy 2026/27. Klucz to identyfikator drużyny w TheSportsDB.
// Współrzędne stadionów trzymamy tutaj, bo API ich nie podaje.
type TeamInfo = Omit<Team, "id" | "crest"> & { badge: string };

/** Herby z TheSportsDB w rozmiarze 100x100 px. */
const crestUrl = (badge: string) => `https://r2.thesportsdb.com/images/media/team/badge/${badge}.png/tiny`;

export const TEAMS: Record<string, TeamInfo> = {
  "134010": { name: "Lech Poznań", short: "LPO", city: "Poznań", stadium: "Enea Stadion", lat: 52.3973, lon: 16.8587, color: "#1b4ea0", badge: "8zfxyx1685597440" },
  "133992": { name: "Legia Warszawa", short: "LEG", city: "Warszawa", stadium: "Stadion Wojska Polskiego", lat: 52.2206, lon: 21.0406, color: "#1f7a3e", badge: "c969ez1632775656" },
  "137670": { name: "Raków Częstochowa", short: "RCZ", city: "Częstochowa", stadium: "Miejski Stadion Piłkarski Raków", lat: 50.7756, lon: 19.135, color: "#c8102e", badge: "vy8paa1579458598" },
  "135297": { name: "Jagiellonia Białystok", short: "JAG", city: "Białystok", stadium: "Chorten Arena", lat: 53.1068, lon: 23.1497, color: "#d4a017", badge: "ucze1y1601404699" },
  "135302": { name: "Pogoń Szczecin", short: "POG", city: "Szczecin", stadium: "Stadion im. F. Krygiera", lat: 53.4366, lon: 14.5187, color: "#7a1f3d", badge: "uxyuwx1448219553" },
  "135294": { name: "Cracovia", short: "CRA", city: "Kraków", stadium: "Stadion im. J. Piłsudskiego", lat: 50.0577, lon: 19.9227, color: "#b3122d", badge: "bgqbo51714200086" },
  "135303": { name: "Wisła Kraków", short: "WIS", city: "Kraków", stadium: "Stadion im. H. Reymana", lat: 50.0636, lon: 19.9122, color: "#c8102e", badge: "y9j7hv1781237442" },
  "152462": { name: "Wieczysta Kraków", short: "WIE", city: "Kraków", stadium: "Stadion im. H. Reymana", lat: 50.0636, lon: 19.9122, color: "#e5b800", badge: "sjv7bd1750699486" },
  "135296": { name: "Górnik Zabrze", short: "GÓR", city: "Zabrze", stadium: "Arena Zabrze", lat: 50.2958, lon: 18.7699, color: "#2d6bb5", badge: "fk1fam1767928408" },
  "142467": { name: "GKS Katowice", short: "GKS", city: "Katowice", stadium: "Stadion Miejski w Katowicach", lat: 50.249, lon: 19.001, color: "#e0a400", badge: "zsva1p1626103599" },
  "135300": { name: "Piast Gliwice", short: "PIA", city: "Gliwice", stadium: "Stadion Miejski", lat: 50.3064, lon: 18.696, color: "#1d3f8f", badge: "qywuux1448219182" },
  "147435": { name: "Motor Lublin", short: "MOT", city: "Lublin", stadium: "Motor Lublin Arena", lat: 51.2246, lon: 22.5536, color: "#e3b505", badge: "7qevx11720351099" },
  "134489": { name: "Widzew Łódź", short: "WID", city: "Łódź", stadium: "Stadion Widzewa", lat: 51.765, lon: 19.5122, color: "#b0142a", badge: "3rkfjd1692596430" },
  "135298": { name: "Korona Kielce", short: "KOR", city: "Kielce", stadium: "Exbud Arena", lat: 50.8619, lon: 20.6222, color: "#e9a800", badge: "ytpvtv1448218305" },
  "138916": { name: "Radomiak Radom", short: "RAD", city: "Radom", stadium: "Stadion im. Braci Czachorów", lat: 51.4118, lon: 21.1648, color: "#1e8a45", badge: "wpi1dx1698554708" },
  "135496": { name: "Zagłębie Lubin", short: "ZAG", city: "Lubin", stadium: "KGHM Zagłębie Arena", lat: 51.4096, lon: 16.187, color: "#e67300", badge: "7n07qf1702990302" },
  "135659": { name: "Wisła Płock", short: "WPŁ", city: "Płock", stadium: "Orlen Stadion", lat: 52.5524, lon: 19.6873, color: "#2b5fae", badge: "o1n52v1698554231" },
  "133952": { name: "Śląsk Wrocław", short: "ŚLĄ", city: "Wrocław", stadium: "Tarczyński Arena", lat: 51.141, lon: 16.9433, color: "#127a3a", badge: "vvvryp1448219776" },
};

/** Klub po identyfikatorze z TheSportsDB. Nieznany klub dostaje nazwę z API i brak pozycji na mapie. */
export function teamFromApi(id: string, apiName: string, crest?: string | null): Team {
  const info = TEAMS[id];
  if (info) {
    const { badge, ...rest } = info;
    return { id, ...rest, crest: crestUrl(badge) };
  }
  return {
    id,
    name: apiName,
    short: apiName.slice(0, 3).toUpperCase(),
    city: "",
    stadium: "",
    lat: NaN,
    lon: NaN,
    color: "#5b6b82",
    crest: crest ? `${crest.replace(/\/tiny$/, "")}/tiny` : undefined,
  };
}
