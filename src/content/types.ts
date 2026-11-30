import type { PomMethod } from '../lib/gradePom';
import type { LocatorTask } from '../lib/locatorEngine';
import type { HiddenTest, Mutant } from '../lib/runChecks';

export type Localized = { bg: string; en: string };

type Base = {
  id: string;
  trackId: string;
  order: number;
  xp: number;
  sprintSeconds?: number;
  title: Localized;
  lesson: Localized;
  hints: Localized[];
  tags: string[];
};

export type QuizQuestion = {
  prompt: Localized;
  choices: Localized[];
  correctIndex: number;
  explain: Localized;
};

export type Challenge =
  | (Base & { kind: 'quiz'; questions: QuizQuestion[] })
  | (Base & {
      kind: 'code';
      starter: string;
      solution: string;
      tests: HiddenTest[];
      requireTypecheck?: boolean;
      forbidAny?: boolean;
    })
  | (Base & { kind: 'locator'; html: string; tasks: LocatorTask[]; solution: Record<string, string> })
  | (Base & { kind: 'order'; steps: { id: string; text: Localized }[]; correctOrder: string[] })
  | (Base & {
      kind: 'author';
      starter: string;
      solution: string;
      readme: Localized;
      sut: string;
      mutants: Mutant[];
      declarations: string;
      minTests: number;
      requireSpy?: boolean;
      requireFakeTimers?: boolean;
      minEachCases?: number;
      requireTypecheck?: boolean;
    })
  | (Base & {
      kind: 'pom';
      starter: string;
      solution: string;
      html: string;
      methods: PomMethod[];
      requireTypecheck?: boolean;
      forbidAny?: boolean;
    });

export type Track = {
  id: string;
  order: number;
  title: Localized;
  summary: Localized;
};

export function text(bg: string, en: string): Localized {
  return { bg, en };
}
