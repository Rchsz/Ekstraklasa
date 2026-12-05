# EkstraStat (nazwa robocza)

Strona o Ekstraklasie: dzisiejsze mecze na mapie Polski, wyróżniony mecz dnia, tabela z formą, ciekawostki i bieżąca kolejka. Dane są prawdziwe i aktualne (sezon 2026/27).

## Uruchomienie

```bash
npm install
npm run dev     # http://localhost:3000
```

> **Windows / PowerShell:** jeśli widzisz błąd „running scripts is disabled on this system”, użyj `npm.cmd install` i `npm.cmd run dev`, albo raz wykonaj `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

Klucz API nie jest potrzebny. Z kluczem API-Football strona pokazuje dokładną minutę meczów na żywo: utwórz plik `.env.local` (obok `package.json`) z linią

```
API_FOOTBALL_KEY=twój_klucz
```

i uruchom stronę ponownie. Nie dodawaj `.env.local` do repozytorium (jest w `.gitignore`).

## Skąd są dane

[TheSportsDB](https://www.thesportsdb.com) (liga 4422, Polish Ekstraklasa), darmowy klucz `123`.

Ograniczenia darmowego klucza i jak je obchodzimy:

| Ograniczenie | Rozwiązanie |
| --- | --- |
| Tabela z API ma tylko 5 drużyn | Liczymy tabelę sami z wyników wszystkich meczów (`lib/standings.ts`) |
| 30 zapytań na minutę | Zakończone kolejki są zapisane w `data/ekstraklasa-2026-2027.json`. Z API dociągamy tylko kolejki z meczami trwającymi lub zaczynającymi się w ciągu 36 h oraz kolejki nowsze niż zapis. Zwykle to 1-3 zapytania co minutę |
| Brak osobnego endpointu „na żywo” | Stan meczu (1. połowa, przerwa, wynik) przychodzi w danych kolejki, odświeżanych co 60 s. Z kluczem API-Football dochodzi dokładna minuta |

### API-Football (opcjonalnie)

Darmowy plan API-Football nie daje dostępu do bieżącego sezonu przez zapytania o ligę, ale zapytanie o wszystkie mecze danego dnia działa. Strona bierze z niego tylko dzisiejsze mecze Ekstraklasy i nadpisuje ich stan, minutę i wynik (`lib/apiFootball.ts`). Limit to 100 zapytań dziennie, więc odpytujemy co 5 minut w trakcie meczów, co godzinę poza nimi, a w dni bez meczów wcale.

Raz na jakiś czas (np. w poniedziałek po kolejce) odśwież zapis sezonu:

```bash
npm run update-data
```

Jeśli API w ogóle nie odpowiada i nie ma zapisu, strona pokazuje dane demonstracyjne z żółtą etykietą.

Kolejność w tabeli: punkty, bilans bramek, bramki zdobyte. Regulamin Ekstraklasy przy równej liczbie punktów patrzy najpierw na mecze bezpośrednie, więc w rzadkich przypadkach kolejność może się różnić od oficjalnej.

## Co jest w środku

| Plik | Co robi |
| --- | --- |
| `app/page.tsx` | Strona główna |
| `components/Intro.tsx` | Animacja wejścia z logo Ekstraklasy (obrót i rozmycie), raz na sesję |
| `components/Spotlight.tsx` | Mecz dnia w nagłówku: trwający, najbliższy albo ostatni |
| `components/PolandMap.tsx` | Mapa Polski w SVG z herbami i wynikami na stadionach gospodarzy |
| `components/LeagueTable.tsx` | Tabela ze strefami i formą |
| `components/Insights.tsx` | W formie, najlepszy atak i obrona, średnia goli |
| `lib/sportsdb.ts` | Pobieranie i łączenie danych |
| `lib/teams.ts` | Kluby 2026/27: współrzędne stadionów, barwy, herby |
| `scripts/update-data.mjs` | Odświeżenie zapisu sezonu |

Stack: Next.js (App Router) + TypeScript, czysty CSS.

## Inne źródła danych (porównanie)

| Źródło | Ekstraklasa | Darmowo | Uwagi |
| --- | --- | --- | --- |
| **TheSportsDB** | tak | tak, klucz `123` | Używane. Premium daje pełną tabelę, livescore i wyższe limity |
| API-Football | tak | 100 zapytań dziennie | Używane opcjonalnie do wyników na żywo. Darmowy plan nie obejmuje bieżącego sezonu w zapytaniach o ligę (sprawdzone), ale mecze dnia działają |
| Sportmonks | tak | nie | Ekstraklasa tylko w płatnych planach |
| football-data.org | nie | – | Brak Ekstraklasy w darmowym planie |

## Prawa

Logo Ekstraklasy i herby klubów to znaki towarowe ich właścicieli. Logo pochodzi od właściciela projektu, herby z TheSportsDB. Przed publicznym startem strony warto sprawdzić zasady ich używania.
