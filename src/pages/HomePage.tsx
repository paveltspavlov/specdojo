import { Link } from 'react-router-dom';
import { challengesInTrack, nextChallengeId, sprintPool, tracks } from '../content';
import { challengeById } from '../content';
import { useGame, useI18n } from '../game/GameContext';
import { dailySprintId, rankFor, todayISO } from '../lib/scoring';

export function HomePage() {
  const { progress } = useGame();
  const { locale, t, pick } = useI18n();
  const rank = rankFor(progress.xp);
  const nextId = nextChallengeId(progress.completions);
  const next = nextId ? challengeById(nextId) : undefined;
  const sprintId = dailySprintId(todayISO(), sprintPool().map((challenge) => challenge.id));
  const sprint = challengeById(sprintId);

  return (
    <div className="stack page">
      <section className="hero">
        <p className="eyebrow">{t.greeting(progress.name)}</p>
        <h1>{t.hero}</h1>
        <p>{t.heroBody}</p>
      </section>
      <section className="dash">
        <article className="rank-card">
          <p className="eyebrow">{t.rank}</p>
          <h2 data-testid="rank-card">{rank.current.title[locale]}</h2>
          <div
            className="meter"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(rank.ratio * 100)}
          >
            <span style={{ width: `${rank.ratio * 100}%` }} />
          </div>
          <p className="muted">
            {progress.xp} XP
            {rank.next ? ` · ${t.toNext(rank.next.title[locale])}` : ` · ${t.maxRank}`}
          </p>
          <p className="streak-line">
            {t.streak}: <strong>{t.days(progress.streak.count)}</strong>
          </p>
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
            <p className="muted">
              {sprint.sprintSeconds}s · {sprint.xp} XP
            </p>
            <Link className="primary linkish" to={`/challenge/${sprint.id}?sprint=1`}>
              {t.startSprint}
            </Link>
          </article>
        ) : null}
      </section>
      <section>
        <h2>{t.tracks}</h2>
        <div className="track-grid">
          {tracks.map((track) => {
            const items = challengesInTrack(track.id);
            const done = items.filter((item) => progress.completions[item.id]).length;
            return (
              <Link key={track.id} className="track-card" to={`/track/${track.id}`} data-testid={`track-card-${track.id}`}>
                <span className="index">0{track.order}</span>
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
