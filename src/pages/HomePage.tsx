import { Link } from 'react-router-dom';
import { challengesInTrack, nextChallengeId, sprintPool, tracks } from '../content';
import { challengeById } from '../content';
import { useGame, useI18n } from '../game/GameContext';
import { levelFor, maxHpFor, type TesterClass } from '../lib/dice';
import { dailySprintId, rankFor, todayISO } from '../lib/scoring';

const CLASS_ORDER: TesterClass[] = ['scout', 'arcanist', 'warden'];

export function HomePage() {
  const { progress, setClass } = useGame();
  const { locale, t, pick } = useI18n();
  const rank = rankFor(progress.xp);
  const level = levelFor(progress.xp);
  const maxHp = maxHpFor(level);
  const nextId = nextChallengeId(progress.completions);
  const next = nextId ? challengeById(nextId) : undefined;
  const sprintId = dailySprintId(todayISO(), sprintPool().map((challenge) => challenge.id));
  const sprint = challengeById(sprintId);
  const classCopy = {
    scout: { name: t.classScout, body: t.classScoutBody },
    arcanist: { name: t.classArcanist, body: t.classArcanistBody },
    warden: { name: t.classWarden, body: t.classWardenBody },
  }[progress.klass];

  return (
    <div className="stack page">
      <section className="hero">
        <p className="eyebrow">{t.greeting(progress.name)}</p>
        <h1>{t.hero}</h1>
        <p>{t.heroBody}</p>
      </section>
      <article className="sheet" data-testid="character-sheet">
        <header className="sheet-top">
          <div>
            <p className="eyebrow">{t.level} {level}</p>
            <h2 data-testid="rank-card">{classCopy.name}</h2>
            <p className="muted">{rank.current.title[locale]}</p>
          </div>
          <p className="hp" data-testid="hp-value">
            {t.hp} {progress.hp}/{maxHp}
          </p>
        </header>
        <div className="meter hp-meter" role="progressbar" aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={progress.hp}>
          <span style={{ width: `${(progress.hp / maxHp) * 100}%` }} />
        </div>
        <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(rank.ratio * 100)}>
          <span style={{ width: `${rank.ratio * 100}%` }} />
        </div>
        <p className="muted">
          {progress.xp} XP
          {rank.next ? ` · ${t.toNext(rank.next.title[locale])}` : ` · ${t.maxRank}`}
          {' · '}
          {t.streak}: {t.days(progress.streak.count)}
        </p>
        <p className="muted">{classCopy.body}</p>
        <div className="class-row" role="group" aria-label={t.chooseClass}>
          {CLASS_ORDER.map((klass) => (
            <button
              key={klass}
              type="button"
              className={progress.klass === klass && progress.klassChosen ? 'primary' : 'ghost'}
              aria-pressed={progress.klass === klass && progress.klassChosen}
              data-testid={`class-${klass}`}
              onClick={() => setClass(klass)}
            >
              {klass === 'scout' ? t.classScout : klass === 'arcanist' ? t.classArcanist : t.classWarden}
            </button>
          ))}
        </div>
        {next ? (
          <Link className="primary linkish" to={`/challenge/${next.id}`}>
            {t.continue}: {pick(next.title)}
          </Link>
        ) : null}
      </article>
      {sprint ? (
        <article className="sprint-card">
          <p className="eyebrow">{t.dailySprint}</p>
          <h2>{pick(sprint.title)}</h2>
          <p>{t.dailySprintBody}</p>
          <Link className="primary linkish" to={`/challenge/${sprint.id}?sprint=1`}>
            {t.startSprint}
          </Link>
        </article>
      ) : null}
      <section className="dungeon">
        <h2>{t.tracks}</h2>
        <div className="track-grid">
          {tracks.map((track) => {
            const items = challengesInTrack(track.id);
            const done = items.filter((item) => progress.completions[item.id]).length;
            const main = track.id === 'typescript' || track.id === 'playwright';
            return (
              <Link
                key={track.id}
                className={main ? 'track-card main-quest' : 'track-card side-quest'}
                to={`/track/${track.id}`}
                data-testid={`track-card-${track.id}`}
              >
                <span className="index">{String(track.order).padStart(2, '0')}</span>
                <p className="eyebrow">{main ? t.mainQuest : t.sideQuest}</p>
                <h3>{pick(track.title)}</h3>
                <p>{pick(track.summary)}</p>
                <strong>{t.challenges(done, items.length)}</strong>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
