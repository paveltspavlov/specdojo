import { NavLink, Outlet } from 'react-router-dom';
import { useI18n, useGame } from '../game/GameContext';
import { rankFor } from '../lib/scoring';

const links = [
  ['/', 'home'],
  ['/leaderboard', 'leaderboard'],
  ['/achievements', 'achievements'],
  ['/practice', 'practice'],
  ['/profile', 'profile'],
] as const;

export function Layout() {
  const { progress } = useGame();
  const { locale, setLocale, t } = useI18n();
  const rank = rankFor(progress.xp);

  return (
    <div className="app">
      <a className="skip" href="#content">
        {t.skip}
      </a>
      <header className="topbar">
        <NavLink to="/" className="brand" data-testid="nav-home">
          <span className="mark" aria-hidden="true" />
          <span>
            <strong>{t.brand}</strong>
            <small>{t.tagline}</small>
          </span>
        </NavLink>
        <div className="stats">
          <span data-testid="rank-name">{rank.current.title[locale]}</span>
          <span data-testid="xp-value">{progress.xp} XP</span>
          <span data-testid="streak-count">
            {t.streak} {progress.streak.count}
          </span>
        </div>
        <div className="lang" role="group" aria-label="Language">
          <button type="button" data-testid="lang-bg" aria-pressed={locale === 'bg'} onClick={() => setLocale('bg')}>
            БГ
          </button>
          <button type="button" data-testid="lang-en" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>
            EN
          </button>
        </div>
      </header>
      <div className="shell">
        <nav className="side">
          {links.map(([to, key]) => (
            <NavLink key={to} to={to} end={to === '/'} data-testid={`nav-${key === 'home' ? 'home-side' : key}`}>
              {t[key]}
            </NavLink>
          ))}
        </nav>
        <main id="content">
          <Outlet />
          <footer>{t.footer}</footer>
        </main>
      </div>
    </div>
  );
}
