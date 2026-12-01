import { ACHIEVEMENTS } from '../lib/achievements';
import { treasureForAchievement } from '../lib/dice';
import { useGame, useI18n } from '../game/GameContext';

export function AchievementsPage() {
  const { progress } = useGame();
  const { t, pick } = useI18n();
  const earned = Object.keys(progress.achievements).length;
  return (
    <div className="stack page">
      <h1>{t.achievements}</h1>
      <p className="muted">
        {earned}/{ACHIEVEMENTS.length}
      </p>
      {earned === 0 ? <p className="note">{t.emptyAchievements}</p> : null}
      <div className="badge-grid">
        {ACHIEVEMENTS.map((badge) => {
          const at = progress.achievements[badge.id];
          return (
            <article key={badge.id} className={at ? 'badge earned' : 'badge'} data-testid={`badge-${badge.id}`}>
              <span className="badge-mark" aria-hidden="true">
                {at ? '✓' : '·'}
              </span>
              <h2>{pick(badge.title)}</h2>
              <p>{pick(badge.description)}</p>
              {treasureForAchievement(badge.id) ? <small>{t.treasure}: {treasureForAchievement(badge.id)}</small> : null}
              <small>{at ? t.earned : t.locked}</small>
            </article>
          );
        })}
      </div>
    </div>
  );
}
