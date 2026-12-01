import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { catalog, challengeById } from '../content';
import { messages } from '../i18n/messages';
import {
  applyCompletion,
  freshProgress,
  loadProgress,
  revealHint as revealHintState,
  saveProgress,
  type Locale,
  type Progress,
} from '../lib/progress';
import { classModifier, dcForKind, resolveSkillCheck, type SkillCheck, type TesterClass } from '../lib/dice';
import { todayISO } from '../lib/scoring';

type Outcome = { xpGained: number; unlocked: string[]; check: SkillCheck | null };

type GameApi = {
  progress: Progress;
  setLocale: (locale: Locale) => void;
  setName: (name: string) => void;
  setClass: (klass: TesterClass) => void;
  revealHint: (challengeId: string) => void;
  complete: (challengeId: string, durationMs: number, sprint: boolean, roll?: number) => Outcome;
  replaceProgress: (progress: Progress) => void;
  reset: () => void;
};

const GameContext = createContext<GameApi | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(loadProgress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.documentElement.lang = progress.locale;
  }, [progress.locale]);

  const api = useMemo<GameApi>(
    () => ({
      progress,
      setLocale: (locale) => setProgress((current) => ({ ...current, locale })),
      setName: (name) => setProgress((current) => ({ ...current, name: name.slice(0, 40) })),
      setClass: (klass) => setProgress((current) => ({ ...current, klass, klassChosen: true })),
      revealHint: (challengeId) => {
        const challenge = challengeById(challengeId);
        if (!challenge) return;
        setProgress((current) => revealHintState(current, challengeId, challenge.hints.length));
      },
      complete: (challengeId, durationMs, sprint, roll) => {
        const challenge = challengeById(challengeId);
        if (!challenge) return { xpGained: 0, unlocked: [], check: null };
        let outcome: Outcome = { xpGained: 0, unlocked: [], check: null };
        setProgress((current) => {
          const check =
            typeof roll === 'number'
              ? resolveSkillCheck({
                  roll,
                  modifier: classModifier(current.klass, challenge.trackId),
                  dc: dcForKind(challenge.kind),
                })
              : undefined;
          const result = applyCompletion(
            current,
            challenge,
            {
              hintsUsed: current.hintsRevealed[challengeId] ?? 0,
              durationMs,
              sprint,
              today: todayISO(),
              check,
            },
            catalog,
          );
          outcome = { xpGained: result.xpGained, unlocked: result.unlocked, check: result.check };
          return result.progress;
        });
        return outcome;
      },
      replaceProgress: (next) => setProgress(next),
      reset: () => setProgress(freshProgress()),
    }),
    [progress],
  );

  return <GameContext.Provider value={api}>{children}</GameContext.Provider>;
}

export function useGame(): GameApi {
  const value = useContext(GameContext);
  if (!value) throw new Error('useGame must be used inside GameProvider');
  return value;
}

export function useI18n() {
  const { progress, setLocale } = useGame();
  return {
    locale: progress.locale,
    setLocale,
    t: messages[progress.locale],
    pick: <T extends { bg: string; en: string }>(value: T) => value[progress.locale],
  };
}
