import { Link, useParams } from 'react-router-dom';
import { challengesInTrack, tracks } from '../content';
import { questBlurb } from '../content/quests';
import { useGame, useI18n } from '../game/GameContext';

export function TrackPage() {
  const { trackId = '' } = useParams();
  const { progress } = useGame();
  const { t, pick } = useI18n();
  const track = tracks.find((item) => item.id === trackId);
  if (!track) return <p>{t.notFound}</p>;
  const items = challengesInTrack(track.id);
  return (
    <div className="stack page">
      <p className="eyebrow">0{track.order}</p>
      <h1>{pick(track.title)}</h1>
      <p>{pick(track.summary)}</p>
      <ol className="map">
        {items.map((challenge) => {
          const done = Boolean(progress.completions[challenge.id]);
          return (
            <li key={challenge.id} data-status={done ? 'done' : 'open'}>
              <Link to={`/challenge/${challenge.id}`} data-testid={`challenge-link-${challenge.id}`} data-status={done ? 'done' : 'open'}>
                <span className="node">{done ? '✓' : challenge.order}</span>
                <span>
                  <strong>{pick(challenge.title)}</strong>
                  <small className="quest-line">{pick(questBlurb(challenge.id, challenge.title, challenge.trackId))}</small>
                  <small>
                    {challenge.xp} XP · {challenge.kind}
                    {challenge.sprintSeconds ? ` · sprint ${challenge.sprintSeconds}s` : ''}
                  </small>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
