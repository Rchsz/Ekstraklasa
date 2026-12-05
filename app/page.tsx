import Intro from "@/components/Intro";
import Logo from "@/components/Logo";
import TodayBoard from "@/components/TodayBoard";
import LeagueTable from "@/components/LeagueTable";
import Spotlight, { pickSpotlight } from "@/components/Spotlight";
import Insights from "@/components/Insights";
import MatchList from "@/components/MatchList";
import { getLeagueData } from "@/lib/data";
import { formatDate, formatTime } from "@/lib/format";

export const revalidate = 60;

export default async function Home() {
  const data = await getLeagueData();
  const live = data.spotlight.filter((m) => m.status === "live").length;
  const featured = data.spotlight.length ? pickSpotlight(data.spotlight) : null;

  return (
    <>
      <Intro />
      <header className="topbar">
        <div className="container topbar__inner">
          <a href="/" className="brand">
            <Logo size={38} />
            <span>
              Ekstra<b>Stat</b>
            </span>
          </a>
          <nav className="nav">
            <a href="#mecze" className="nav__link nav__link--active">Mecze</a>
            <a href="#tabela" className="nav__link">Tabela</a>
            <a href="#kolejka" className="nav__link">Kolejka</a>
            <span className="nav__link nav__link--soon" title="Wkrótce">Drużyny</span>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="hero__bg" aria-hidden="true">
          <Logo size={520} className="hero__watermark" />
        </div>
        <div className="container hero__inner">
          <div className="hero__text">
            <p className="hero__date">{formatDate(new Date())}</p>
            <h1 className="hero__title">
              Ekstraklasa
              <br />
              <span>{data.spotlightIsToday ? "gra dziś" : "w tym tygodniu"}</span>
            </h1>
            <div className="hero__chips">
              {live > 0 && <span className="chip chip--live">{live} na żywo</span>}
              {data.round && <span className="chip">Kolejka {data.round.number}</span>}
              {data.source === "demo" ? (
                <span className="chip chip--demo" title="Nie udało się pobrać danych z TheSportsDB">dane demonstracyjne</span>
              ) : (
                <span className="chip">Sezon {data.season}</span>
              )}
            </div>
          </div>
          {featured && <Spotlight match={featured} />}
        </div>
      </section>

      <main className="container main" id="mecze">
        <TodayBoard matches={data.spotlight} isToday={data.spotlightIsToday} />

        <div className="lower">
          <section className="card" id="tabela">
            <div className="card__head">
              <h2 className="card__title">Tabela</h2>
              <span className="card__sub">Sezon {data.season}</span>
            </div>
            <LeagueTable rows={data.standings} />
          </section>
          <aside className="side">
            <Insights rows={data.standings} />
            {data.round && (
              <section className="card" id="kolejka">
                <div className="card__head">
                  <h2 className="card__title">Kolejka {data.round.number}</h2>
                </div>
                <MatchList matches={data.round.matches} withDate compact />
              </section>
            )}
          </aside>
        </div>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <span>
            Dane: {data.source === "demo" ? "demonstracyjne" : <a href="https://www.thesportsdb.com" target="_blank" rel="noreferrer">TheSportsDB</a>}
            {" · "}aktualizacja {formatTime(data.updatedAt)}
          </span>
          <span>Projekt fanowski, niezwiązany z Ekstraklasą S.A. Logo i herby należą do ich właścicieli.</span>
        </div>
      </footer>
    </>
  );
}
