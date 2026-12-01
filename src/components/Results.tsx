import { ACHIEVEMENTS } from '../lib/achievements';
import { explainCase, type Messages } from '../i18n/messages';
import type { GradeResult } from '../lib/results';
import type { Locale } from '../lib/progress';

export function Results({
  result,
  t,
  locale,
  outcome,
}: {
  result: GradeResult | null;
  t: Messages;
  locale: Locale;
  outcome: { xpGained: number; unlocked: string[] } | null;
}) {
  if (!result) return null;
  return (
    <div className="results" aria-live="polite" data-testid="result-banner" data-status={result.ok ? 'pass' : 'fail'}>
      <div className={`bar ${result.ok ? 'pass' : 'fail'}`} />
      <div className="results-body">
        <h3>{result.ok ? t.passed : t.failed}</h3>
        {outcome && result.ok ? (
          <p className="xp-pop">
            {outcome.xpGained > 0 ? t.xpGain(outcome.xpGained) : t.already(0)}
          </p>
        ) : null}
        {outcome && outcome.unlocked.length > 0 ? (
          <ul className="unlocks">
            {outcome.unlocked.map((id) => {
              const badge = ACHIEVEMENTS.find((item) => item.id === id);
              return (
                <li key={id}>
                  {t.unlocked}: {badge ? badge.title[locale] : id}
                </li>
              );
            })}
          </ul>
        ) : null}
        {result.reasons.map((reason) => (
          <p key={reason} className="reason">
            {t.reasons[reason] ?? reason}
          </p>
        ))}
        {result.loadError && result.loadError !== 'timeout' ? <pre className="error-block">{result.loadError}</pre> : null}
        {result.typeErrors && result.typeErrors.length > 0 ? (
          <div>
            <p className="reason">{t.typeErrors}</p>
            <ul className="case-list" data-testid="type-errors">
              {result.typeErrors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {result.cases.length > 0 ? (
          <ul className="case-list">
            {result.cases.map((item) => (
              <li key={item.name} data-pass={item.pass}>
                <span>{item.pass ? '✓' : '✗'}</span>
                <div>
                  <strong>{item.name}</strong>
                  {!item.pass && item.message ? <p>{explainCase(item.message, t)}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        {result.mutants && result.mutants.length > 0 ? (
          <div className="mutants">
            <h4>{t.mutation}</h4>
            <ul>
              {result.mutants.map((mutant) => (
                <li key={mutant.id} data-killed={mutant.killed}>
                  {mutant.killed ? t.killed : t.survived} · {mutant.label}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
