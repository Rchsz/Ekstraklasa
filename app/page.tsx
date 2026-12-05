import Intro from "@/components/Intro";
import LogoMark from "@/components/LogoMark";
import TodayBoard from "@/components/TodayBoard";
import LeagueTable from "@/components/LeagueTable";
import { getLeagueData } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const revalidate = 120;

export default async function Home() {
  const data = await getLeagueData();
  const live = data.today.filter((m) => m.status === "live").length;

  return (
    <>
      <Intro />
      <header className="topbar">
        <div className="container topbar__inner">
          <a href="/" className="brand">
            <LogoMark size={36} />
            <span>
              Ekstra<b>Stat</b>
            </span>
          </a>
          <nav className="nav">
            <a href="#dzis" className="nav__link nav__link--active">Dziś</a>
            <a href="#tabela" className="nav__link">Tabela</a>
            <span className="nav__link nav__link--soon" title="Wkrótce">Drużyny</span>
            <span className="nav__link nav__link--soon" title="Wkrótce">Statystyki</span>
          </nav>
        </div>
      </header>

      <main className="container">
        <div className="hero" id="dzis">
          <div>
            <p className="hero__date">{formatDate(new Date())}</p>
            <h1 className="hero__title">Ekstraklasa dziś</h1>
          </div>
          <div className="hero__chips">
            {live > 0 && <span className="chip chip--live">{live} na żywo</span>}
            <span className="chip">{data.today.length} meczów</span>
            {data.source === "demo" ? (
              <span className="chip chip--demo" title="Dodaj API_FOOTBALL_KEY w .env.local, aby pobrać prawdziwe dane">
                dane demonstracyjne
              </span>
            ) : (
              <span className="chip">sezon {data.season}</span>
            )}
          </div>
        </div>

        <TodayBoard matches={data.today} />

        <section className="card" id="tabela">
          <h2 className="card__title">Tabela</h2>
          <LeagueTable rows={data.standings} />
        </section>
      </main>

      <footer className="footer container">
        Projekt fanowski, niezwiązany z Ekstraklasą S.A. Dane: {data.source === "demo" ? "demonstracyjne" : "API-Football"}.
      </footer>
    </>
  );
}
