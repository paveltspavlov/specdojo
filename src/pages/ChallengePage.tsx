import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AuthorExercise,
  CodeExercise,
  LocatorExercise,
  OrderExercise,
  PomExercise,
  QuizExercise,
} from '../components/Exercises';
import { Results } from '../components/Results';
import { RichText } from '../components/RichText';
import { challengeById, tracks } from '../content';
import { useGame, useI18n } from '../game/GameContext';
import type { GradeResult } from '../lib/results';
import { formatClock, nextHintCost } from '../lib/scoring';

export function ChallengePage() {
  const { challengeId = '' } = useParams();
  const [params] = useSearchParams();
  const challenge = challengeById(challengeId);
  const sprint = params.get('sprint') === '1' && Boolean(challenge?.sprintSeconds);
  if (!challenge) return <Missing />;
  return <ChallengeSession key={`${challenge.id}:${String(sprint)}`} id={challenge.id} sprint={sprint} />;
}

function Missing() {
  const { t } = useI18n();
  return <p>{t.notFound}</p>;
}

function ChallengeSession({ id, sprint }: { id: string; sprint: boolean }) {
  const challenge = challengeById(id);
  const { progress, revealHint, complete } = useGame();
  const { t, pick, locale } = useI18n();
  const started = useRef(Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState<GradeResult | null>(null);
  const [outcome, setOutcome] = useState<{ xpGained: number; unlocked: string[] } | null>(null);
  useEffect(() => {
    if (!sprint) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, [sprint]);

  if (!challenge) return <Missing />;
  const track = tracks.find((item) => item.id === challenge.trackId);
  const revealed = progress.hintsRevealed[challenge.id] ?? 0;
  const prior = progress.completions[challenge.id];
  const remain = (challenge.sprintSeconds ?? 0) * 1000 - (now - started.current);

  function handleResult(next: GradeResult) {
    if (next.reasons.length === 0 && next.cases.length === 0 && !next.ok) return;
    setResult(next);
    if (next.ok) setOutcome(complete(challenge!.id, Date.now() - started.current, sprint));
    else setOutcome(null);
  }

  return (
    <div className="stack page">
      <p className="eyebrow">
        <Link to={`/track/${challenge.trackId}`}>{track ? pick(track.title) : t.back}</Link>
        {' · '}
        {challenge.xp} XP
        {challenge.sprintSeconds ? ` · ${challenge.sprintSeconds}s` : ''}
      </p>
      <div className="title-row">
        <h1>{pick(challenge.title)}</h1>
        {sprint ? (
          <p className={`timer ${remain < 0 ? 'over' : ''}`} data-testid="sprint-timer">
            {remain >= 0 ? `${t.sprintLeft} ${formatClock(remain)}` : t.sprintOver}
          </p>
        ) : challenge.sprintSeconds ? (
          <Link className="ghost linkish" to={`/challenge/${challenge.id}?sprint=1`}>
            {t.sprintNow}
          </Link>
        ) : null}
      </div>
      {prior ? <p className="note">{t.already(prior.xpAwarded)}</p> : null}
      <article className="card">
        <h2>{t.lesson}</h2>
        <RichText text={pick(challenge.lesson)} />
      </article>
      <article className="card">
        {challenge.kind === 'quiz' ? <QuizExercise challenge={challenge} onResult={handleResult} /> : null}
        {challenge.kind === 'code' ? <CodeExercise challenge={challenge} onResult={handleResult} /> : null}
        {challenge.kind === 'author' ? <AuthorExercise challenge={challenge} onResult={handleResult} /> : null}
        {challenge.kind === 'locator' ? <LocatorExercise challenge={challenge} onResult={handleResult} /> : null}
        {challenge.kind === 'order' ? <OrderExercise challenge={challenge} onResult={handleResult} /> : null}
        {challenge.kind === 'pom' ? <PomExercise challenge={challenge} onResult={handleResult} /> : null}
      </article>
      <article className="card hints">
        <h2>{t.hints}</h2>
        <p className="muted">{t.hintNote}</p>
        {challenge.hints.slice(0, revealed).map((hint) => (
          <p key={hint.en} className="hint">
            {pick(hint)}
          </p>
        ))}
        <button type="button" className="ghost" data-testid="hint-button" disabled={revealed >= challenge.hints.length} onClick={() => revealHint(challenge.id)}>
          {revealed >= challenge.hints.length ? t.hintsDone : t.hintButton(revealed + 1, nextHintCost(revealed))}
        </button>
      </article>
      <Results result={result} t={t} locale={locale} outcome={outcome} />
    </div>
  );
}
