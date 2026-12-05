# EkstraStat (nazwa robocza)

Strona statystyczna o Ekstraklasie: dzisiejsze mecze na mapie Polski, lista meczów na żywo i tabela z formą.

## Uruchomienie

```bash
npm install
npm run dev     # http://localhost:3000
```

Bez klucza API strona działa na **danych demonstracyjnych** (zmyślone wyniki).

Prawdziwe dane: załóż darmowe konto na [api-football.com](https://www.api-football.com/), skopiuj `.env.example` do `.env.local` i wpisz klucz:

```
API_FOOTBALL_KEY=twój_klucz
```

Jeśli API zwróci błąd (np. limit zapytań), strona sama wraca do danych demo.

## Co jest w środku

| Plik | Co robi |
| --- | --- |
| `app/page.tsx` | Strona główna: nagłówek, mapa + mecze, tabela |
| `components/Intro.tsx` | Animacja wejścia: znak się obraca i rozmywa. Raz na sesję, pomijana kliknięciem lub klawiszem |
| `components/PolandMap.tsx` | Mapa Polski w SVG ze znacznikami na stadionach gospodarzy (mecz na żywo pulsuje) |
| `components/MatchList.tsx` | Lista dzisiejszych meczów, połączona z mapą |
| `components/LeagueTable.tsx` | Tabela ze strefami i formą z 5 ostatnich meczów |
| `lib/apiFootball.ts` | Pobieranie danych z API-Football (liga 106) |
| `lib/teams.ts` | Kluby i współrzędne stadionów (API ich nie podaje) |
| `lib/mock.ts` | Dane demonstracyjne |

Stack: Next.js (App Router) + TypeScript, czysty CSS, bez zewnętrznej biblioteki map (obrys Polski z Natural Earth, domena publiczna).

## Źródła danych

| Źródło | Ekstraklasa | Darmowo | Uwagi |
| --- | --- | --- | --- |
| **API-Football** (api-sports.io) | tak, wyniki na żywo, terminarz, tabela, składy, statystyki | 100 zapytań dziennie | Wybrane. Darmowy plan może nie obejmować bieżącego sezonu, trzeba sprawdzić po założeniu klucza. Płatny Pro: 7500 zapytań dziennie |
| TheSportsDB | tak (liga 4422) | tak, klucz testowy | Terminarz i tabela, bez wyników na żywo w wersji darmowej |
| Sportmonks | tak | nie (darmowy plan to tylko Szkocja i Dania) | Dobre dane, ale płatne |
| football-data.org | nie | – | Ekstraklasy brak w darmowym planie |

## Uwaga prawna

Nazwa i logo Ekstraklasy oraz herby klubów są chronione. Dlatego strona używa własnego znaku zastępczego (`components/LogoMark.tsx`) i kółek z inicjałami zamiast herbów. Przed publicznym startem warto to sprawdzić i wybrać własną nazwę.
