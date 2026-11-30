export type ChallengeMeta = {
  id: string;
  trackId: string;
  kind: 'quiz' | 'code' | 'locator' | 'order' | 'author' | 'pom';
  tags: string[];
};

export type Achievement = {
  id: string;
  title: { bg: string; en: string };
  description: { bg: string; en: string };
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-green',
    title: { bg: 'Първи зелен тест', en: 'First Green Test' },
    description: { bg: 'Премини първото предизвикателство.', en: 'Complete the first challenge.' },
  },
  {
    id: 'spec-reader',
    title: { bg: 'Четец на спецификации', en: 'Spec Reader' },
    description: { bg: 'Премини 4 quiz предизвикателства.', en: 'Complete 4 quizzes.' },
  },
  {
    id: 'bug-squasher',
    title: { bg: 'Ловец на бъгове', en: 'Bug Squasher' },
    description: { bg: 'Поправи два бъга в кода.', en: 'Fix two buggy snippets.' },
  },
  {
    id: 'locator-ninja',
    title: { bg: 'Locator Ninja', en: 'Locator Ninja' },
    description: { bg: 'Реши 4 предизвикателства с локатори.', en: 'Solve 4 locator challenges.' },
  },
  {
    id: 'flake-hunter',
    title: { bg: 'Flake Hunter', en: 'Flake Hunter' },
    description: { bg: 'Разпознай нестабилния Playwright модел.', en: 'Spot the flaky Playwright pattern.' },
  },
  {
    id: 'test-author',
    title: { bg: 'Автор на тестове', en: 'Test Author' },
    description: { bg: 'Напиши 3 теста, които убиват мутанти.', en: 'Write 3 suites that kill mutants.' },
  },
  {
    id: 'clean-run',
    title: { bg: 'Без подсказки', en: 'Clean Run' },
    description: { bg: 'Премини 5 предизвикателства без подсказка.', en: 'Finish 5 challenges with no hints.' },
  },
  {
    id: 'speedrunner',
    title: { bg: 'Спринт', en: 'Speedrunner' },
    description: { bg: 'Вземи бонус от времеви спринт.', en: 'Earn a timed sprint bonus.' },
  },
  {
    id: 'streak-3',
    title: { bg: 'Три дни подред', en: '3-day streak' },
    description: { bg: 'Решавай в три поредни дни.', en: 'Practice three days in a row.' },
  },
  {
    id: 'streak-7',
    title: { bg: 'Седемдневна поредица', en: '7-day streak' },
    description: { bg: 'Дръж поредица от 7 дни.', en: 'Keep a 7-day streak.' },
  },
  {
    id: 'four-figures',
    title: { bg: 'Четирицифрен XP', en: 'Four Figures' },
    description: { bg: 'Събери 1000 XP.', en: 'Reach 1000 XP.' },
  },
  {
    id: 'track-typescript',
    title: { bg: 'TypeScript писта', en: 'TypeScript track' },
    description: { bg: 'Затвори пистата TypeScript.', en: 'Finish the TypeScript track.' },
  },
  {
    id: 'track-vitest',
    title: { bg: 'Vitest писта', en: 'Vitest track' },
    description: { bg: 'Затвори пистата Vitest.', en: 'Finish the Vitest track.' },
  },
  {
    id: 'track-web',
    title: { bg: 'Уеб писта', en: 'Web track' },
    description: { bg: 'Затвори пистата за уеб основи.', en: 'Finish the web fundamentals track.' },
  },
  {
    id: 'track-playwright',
    title: { bg: 'Playwright писта', en: 'Playwright track' },
    description: { bg: 'Затвори пистата Playwright.', en: 'Finish the Playwright track.' },
  },
  {
    id: 'track-beyond',
    title: { bg: 'Отвъд пирамидата', en: 'Beyond the pyramid' },
    description: { bg: 'Затвори пистата Beyond.', en: 'Finish the Beyond track.' },
  },
  {
    id: 'full-suite',
    title: { bg: 'Пълният suite', en: 'Full Suite' },
    description: { bg: 'Премини всяко предизвикателство.', en: 'Complete every challenge.' },
  },
  {
    id: 'contract-eye',
    title: { bg: 'Око за контракт', en: 'Contract Eye' },
    description: { bg: 'Напиши проверка на API контракт.', en: 'Write an API contract check.' },
  },
  {
    id: 'boundary-hunter',
    title: { bg: 'Ловец на граници', en: 'Boundary Hunter' },
    description: { bg: 'Покрий граничните стойности.', en: 'Cover the boundary values.' },
  },
  {
    id: 'eval-mind',
    title: { bg: 'Eval ум', en: 'Eval Mind' },
    description: { bg: 'Оцени отговор на LLM с rubric.', en: 'Grade an LLM answer with a rubric.' },
  },
];

export type CompletionRecord = {
  xpAwarded: number;
  hintsUsed: number;
  durationMs: number;
  completedAt: string;
  sprintBonus: boolean;
};

export type ProgressShape = {
  xp: number;
  streak: { count: number; lastDate: string | null };
  completions: Record<string, CompletionRecord>;
  achievements: Record<string, string>;
};

export function pendingAchievements(progress: ProgressShape, challenges: ChallengeMeta[]): string[] {
  const done = new Set(Object.keys(progress.completions));
  const completed = challenges.filter((challenge) => done.has(challenge.id));
  const countKind = (kind: ChallengeMeta['kind']) => completed.filter((challenge) => challenge.kind === kind).length;
  const trackDone = (trackId: string) => {
    const all = challenges.filter((challenge) => challenge.trackId === trackId);
    return all.length > 0 && all.every((challenge) => done.has(challenge.id));
  };
  const clean = Object.values(progress.completions).filter((completion) => completion.hintsUsed === 0).length;
  const unlocked: string[] = [];
  const consider = (id: string, ok: boolean) => {
    if (ok && !progress.achievements[id]) unlocked.push(id);
  };
  consider('first-green', completed.length >= 1);
  consider('spec-reader', countKind('quiz') >= 4);
  consider('bug-squasher', completed.filter((challenge) => challenge.tags.includes('bug')).length >= 2);
  consider(
    'locator-ninja',
    completed.filter((challenge) => challenge.kind === 'locator' || challenge.kind === 'pom').length >= 4,
  );
  consider('flake-hunter', done.has('pw-flake'));
  consider('test-author', countKind('author') >= 3);
  consider('clean-run', clean >= 5);
  consider('speedrunner', Object.values(progress.completions).some((completion) => completion.sprintBonus));
  consider('streak-3', progress.streak.count >= 3);
  consider('streak-7', progress.streak.count >= 7);
  consider('four-figures', progress.xp >= 1000);
  consider('track-typescript', trackDone('typescript'));
  consider('track-vitest', trackDone('vitest'));
  consider('track-web', trackDone('web'));
  consider('track-playwright', trackDone('playwright'));
  consider('track-beyond', trackDone('beyond'));
  consider('full-suite', challenges.length > 0 && challenges.every((challenge) => done.has(challenge.id)));
  consider('contract-eye', done.has('beyond-contract'));
  consider('boundary-hunter', done.has('beyond-boundaries'));
  consider('eval-mind', done.has('beyond-llm'));
  return unlocked;
}
