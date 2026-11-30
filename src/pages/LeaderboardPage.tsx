import { challenges } from '../content';
import { useGame, useI18n } from '../game/GameContext';
import { RIVALS } from '../lib/rivals';
import { rankFor } from '../lib/scoring';

export function LeaderboardPage() {
  const { progress } = useGame();
  const { locale, t, pick } = useI18n();
  const rows = [
    { id: 'you', name: progress.name, city: t.you, xp: progress.xp, streak: progress.streak.count, you: true },
    ...RIVALS.map((rival) => ({ ...rival, city: pick(rival.city), you: false })),
  ].sort((a, b) => b.xp - a.xp || Number(b.you) - Number(a.you));
  const bests = Object.entries(progress.personalBests);

  return (
    <div className="stack page">
      <h1>{t.leaderboard}</h1>
      <p className="note">{t.botsNote}</p>
      <div className="table-wrap">
        <table className="board">
          <thead>
            <tr>
              <th>#</th>
              <th>{t.name}</th>
              <th>{t.rank}</th>
              <th>XP</th>
              <th>{t.streak}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className={row.you ? 'you' : undefined} data-testid={row.you ? 'leader-you' : `leader-${row.id}`}>
                <td>{index + 1}</td>
                <td>
                  <strong>{row.name}</strong>
                  <small>{row.city}</small>
                </td>
                <td>{rankFor(row.xp).current.title[locale]}</td>
                <td>{row.xp}</td>
                <td>{row.streak}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section>
        <h2>{t.bests}</h2>
        {bests.length === 0 ? <p className="muted">{t.noBests}</p> : null}
        <ul className="plain">
          {bests.map(([id, ms]) => {
            const challenge = challenges.find((item) => item.id === id);
            return (
              <li key={id}>
                {challenge ? pick(challenge.title) : id}: {(ms / 1000).toFixed(1)}s
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h2>{t.history}</h2>
        {progress.history.length === 0 ? <p className="muted">{t.noHistory}</p> : null}
        <ul className="plain">
          {[...progress.history].reverse().slice(0, 8).map((entry, index) => (
            <li key={`${entry.at}-${index}`}>
              {entry.challengeId} · {entry.xp} XP · {(entry.durationMs / 1000).toFixed(1)}s
              {entry.sprint ? ' · sprint' : ''}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
