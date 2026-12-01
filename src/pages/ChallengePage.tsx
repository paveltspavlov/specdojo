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
import { questBlurb } from '../content/quests';
import { useGame, useI18n } from '../game/GameContext';
import { rollD20, type SkillCheck } from '../lib/dice';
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
  const [outcome, setOutcome] = useState<{ xpGained: number; unlocked: string[]; check: SkillCheck | null } | null>(null);
  useEffect(() => {
    if (!sprint) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, [sprint]);

  if (!challenge) return <Missing />;
  const current = challenge;
  const track = tracks.find((item) => item.id === current.trackId);
  const revealed = progress.hintsRevealed[current.id] ?? 0;
  const prior = progress.completions[current.id];
  const remain = (current.sprintSeconds ?? 0) * 1000 - (now - started.current);

  function handleResult(next: GradeResult) {
    if (next.reasons.length === 0 && next.cases.length === 0 && !next.ok) return;
    setResult(next);
    if (next.ok) setOutcome(complete(current.id, Date.now() - started.current, sprint, rollD20()));
    else setOutcome(null);
  }

  return (
    <div className="stack page">
      <p className="eyebrow">
        <Link to={`/track/${current.trackId}`}>{track ? pick(track.title) : t.back}</Link>
        {' · '}
        {current.xp} XP
        {current.sprintSeconds ? ` · ${current.sprintSeconds}s` : ''}
      </p>
      <div className="title-row">
        <h1>{pick(current.title)}</h1>
        {sprint ? (
          <p className={`timer ${remain < 0 ? 'over' : ''}`} data-testid="sprint-timer">
            {remain >= 0 ? `${t.sprintLeft} ${formatClock(remain)}` : t.sprintOver}
          </p>
        ) : current.sprintSeconds ? (
          <Link className="ghost linkish" to={`/challenge/${current.id}?sprint=1`}>
            {t.sprintNow}
          </Link>
        ) : null}
      </div>
      {prior ? <p className="note">{t.already(prior.xpAwarded)}</p> : null}
      <article className="card quest-card">
        <p className="eyebrow">{t.skillCheck}</p>
        <p>{pick(questBlurb(current.id, current.title, current.trackId))}</p>
      </article>
      <article className="card">
        <h2>{t.lesson}</h2>
        <RichText text={pick(current.lesson)} />
      </article>
      <article className="card">
        {current.kind === 'quiz' ? <QuizExercise challenge={current} onResult={handleResult} /> : null}
        {current.kind === 'code' ? <CodeExercise challenge={current} onResult={handleResult} /> : null}
        {current.kind === 'author' ? <AuthorExercise challenge={current} onResult={handleResult} /> : null}
        {current.kind === 'locator' ? <LocatorExercise challenge={current} onResult={handleResult} /> : null}
        {current.kind === 'order' ? <OrderExercise challenge={current} onResult={handleResult} /> : null}
        {current.kind === 'pom' ? <PomExercise challenge={current} onResult={handleResult} /> : null}
      </article>
      <article className="card hints">
        <h2>{t.hints}</h2>
        <p className="muted">{t.hintNote}</p>
        {current.hints.slice(0, revealed).map((hint) => (
          <p key={hint.en} className="hint">
            {pick(hint)}
          </p>
        ))}
        <button type="button" className="ghost" data-testid="hint-button" disabled={revealed >= current.hints.length} onClick={() => revealHint(current.id)}>
          {revealed >= current.hints.length ? t.hintsDone : t.hintButton(revealed + 1, nextHintCost(revealed))}
        </button>
      </article>
      {outcome?.check ? (
        <article className={`dice-card ${outcome.check.crit ? 'crit' : outcome.check.fumble ? 'fumble' : ''}`} data-testid="skill-check">
          <p className="eyebrow">{t.skillCheck}</p>
          <p className="die" aria-hidden="true">{outcome.check.roll}</p>
          <p>{t.rollLine(outcome.check.roll, outcome.check.total, outcome.check.dc)}</p>
          <p>{outcome.check.crit ? t.critHit : outcome.check.fumble ? t.fumble : outcome.check.success ? t.passed : t.failed}</p>
        </article>
      ) : null}
      <Results result={result} t={t} locale={locale} outcome={outcome} />
    </div>
  );
}
