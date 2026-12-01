import type { Locale } from '../lib/progress';

export type Messages = {
  brand: string;
  tagline: string;
  skip: string;
  home: string;
  leaderboard: string;
  achievements: string;
  practice: string;
  profile: string;
  tracks: string;
  streak: string;
  rank: string;
  xp: string;
  greeting: (name: string) => string;
  hero: string;
  heroBody: string;
  chooseClass: string;
  classScout: string;
  classScoutBody: string;
  classArcanist: string;
  classArcanistBody: string;
  classWarden: string;
  classWardenBody: string;
  level: string;
  hp: string;
  mainQuest: string;
  sideQuest: string;
  skillCheck: string;
  critHit: string;
  fumble: string;
  rollLine: (roll: number, total: number, dc: number) => string;
  mobileEditorNote: string;
  treasure: string;
  continue: string;
  dailySprint: string;
  dailySprintBody: string;
  startSprint: string;
  sprintNow: string;
  toNext: (rank: string) => string;
  maxRank: string;
  days: (count: number) => string;
  challenges: (done: number, total: number) => string;
  recommended: string;
  openTrack: string;
  back: string;
  lesson: string;
  hints: string;
  hintButton: (n: number, cost: number) => string;
  hintsDone: string;
  hintNote: string;
  run: string;
  running: string;
  checkOrder: string;
  submitQuiz: string;
  resetCode: string;
  passed: string;
  failed: string;
  xpGain: (n: number) => string;
  already: (n: number) => string;
  unlocked: string;
  typeErrors: string;
  mutation: string;
  killed: string;
  survived: string;
  reasons: Record<string, string>;
  strategyRejected: (strategy: string) => string;
  locatorMismatch: (actual: string, expected: string) => string;
  allowed: string;
  sutPreview: string;
  codeUnderTest: string;
  orderHelp: string;
  moveUp: string;
  moveDown: string;
  quizNeed: string;
  editorLoading: string;
  sprintLeft: string;
  sprintOver: string;
  notFound: string;
  emptyAchievements: string;
  locked: string;
  earned: string;
  you: string;
  botsNote: string;
  bests: string;
  noBests: string;
  history: string;
  noHistory: string;
  name: string;
  exportProgress: string;
  importProgress: string;
  importBad: string;
  importOk: string;
  reset: string;
  resetConfirm: string;
  resetYes: string;
  storageNote: string;
  practiceIntro: string;
  practiceOpen: string;
  signedIn: (email: string) => string;
  invalidLogin: string;
  remember: string;
  todoLabel: string;
  add: string;
  all: string;
  active: string;
  done: string;
  emptyTodos: string;
  nightly: string;
  colName: string;
  colStatus: string;
  colDuration: string;
  deleteTodo: string;
  footer: string;
  levelOf: (track: string) => string;
  answerPlaceholder: string;
  pomHelp: string;
};

const bg: Messages = {
  brand: 'SpecDojo',
  tagline: 'Доджо за тестова автоматизация',
  skip: 'Към съдържанието',
  home: 'Начало',
  leaderboard: 'Класация',
  achievements: 'Постижения',
  practice: 'Тренировъчна цел',
  profile: 'Профил',
  tracks: 'Писти',
  streak: 'Поредица',
  rank: 'Ранг',
  xp: 'XP',
  greeting: (name) => `Здравей, ${name}`,
  hero: 'Доджо кампания',
  chooseClass: 'Избери клас',
  classScout: 'Разузнавач',
  classScoutBody: 'Rogue на локаторите. +3 към Playwright и уеб куестове.',
  classArcanist: 'Заклинател',
  classArcanistBody: 'Wizard на типовете. +3 към TypeScript куестове.',
  classWarden: 'Пазител',
  classWardenBody: 'Cleric на стабилността. +3 към Vitest и отвъд воала.',
  level: 'Ниво',
  hp: 'HP',
  mainQuest: 'Главна кампания',
  sideQuest: 'Страничен квест',
  skillCheck: 'Skill check',
  critHit: 'Критичен удар',
  fumble: 'Провал 1',
  rollLine: (roll, total, dc) => `d20 ${roll} · общо ${total} срещу DC ${dc}`,
  mobileEditorNote: 'На телефона редакторът е голям текст. TypeScript проверката е същата като на широк екран и спира пускането при типова грешка.',
  treasure: 'Съкровище',
  heroBody:
    'Главните зали са TypeScript и Playwright. Избери клас, минавай стаите и хвърли d20 след зелена проверка. Урокът си остава строг.',
  continue: 'Продължи',
  dailySprint: 'Дневен спринт',
  dailySprintBody: 'Същото предизвикателство до полунощ. Бонус XP, ако го затвориш в лимита.',
  startSprint: 'Пусни спринта',
  sprintNow: 'Спринт режим',
  toNext: (rank) => `до ${rank}`,
  maxRank: 'Последен ранг',
  days: (count) => (count === 1 ? '1 ден' : `${count} дни`),
  challenges: (done, total) => `${done}/${total} предизвикателства`,
  recommended: 'Препоръчано сега',
  openTrack: 'Отвори пистата',
  back: 'Към пистата',
  lesson: 'Урок',
  hints: 'Подсказки',
  hintButton: (n, cost) => `Подсказка ${n} (−${cost} XP от наградата)`,
  hintsDone: 'Няма повече подсказки',
  hintNote: 'Подсказката намалява XP от това предизвикателство, когато го минеш за първи път.',
  run: 'Пусни проверките',
  running: 'Проверявам…',
  checkOrder: 'Провери реда',
  submitQuiz: 'Провери отговорите',
  resetCode: 'Върни стартера',
  passed: 'Зелена лента',
  failed: 'Има червени проверки',
  xpGain: (n) => `+${n} XP`,
  already: (n) => `Вече е минато · записани ${n} XP`,
  unlocked: 'Отключено',
  typeErrors: 'TypeScript спря пускането',
  mutation: 'Mutation report',
  killed: 'убит',
  survived: 'оцеля',
  reasons: {
    load: 'Кодът не се зареди. Провери синтаксиса и export-ите.',
    cases: 'Има паднала проверка.',
    'min-tests': 'Трябват повече test() блока.',
    spy: 'Използвай vi.fn() и провери повикването.',
    timers: 'Използвай vi.useFakeTimers() и advanceTimersByTime().',
    each: 'Таблицата test.each е твърде къса.',
    mutants: 'Някой мутант оцеля. Тестът не хваща тази промяна.',
    timeout: 'Времето изтече. Възможен е безкраен цикъл.',
    any: 'Махни явния any. Той крие договора.',
    types: 'Оправи типовите грешки преди пускане.',
  },
  strategyRejected: (strategy) =>
    strategy === 'css'
      ? 'CSS локаторът е отказан за тази задача. Ползвай позволения метод.'
      : `Методът „${strategy}“ не е позволен тук.`,
  locatorMismatch: (actual, expected) => `Локаторът уцели ${actual} елемента, а целта е ${expected}.`,
  allowed: 'Позволени',
  sutPreview: 'Кадър от системата',
  codeUnderTest: 'Код под тест',
  orderHelp: 'Подреди стъпките отгоре надолу.',
  moveUp: 'Нагоре',
  moveDown: 'Надолу',
  quizNeed: 'Избери отговор на всеки въпрос.',
  editorLoading: 'Редакторът се зарежда…',
  sprintLeft: 'Остава',
  sprintOver: 'Лимитът мина. Можеш да предадеш без бонус.',
  notFound: 'Няма такова предизвикателство.',
  emptyAchievements: 'Първият зелен тест отключва значката „Първи зелен тест“.',
  locked: 'Заключено',
  earned: 'Спечелено',
  you: 'ти',
  botsNote: 'Съперниците са седнали ботове. Резултатът ти е отделен, за да може по-късно да се върже към сървър.',
  bests: 'Лични рекорди в спринт',
  noBests: 'Още няма спринт в лимита.',
  history: 'Последни пускания',
  noHistory: 'Още няма записан пуск.',
  name: 'Име в класацията',
  exportProgress: 'Експорт на прогреса',
  importProgress: 'Импорт от JSON',
  importBad: 'Файлът не е валиден SpecDojo прогрес.',
  importOk: 'Прогресът е зареден.',
  reset: 'Нулирай напредъка',
  resetConfirm: 'Това трие XP, поредицата и значките в този браузър.',
  resetYes: 'Да, изтрий',
  storageNote: 'Всичко стои в localStorage на този браузър. Няма акаунт и няма сървър.',
  practiceIntro:
    'Това е системата под тест: login, todos и таблица. Достъпните имена са на английски нарочно — така се пишат локаторите.',
  practiceOpen: 'Отвори в пълен изглед',
  signedIn: (email) => `Signed in as ${email}`,
  invalidLogin: 'Invalid email or password',
  remember: 'Remember me',
  todoLabel: 'What needs doing?',
  add: 'Add',
  all: 'All',
  active: 'Active',
  done: 'Done',
  emptyTodos: 'Nothing in this filter.',
  nightly: 'Nightly runs',
  colName: 'Name',
  colStatus: 'Status',
  colDuration: 'Duration',
  deleteTodo: 'Delete',
  footer: 'Прогресът е в този браузър.',
  levelOf: (track) => track,
  answerPlaceholder: "page.getByRole('button', { name: 'Sign in' })",
  pomHelp: 'Всяка функция връща низ с локатор. Без .click().',
};

const en: Messages = {
  brand: 'SpecDojo',
  tagline: 'A dojo for test automation',
  skip: 'Skip to content',
  home: 'Home',
  leaderboard: 'Leaderboard',
  achievements: 'Achievements',
  practice: 'Practice target',
  profile: 'Profile',
  tracks: 'Tracks',
  streak: 'Streak',
  rank: 'Rank',
  xp: 'XP',
  greeting: (name) => `Hello, ${name}`,
  hero: 'Dojo campaign',
  chooseClass: 'Choose a class',
  classScout: 'Scout',
  classScoutBody: 'A rogue of locators. +3 on Playwright and web quests.',
  classArcanist: 'Arcanist',
  classArcanistBody: 'A wizard of types. +3 on TypeScript quests.',
  classWarden: 'Warden',
  classWardenBody: 'A cleric of stability. +3 on Vitest and beyond the veil.',
  level: 'Level',
  hp: 'HP',
  mainQuest: 'Main campaign',
  sideQuest: 'Side quest',
  skillCheck: 'Skill check',
  critHit: 'Critical hit',
  fumble: 'Natural 1',
  rollLine: (roll, total, dc) => `d20 ${roll} · total ${total} vs DC ${dc}`,
  mobileEditorNote: 'On a phone the editor is a large text field. The TypeScript check is the same as on a wide screen and stops the run on a type error.',
  treasure: 'Treasure',
  heroBody:
    'The main halls are TypeScript and Playwright. Pick a class, clear the rooms, and roll a d20 after a green check. The lesson stays strict.',
  continue: 'Continue',
  dailySprint: 'Daily sprint',
  dailySprintBody: 'The same challenge until midnight. Bonus XP if you finish inside the limit.',
  startSprint: 'Start the sprint',
  sprintNow: 'Sprint mode',
  toNext: (rank) => `to ${rank}`,
  maxRank: 'Final rank',
  days: (count) => (count === 1 ? '1 day' : `${count} days`),
  challenges: (done, total) => `${done}/${total} challenges`,
  recommended: 'Recommended now',
  openTrack: 'Open track',
  back: 'Back to the track',
  lesson: 'Lesson',
  hints: 'Hints',
  hintButton: (n, cost) => `Hint ${n} (−${cost} XP from the reward)`,
  hintsDone: 'No hints left',
  hintNote: 'A hint reduces the XP for this challenge the first time you pass it.',
  run: 'Run checks',
  running: 'Running…',
  checkOrder: 'Check the order',
  submitQuiz: 'Check answers',
  resetCode: 'Reset starter',
  passed: 'Green bar',
  failed: 'Something is still red',
  xpGain: (n) => `+${n} XP`,
  already: (n) => `Already passed · ${n} XP on the books`,
  unlocked: 'Unlocked',
  typeErrors: 'TypeScript stopped the run',
  mutation: 'Mutation report',
  killed: 'killed',
  survived: 'survived',
  reasons: {
    load: 'The code did not load. Check the syntax and the exports.',
    cases: 'A check failed.',
    'min-tests': 'Write more test() blocks.',
    spy: 'Use vi.fn() and assert the call.',
    timers: 'Use vi.useFakeTimers() and advanceTimersByTime().',
    each: 'The test.each table is too short.',
    mutants: 'A mutant survived. The tests do not catch that change.',
    timeout: 'The run timed out. An infinite loop is possible.',
    any: 'Remove the explicit any. It hides the contract.',
    types: 'Fix the type errors before running.',
  },
  strategyRejected: (strategy) =>
    strategy === 'css'
      ? 'A CSS locator is rejected for this task. Use an allowed method.'
      : `The “${strategy}” method is not allowed here.`,
  locatorMismatch: (actual, expected) => `The locator matched ${actual} element(s); the target is ${expected}.`,
  allowed: 'Allowed',
  sutPreview: 'Frame of the system',
  codeUnderTest: 'Code under test',
  orderHelp: 'Order the steps from top to bottom.',
  moveUp: 'Move up',
  moveDown: 'Move down',
  quizNeed: 'Pick an answer for every question.',
  editorLoading: 'The editor is loading…',
  sprintLeft: 'Left',
  sprintOver: 'The limit passed. You can still submit without the bonus.',
  notFound: 'No challenge with that id.',
  emptyAchievements: 'The first green test unlocks First Green Test.',
  locked: 'Locked',
  earned: 'Earned',
  you: 'you',
  botsNote: 'The rivals are seeded bots. Your score stays separate so a real backend can be attached later.',
  bests: 'Sprint personal bests',
  noBests: 'No sprint inside the limit yet.',
  history: 'Recent runs',
  noHistory: 'No run recorded yet.',
  name: 'Leaderboard name',
  exportProgress: 'Export progress',
  importProgress: 'Import JSON',
  importBad: 'That file is not valid SpecDojo progress.',
  importOk: 'Progress loaded.',
  reset: 'Reset progress',
  resetConfirm: 'This erases XP, the streak, and badges in this browser.',
  resetYes: 'Yes, erase it',
  storageNote: 'Everything stays in localStorage in this browser. No account and no server.',
  practiceIntro:
    'This is the system under test: a login, todos, and a table. Accessible names stay in English on purpose — that is how the locators are written.',
  practiceOpen: 'Open the full target',
  signedIn: (email) => `Signed in as ${email}`,
  invalidLogin: 'Invalid email or password',
  remember: 'Remember me',
  todoLabel: 'What needs doing?',
  add: 'Add',
  all: 'All',
  active: 'Active',
  done: 'Done',
  emptyTodos: 'Nothing in this filter.',
  nightly: 'Nightly runs',
  colName: 'Name',
  colStatus: 'Status',
  colDuration: 'Duration',
  deleteTodo: 'Delete',
  footer: 'Progress stays in this browser.',
  levelOf: (track) => track,
  answerPlaceholder: "page.getByRole('button', { name: 'Sign in' })",
  pomHelp: 'Each function returns a locator string. No .click().',
};

export const messages: Record<Locale, Messages> = { bg, en };

export function explainCase(message: string | undefined, t: Messages): string {
  if (!message) return '';
  if (message.startsWith('strategy:')) return t.strategyRejected(message.slice('strategy:'.length));
  if (message.startsWith('mismatch:')) {
    const [, actual, expected] = message.split(':');
    return t.locatorMismatch(actual ?? '0', expected ?? '0');
  }
  if (message.startsWith('parse:')) return message.slice('parse:'.length);
  if (message === 'target-missing') return 'Internal target selector matched nothing.';
  return message;
}
