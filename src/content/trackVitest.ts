import { TEST_GLOBALS } from './globals';
import type { Challenge } from './types';
import { text } from './types';

const weakTest = `test('replace this test', () => {
  expect(true).toBe(true);
});
`;

export const vitestChallenges: Challenge[] = [
  {
    id: 'vitest-structure',
    trackId: 'vitest',
    order: 1,
    xp: 80,
    kind: 'quiz',
    tags: [],
    title: text('Структура на теста', 'Test structure'),
    lesson: text(
      `Vitest ползва същите думи като Jest: \`describe\`, \`test\` / \`it\`, \`expect\`. \`describe\` групира един subject. Не е lifecycle и не е substitute за модул.

AAA е Arrange, Act, Assert. В единен тест това се чете отгоре надолу: данни, едно действие, твърдение, което би паднало с полезно съобщение.

\`expect(saved).toBe(true)\` е слабо, ако въпросът е „записа ли се този email“. Зеленото тогава не значи, че е записан правилният адрес. Утвърждавай стойността, която потребителят или контрактът вижда.`,
      `Vitest uses the same words as Jest: \`describe\`, \`test\` / \`it\`, \`expect\`. \`describe\` groups one subject. It is not a lifecycle and it is not a substitute for a module.

AAA is Arrange, Act, Assert. In a unit test that reads top to bottom: data, one action, then an assertion that would fail with a useful message.

\`expect(saved).toBe(true)\` is weak when the question is "was this email stored". Green then does not mean the right address was stored. Assert the value the user or the contract can see.`,
    ),
    hints: [
      text('AAA е Arrange, Act, Assert.', 'AAA is Arrange, Act, Assert.'),
      text('По-силното твърдение гледа email-а, не булев флаг.', 'The stronger assertion looks at the email, not a boolean flag.'),
    ],
    questions: [
      {
        prompt: text('Какво означава AAA в подредбата на тест?', 'What does AAA mean in the shape of a test?'),
        choices: [
          text('Arrange, Act, Assert', 'Arrange, Act, Assert'),
          text('Async, Await, Abort', 'Async, Await, Abort'),
          text('Any, All, Apply', 'Any, All, Apply'),
          text('Assume, Avoid, Allow', 'Assume, Avoid, Allow'),
        ],
        correctIndex: 0,
        explain: text(
          'Трите стъпки правят падението локално: виждаш данните, действието и счупеното твърдение.',
          'The three steps keep a failure local: you see the data, the action, and the broken assertion.',
        ),
      },
      {
        prompt: text('За какво е `describe`?', 'What is `describe` for?'),
        choices: [
          text('Групира тестове за един subject.', 'It groups tests that share a subject.'),
          text('Пусска CI.', 'It starts CI.'),
          text('Декларира TypeScript интерфейс.', 'It declares a TypeScript interface.'),
          text('Отваря браузър.', 'It opens a browser.'),
        ],
        correctIndex: 0,
        explain: text(
          'Името на `describe` е контекстът в репорта: `shippingCost > rejects 0 kg`, не плосък списък от „works“.',
          'The `describe` name is context in the report: `shippingCost > rejects 0 kg`, not a flat list of "works".',
        ),
      },
      {
        prompt: text(
          'Кое твърдение доказва, че е записан точният email?',
          'Which assertion proves the exact email was stored?',
        ),
        choices: [
          text('`expect(saved).toBe(true)`', '`expect(saved).toBe(true)`'),
          text("`expect(saved.email).toBe('qa@example.com')`", "`expect(saved.email).toBe('qa@example.com')`"),
          text('`expect(true).toBe(true)`', '`expect(true).toBe(true)`'),
          text('Празен тест без expect.', 'An empty test with no expect.'),
        ],
        correctIndex: 1,
        explain: text(
          'Булевият флаг може да е true и при грешен адрес. Сравни стойността, която контрактът обещава.',
          'A boolean flag can be true even when the address is wrong. Compare the value the contract promises.',
        ),
      },
    ],
  },
  {
    id: 'vitest-matchers',
    trackId: 'vitest',
    order: 2,
    xp: 150,
    sprintSeconds: 200,
    kind: 'author',
    tags: [],
    requireTypecheck: true,
    minTests: 3,
    title: text('Matchers на границите', 'Matchers on the boundaries'),
    lesson: text(
      `\`formatDuration\` е малка чиста функция. Такива функции носят граничните стойности на product правилото, не UI тестът.

Спецификация:

- под 1000 ms: \`0\` → \`0ms\`, \`999\` → \`999ms\`
- от 1000 включително до 59999: цели секунди надолу, \`1000\` → \`1s\`, \`1500\` → \`1s\`
- от 60000: \`60000\` → \`1m 0s\`, \`90000\` → \`1m 30s\`

В това доджо \`test\` и \`expect\` са вече в scope, както в Vitest файл. Не пиши \`import\`. Един тест, който само казва \`expect(true).toBe(true)\`, е зелен и безполезен: mutation отчетът долу ще остави мутантите живи.

Пиши отделни \`test()\` блокове за милисекундите, границата на секундата и минутите.`,
      `\`formatDuration\` is a small pure function. Boundary values for a product rule belong on functions like this, not only in a UI test.

Spec:

- under 1000 ms: \`0\` → \`0ms\`, \`999\` → \`999ms\`
- from 1000 inclusive through 59999: whole seconds rounded down, \`1000\` → \`1s\`, \`1500\` → \`1s\`
- from 60000: \`60000\` → \`1m 0s\`, \`90000\` → \`1m 30s\`

In this dojo \`test\` and \`expect\` are already in scope, the way they are inside a Vitest file. Do not import them. A test that only says \`expect(true).toBe(true)\` is green and useless: the mutation report below will leave the mutants alive.

Write separate \`test()\` blocks for milliseconds, the one-second boundary, and minutes.`,
    ),
    hints: [
      text('Провери 999 и 1000 отделно. Това е границата между `ms` и `s`.', 'Check 999 and 1000 separately. That is the boundary between `ms` and `s`.'),
      text('90000 ms е 1 минута и 30 секунди, не 2 минути.', '90000 ms is 1 minute and 30 seconds, not 2 minutes.'),
    ],
    readme: text(
      'Кодът под тест е видим. Мутантите не са. Тестовете ти трябва да са зелени върху него и червени върху всеки мутант.',
      'The code under test is visible. The mutants are not. Your tests must be green on this code and red on every mutant.',
    ),
    declarations: `${TEST_GLOBALS}\ndeclare function formatDuration(ms: number): string;\n`,
    sut: `function formatDuration(ms) {
  if (ms < 1000) return ms + 'ms';
  if (ms < 60000) return Math.floor(ms / 1000) + 's';
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return mins + 'm ' + secs + 's';
}
`,
    mutants: [
      {
        id: 'inclusive-ms',
        label: '1000ms stays in the ms branch',
        code: `function formatDuration(ms) {
  if (ms <= 1000) return ms + 'ms';
  if (ms < 60000) return Math.floor(ms / 1000) + 's';
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return mins + 'm ' + secs + 's';
}
`,
      },
      {
        id: 'round-minutes',
        label: 'minutes are rounded instead of floored',
        code: `function formatDuration(ms) {
  if (ms < 1000) return ms + 'ms';
  if (ms < 60000) return Math.floor(ms / 1000) + 's';
  const mins = Math.round(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return mins + 'm ' + secs + 's';
}
`,
      },
      {
        id: 'missing-suffix',
        label: 'milliseconds drop the ms suffix',
        code: `function formatDuration(ms) {
  if (ms < 1000) return String(ms);
  if (ms < 60000) return Math.floor(ms / 1000) + 's';
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return mins + 'm ' + secs + 's';
}
`,
      },
      {
        id: 'ceil-seconds',
        label: 'seconds use ceil',
        code: `function formatDuration(ms) {
  if (ms < 1000) return ms + 'ms';
  if (ms < 60000) return Math.ceil(ms / 1000) + 's';
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return mins + 'm ' + secs + 's';
}
`,
      },
    ],
    starter: weakTest,
    solution: `test('renders milliseconds under one second', () => {
  expect(formatDuration(0)).toBe('0ms');
  expect(formatDuration(999)).toBe('999ms');
});

test('one second is the boundary', () => {
  expect(formatDuration(1000)).toBe('1s');
  expect(formatDuration(1500)).toBe('1s');
  expect(formatDuration(59999)).toBe('59s');
});

test('minutes start at 60 seconds', () => {
  expect(formatDuration(60000)).toBe('1m 0s');
  expect(formatDuration(90000)).toBe('1m 30s');
});
`,
  },
  {
    id: 'vitest-mocks',
    trackId: 'vitest',
    order: 3,
    xp: 150,
    kind: 'author',
    tags: [],
    requireTypecheck: true,
    minTests: 2,
    requireSpy: true,
    title: text('Spy върху зависимост', 'A spy on a dependency'),
    lesson: text(
      `\`notify\` не праща имейл сам. Получава \`send\`. Това е шевът, който mock-ваш — не \`fetch\` на целия свят, ако функцията приема зависимостта отвън.

\`vi.fn()\` записва извикванията в \`mock.calls\`. В това доджо има и \`toHaveBeenCalled\`, \`toHaveBeenCalledTimes\` и \`toHaveBeenCalledWith\`.

Спецификация на \`notify\`:

- активен потребител: вика \`send('Welcome ' + email)\` и връща \`true\`
- неактивен: не вика \`send\` и връща \`false\`

Ако провериш само върнатата стойност, мутант който праща грешен текст остава жив. Spy-ът е assertion за страничния ефект.`,
      `\`notify\` does not send mail by itself. It receives \`send\`. That seam is what you mock — not the entire world's \`fetch\` — when the function already takes the dependency as an argument.

\`vi.fn()\` records calls on \`mock.calls\`. This dojo also has \`toHaveBeenCalled\`, \`toHaveBeenCalledTimes\`, and \`toHaveBeenCalledWith\`.

Spec for \`notify\`:

- active user: calls \`send('Welcome ' + email)\` and returns \`true\`
- inactive user: does not call \`send\` and returns \`false\`

If you only check the return value, a mutant that sends the wrong text stays alive. The spy is the assertion for the side effect.`,
    ),
    hints: [
      text('`const send = vi.fn()`, после подай `send` на `notify`.', '`const send = vi.fn()`, then pass `send` into `notify`.'),
      text('За неактивния потребител ползвай `expect(send).not.toHaveBeenCalled()`.', 'For the inactive user, use `expect(send).not.toHaveBeenCalled()`.'),
    ],
    readme: text(
      '`vi.fn()` е задължителен. Провери и текста на съобщението, не само `true`/`false`.',
      '`vi.fn()` is required. Check the message text, not only `true`/`false`.',
    ),
    declarations: `${TEST_GLOBALS}
type NotifyUser = { active: boolean; email: string };
declare function notify(user: NotifyUser, send: (message: string) => void): boolean;
`,
    sut: `function notify(user, send) {
  if (!user.active) return false;
  send('Welcome ' + user.email);
  return true;
}
`,
    mutants: [
      {
        id: 'sends-when-inactive',
        label: 'inactive users still get mail',
        code: `function notify(user, send) {
  send('Welcome ' + user.email);
  return user.active;
}
`,
      },
      {
        id: 'wrong-template',
        label: 'the template says Hi instead of Welcome',
        code: `function notify(user, send) {
  if (!user.active) return false;
  send('Hi ' + user.email);
  return true;
}
`,
      },
      {
        id: 'inactive-returns-true',
        label: 'inactive users return true',
        code: `function notify(user, send) {
  if (!user.active) return true;
  send('Welcome ' + user.email);
  return true;
}
`,
      },
    ],
    starter: weakTest,
    solution: `test('sends a welcome message for an active user', () => {
  const send = vi.fn();
  const ok = notify({ active: true, email: 'qa@example.com' }, send);
  expect(ok).toBe(true);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith('Welcome qa@example.com');
});

test('does not send when the user is inactive', () => {
  const send = vi.fn();
  const ok = notify({ active: false, email: 'qa@example.com' }, send);
  expect(ok).toBe(false);
  expect(send).not.toHaveBeenCalled();
});
`,
  },
  {
    id: 'vitest-timers',
    trackId: 'vitest',
    order: 4,
    xp: 160,
    kind: 'author',
    tags: [],
    requireTypecheck: true,
    minTests: 2,
    requireFakeTimers: true,
    title: text('Фалшиви таймери', 'Fake timers'),
    lesson: text(
      `\`debounce\` отлага повикването. С истински \`setTimeout\` тестът става бавен и понякога flaky. \`vi.useFakeTimers()\` плюс \`vi.advanceTimersByTime(ms)\` мести часовника детерминистично.

Спецификация:

- повикване не става, докато не мине \`wait\`
- ново повикване преди \`wait\` нулира таймера
- след паузата се вика само последната серия аргументи

В това доджо фалшивите таймери са задължителни. \`advanceTimersByTime\` без \`useFakeTimers\` хвърля. Не ползвай реален \`setTimeout\` от 200 ms — worker-ът има къс таймаут, а тестът учи грешния навик.

Два теста стигат, ако единият стреля твърде рано, а другият докаже reset-а и последните аргументи.`,
      `\`debounce\` delays the call. A real \`setTimeout\` makes the test slow and sometimes flaky. \`vi.useFakeTimers()\` plus \`vi.advanceTimersByTime(ms)\` moves the clock deterministically.

Spec:

- a call does not happen until \`wait\` has passed
- a new call before \`wait\` resets the timer
- after the pause, only the latest arguments are used

Fake timers are required in this dojo. \`advanceTimersByTime\` without \`useFakeTimers\` throws. Do not use a real 200 ms \`setTimeout\` — the worker has a short timeout, and the test would teach the wrong habit.

Two tests are enough if one fires too early and the other proves the reset and the latest arguments.`,
    ),
    hints: [
      text('Викай `vi.useFakeTimers()` вътре в теста, преди `debounce`.', 'Call `vi.useFakeTimers()` inside the test, before `debounce`.'),
      text('Преди \`wait\` очаквай 0 повиквания. След две бързи повиквания очаквай само последното.', 'Before `wait` elapses, expect 0 calls. After two quick calls, expect only the latest one.'),
    ],
    readme: text(
      'Ползвай `vi.useFakeTimers()` и `vi.advanceTimersByTime()`. Spy-ът е `vi.fn()`.',
      'Use `vi.useFakeTimers()` and `vi.advanceTimersByTime()`. The spy is `vi.fn()`.',
    ),
    declarations: `${TEST_GLOBALS}
declare function debounce(fn: (...args: any[]) => unknown, wait: number): (...args: any[]) => void;
`,
    sut: `function debounce(fn, wait) {
  let timer = null;
  return function (...args) {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(function () {
      timer = null;
      fn.apply(null, args);
    }, wait);
  };
}
`,
    mutants: [
      {
        id: 'no-reset',
        label: 'a second call does not cancel the first timer',
        code: `function debounce(fn, wait) {
  let timer = null;
  return function (...args) {
    timer = setTimeout(function () {
      timer = null;
      fn.apply(null, args);
    }, wait);
  };
}
`,
      },
      {
        id: 'zero-wait',
        label: 'the wait is always 0',
        code: `function debounce(fn, wait) {
  let timer = null;
  return function (...args) {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(function () {
      timer = null;
      fn.apply(null, args);
    }, 0);
  };
}
`,
      },
      {
        id: 'first-args',
        label: 'the first arguments win, not the latest',
        code: `function debounce(fn, wait) {
  let timer = null;
  let first = null;
  return function (...args) {
    if (first === null) first = args;
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(function () {
      timer = null;
      fn.apply(null, first);
    }, wait);
  };
}
`,
      },
    ],
    starter: weakTest,
    solution: `test('does not fire before the wait', () => {
  vi.useFakeTimers();
  const fn = vi.fn();
  const debounced = debounce(fn, 50);
  debounced('early');
  vi.advanceTimersByTime(49);
  expect(fn).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(fn).toHaveBeenCalledTimes(1);
  expect(fn).toHaveBeenCalledWith('early');
});

test('resets the timer and keeps the latest arguments', () => {
  vi.useFakeTimers();
  const fn = vi.fn();
  const debounced = debounce(fn, 200);
  debounced('a');
  vi.advanceTimersByTime(199);
  debounced('b');
  vi.advanceTimersByTime(199);
  expect(fn).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(fn).toHaveBeenCalledTimes(1);
  expect(fn).toHaveBeenCalledWith('b');
});
`,
  },
  {
    id: 'vitest-snapshots',
    trackId: 'vitest',
    order: 5,
    xp: 80,
    kind: 'quiz',
    tags: [],
    title: text('Кога snapshot-ът помага', 'When a snapshot helps'),
    lesson: text(
      `\`toMatchSnapshot\` е полезен, когато сериализираният резултат е голям и искаш diff: JSON контракт, стабилна DOM структура, текстово дърво. Не е оракул, ако не знаеш какво трябва да стане.

Snapshot гние от timestamps, случайни id-та и абсолютни пътища. Маскирай ги преди сравнението или не ги слагай вътре.

Когато snapshot падне, първо чети diff-а. \`vitest -u\` е решение само ако промяната е нарочна. Автоматичен update в CI превръща регресията в новия еталон.`,
      `\`toMatchSnapshot\` helps when the serialized result is large and you want a diff: a JSON contract, a stable DOM shape, a text tree. It is not an oracle when you do not know what should happen.

Snapshots rot on timestamps, random ids, and absolute paths. Mask those before comparing, or keep them out.

When a snapshot fails, read the diff first. \`vitest -u\` is a decision only when the change is intentional. An automatic update in CI turns a regression into the new baseline.`,
    ),
    hints: [
      text('Snapshot без преглед на diff-а не е проверка.', 'A snapshot you do not review is not a check.'),
      text('Време и random id правят diff-а безполезен.', 'Time and random ids make the diff useless.'),
    ],
    questions: [
      {
        prompt: text('Кога snapshot е уместен?', 'When is a snapshot a good fit?'),
        choices: [
          text('Голям стабилен изход, който преглеждаш при промяна.', 'A large stable output that you review when it changes.'),
          text('Когато не знаеш очакваното поведение.', 'When you do not know the expected behavior.'),
          text('За да избегнеш assertion-и.', 'So you can avoid assertions.'),
          text('За текущ час и random id без маска.', 'For the current time and a random id, with no mask.'),
        ],
        correctIndex: 0,
        explain: text(
          'Стойността на snapshot-а е diff-ът върху нещо, което човек може да одобри. Иначе е шум.',
          'The value of a snapshot is a diff of something a human can approve. Otherwise it is noise.',
        ),
      },
      {
        prompt: text('Кое прави snapshot-а шумен или flaky?', 'What makes a snapshot noisy or flaky?'),
        choices: [
          text('Timestamps, случайни id-та или абсолютни пътища.', 'Timestamps, random ids, or absolute paths.'),
          text('Фиксирана фикстура.', 'A fixed fixture.'),
          text('Име на snapshot-а.', 'The snapshot name.'),
          text('Пускане в CI.', 'Running it in CI.'),
        ],
        correctIndex: 0,
        explain: text(
          'Махни нестабилното поле преди \`toMatchSnapshot\`, или assertion-ът сравнява конкретното стабилно поле.',
          'Remove the unstable field before `toMatchSnapshot`, or assert the specific stable field instead.',
        ),
      },
      {
        prompt: text('Snapshot в CI пада неочаквано. Първа реакция?', 'A snapshot fails unexpectedly in CI. First reaction?'),
        choices: [
          text('Веднага `-u` и commit.', 'Immediately `-u` and commit.'),
          text('Прочети diff-а и реши дали промяната е нарочна.', 'Read the diff and decide whether the change is intentional.'),
          text('Изтрий теста.', 'Delete the test.'),
          text('Добави retry.', 'Add a retry.'),
        ],
        correctIndex: 1,
        explain: text(
          'Update-ът е продуктно решение. Retry-ът не оправя грешен еталон.',
          'Updating is a product decision. A retry does not fix a wrong baseline.',
        ),
      },
    ],
  },
  {
    id: 'vitest-each',
    trackId: 'vitest',
    order: 6,
    xp: 160,
    kind: 'author',
    tags: [],
    requireTypecheck: true,
    minTests: 3,
    minEachCases: 4,
    title: text('Параметризирани случаи', 'Parameterized cases'),
    lesson: text(
      `\`test.each\` е таблицата, която senior QA вече държи в главата си: редове за класове и граници, една и съща проверка.

\`shippingCost(weightKg, zone)\`:

- теглото трябва да е \`> 0\` и \`<= 30\`, иначе \`throw new Error('invalid weight')\`
- първият килограм е в базовата цена, всеки започнат следващ килограм е допълнителен
- \`bg\`: 5 + 2 × допълнителни, \`eu\`: 12 + 4 × допълнителни, \`world\`: 25 + 8 × допълнителни
- \`1\` кг до BG е 5. \`1.1\` кг е 7, защото \`Math.ceil(0.1)\` е 1. \`2\` кг до BG е 7.

Ползвай \`test.each([[weight, zone, expected], ...])\` и отделни тестове за \`0\` и \`31\`. Ред, който не убива мутант (грешен ceil, грешна тарифа, липсващ throw), не се брои за дизайн на тестове.

Синтаксисът тук е същият като във Vitest: \`test.each(rows)('name %s %s', (weight, zone, expected) => { ... })\`.`,
      `\`test.each\` is the table a senior QA already keeps in their head: rows for classes and boundaries, one assertion shape.

\`shippingCost(weightKg, zone)\`:

- weight must be \`> 0\` and \`<= 30\`, otherwise \`throw new Error('invalid weight')\`
- the first kilogram is included in the base price; every started extra kilogram is additional
- \`bg\`: 5 + 2 × extra, \`eu\`: 12 + 4 × extra, \`world\`: 25 + 8 × extra
- \`1\` kg to BG is 5. \`1.1\` kg is 7, because \`Math.ceil(0.1)\` is 1. \`2\` kg to BG is 7.

Use \`test.each([[weight, zone, expected], ...])\` and separate tests for \`0\` and \`31\`. A row that kills no mutant (wrong ceil, wrong rate, missing throw) does not count as test design.

The syntax here matches Vitest: \`test.each(rows)('name %s %s', (weight, zone, expected) => { ... })\`.`,
    ),
    hints: [
      text('`1.1` кг до BG струва 7, не 5. Това убива `floor` вместо `ceil`.', '`1.1` kg to BG costs 7, not 5. That kills `floor` instead of `ceil`.'),
      text('Отделни `expect(() => shippingCost(0, "bg")).toThrow()` и същото за 31.', 'Separate `expect(() => shippingCost(0, "bg")).toThrow()` and the same for 31.'),
    ],
    readme: text(
      'Таблицата трябва да има поне 4 реда. Мутантите включват грешен ceil, грешна цена и липсващ throw.',
      'The table needs at least 4 rows. Mutants include a bad ceil, a bad price, and a missing throw.',
    ),
    declarations: `${TEST_GLOBALS}
declare function shippingCost(weightKg: number, zone: 'bg' | 'eu' | 'world'): number;
`,
    sut: `function extraUnits(weight) {
  if (weight <= 1) return 0;
  return Math.ceil(weight - 1);
}
function shippingCost(weightKg, zone) {
  if (typeof weightKg !== 'number' || !(weightKg > 0) || weightKg > 30) {
    throw new Error('invalid weight');
  }
  const rates = { bg: [5, 2], eu: [12, 4], world: [25, 8] };
  const rate = rates[zone];
  if (!rate) throw new Error('invalid zone');
  return rate[0] + rate[1] * extraUnits(weightKg);
}
`,
    mutants: [
      {
        id: 'floor',
        label: 'extra kg uses floor',
        code: `function extraUnits(weight) {
  if (weight <= 1) return 0;
  return Math.floor(weight - 1);
}
function shippingCost(weightKg, zone) {
  if (typeof weightKg !== 'number' || !(weightKg > 0) || weightKg > 30) throw new Error('invalid weight');
  const rates = { bg: [5, 2], eu: [12, 4], world: [25, 8] };
  const rate = rates[zone];
  return rate[0] + rate[1] * extraUnits(weightKg);
}
`,
      },
      {
        id: 'bg-rate',
        label: 'BG extra rate is 3',
        code: `function extraUnits(weight) {
  if (weight <= 1) return 0;
  return Math.ceil(weight - 1);
}
function shippingCost(weightKg, zone) {
  if (typeof weightKg !== 'number' || !(weightKg > 0) || weightKg > 30) throw new Error('invalid weight');
  const rates = { bg: [5, 3], eu: [12, 4], world: [25, 8] };
  const rate = rates[zone];
  return rate[0] + rate[1] * extraUnits(weightKg);
}
`,
      },
      {
        id: 'zero-ok',
        label: 'zero weight is accepted',
        code: `function extraUnits(weight) {
  if (weight <= 1) return 0;
  return Math.ceil(weight - 1);
}
function shippingCost(weightKg, zone) {
  if (typeof weightKg !== 'number' || weightKg > 30) throw new Error('invalid weight');
  const rates = { bg: [5, 2], eu: [12, 4], world: [25, 8] };
  const rate = rates[zone];
  return rate[0] + rate[1] * extraUnits(weightKg);
}
`,
      },
      {
        id: 'heavy-ok',
        label: '31kg is accepted',
        code: `function extraUnits(weight) {
  if (weight <= 1) return 0;
  return Math.ceil(weight - 1);
}
function shippingCost(weightKg, zone) {
  if (typeof weightKg !== 'number' || !(weightKg > 0)) throw new Error('invalid weight');
  const rates = { bg: [5, 2], eu: [12, 4], world: [25, 8] };
  const rate = rates[zone];
  return rate[0] + rate[1] * extraUnits(weightKg);
}
`,
      },
      {
        id: 'eu-base',
        label: 'EU base price is 10',
        code: `function extraUnits(weight) {
  if (weight <= 1) return 0;
  return Math.ceil(weight - 1);
}
function shippingCost(weightKg, zone) {
  if (typeof weightKg !== 'number' || !(weightKg > 0) || weightKg > 30) throw new Error('invalid weight');
  const rates = { bg: [5, 2], eu: [10, 4], world: [25, 8] };
  const rate = rates[zone];
  return rate[0] + rate[1] * extraUnits(weightKg);
}
`,
      },
    ],
    starter: weakTest,
    solution: `test.each([
  [1, 'bg', 5],
  [1.1, 'bg', 7],
  [2, 'bg', 7],
  [1, 'eu', 12],
  [2.2, 'eu', 20],
  [1, 'world', 25],
  [30, 'world', 257],
])('ships %s kg to %s', (weight, zone, expected) => {
  expect(shippingCost(weight, zone)).toBe(expected);
});

test('rejects 0 kg', () => {
  expect(() => shippingCost(0, 'bg')).toThrow('invalid weight');
});

test('rejects 31 kg', () => {
  expect(() => shippingCost(31, 'eu')).toThrow('invalid weight');
});
`,
  },
  {
    id: 'vitest-coverage',
    trackId: 'vitest',
    order: 7,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('Какво coverage не доказва', 'What coverage does not prove'),
    lesson: text(
      `Репорт:

\`\`\`text
File         % Stmts   % Branch
shipping.ts    100        50
\`\`\`

100% statements значи, че всеки ред е изпълнен. 50% branch значи, че някое решение е имало само един изход. Тук непокритият клон е \`weight <= 0\`, който трябва да хвърли.

Coverage не казва дали очакваната стойност е вярна. Тест, който минава през реда \`return 5\` и сравнява с \`5\`, е зелен и при грешна тарифа, ако и оракулът е грешен. Затова mutation testing (по-надолу в доджото) допълва coverage: мутантът сменя тарифата и гледа дали тестът почервенява.

Празно \`expect(true)\` може да вдигне statement coverage, ако извика функцията и игнорира резултата. Това не е проверка.`,
      `A report:

\`\`\`text
File         % Stmts   % Branch
shipping.ts    100        50
\`\`\`

100% statements means every line ran. 50% branch means some decision had only one outcome. Here the uncovered branch is \`weight <= 0\`, which must throw.

Coverage does not say whether the expected value is right. A test that runs the line \`return 5\` and compares it to \`5\` stays green on a wrong tariff when the oracle is wrong too. Mutation testing (later in the dojo) complements coverage: a mutant changes the tariff and you see whether the test goes red.

An empty \`expect(true)\` can raise statement coverage if it calls the function and ignores the result. That is not a check.`,
    ),
    hints: [
      text('Branch coverage пада, когато един от изходите на if не е изпълнен.', 'Branch coverage drops when one side of an if never runs.'),
      text('Покритието не валидира очакваната стойност.', 'Coverage does not validate the expected value.'),
    ],
    questions: [
      {
        prompt: text(
          '100% statements и 50% branches означава:',
          '100% statements and 50% branches means:',
        ),
        choices: [
          text('Всеки ред е минал, но решение има изход, който не е изпълнен.', 'Every line ran, but a decision has an outcome that never ran.'),
          text('Тестовете са паднали.', 'The tests failed.'),
          text('Половината файл липсва.', 'Half the file is missing.'),
          text('Coverage доказва коректност.', 'Coverage proves correctness.'),
        ],
        correctIndex: 0,
        explain: text(
          'Statement coverage е слабо за `if`. Branch coverage пита и за двата изхода.',
          'Statement coverage is weak for an `if`. Branch coverage asks about both outcomes.',
        ),
      },
      {
        prompt: text('Кой тест запълва липсващия клон `weight <= 0`?', 'Which test fills the missing `weight <= 0` branch?'),
        choices: [
          text("`shippingCost(0, 'bg')` очаква throw.", "`shippingCost(0, 'bg')` expects a throw."),
          text("Още веднъж `shippingCost(1, 'bg')` очаква 5.", "`shippingCost(1, 'bg')` expects 5, again."),
          text('Snapshot на сорс файла.', 'A snapshot of the source file.'),
          text('`describe.skip` на целия suite.', '`describe.skip` on the whole suite.'),
        ],
        correctIndex: 0,
        explain: text(
          'Клонът се изпълнява само ако тестът влезе в него. Повторният щастлив път не го пипа.',
          'The branch runs only if a test enters it. Repeating the happy path does not touch it.',
        ),
      },
      {
        prompt: text('Coverage не ти казва:', 'Coverage does not tell you:'),
        choices: [
          text('Дали оракулът (очакваната стойност) е верен.', 'Whether the oracle (the expected value) is correct.'),
          text('Кои редове са изпълнени.', 'Which lines ran.'),
          text('Кои клонове са изпълнени.', 'Which branches ran.'),
          text('Че файл не е импортнат от тест.', 'That a file was not imported by a test.'),
        ],
        correctIndex: 0,
        explain: text(
          'Инструментът брои изпълнение, не истина. Грешен `toBe(5)` върху грешна функция е 100% и зелен.',
          'The tool counts execution, not truth. A wrong `toBe(5)` on a wrong function is 100% and green.',
        ),
      },
    ],
  },
  {
    id: 'vitest-async-bug',
    trackId: 'vitest',
    order: 8,
    xp: 130,
    kind: 'code',
    tags: ['bug'],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Изгубен await', 'A lost await'),
    lesson: text(
      `Този бъг е любимият на flaky suite-овете. Функцията тръгва \`fetchScore()\`, поглъща rejection-а и веднага връща \`0\`. Promise-ът още не е готов. Тест без await към резултата е зелен за грешната причина.

Поправката е \`return fetchScore()\` или \`return await fetchScore()\`. Тогава стойността и rejection-ът се разпространяват и \`await expect(...).rejects\` вижда \`down\`.

Не връщай константа преди задачата да свърши и не крий грешката в празен \`catch\`.`,
      `This bug is a favorite of flaky suites. The function starts \`fetchScore()\`, swallows the rejection, and immediately returns \`0\`. The promise is not ready. A test that does not await the result is green for the wrong reason.

The fix is \`return fetchScore()\` or \`return await fetchScore()\`. The value and the rejection then propagate, and \`await expect(...).rejects\` can see \`down\`.

Do not return a constant before the work finishes, and do not hide the error in an empty \`catch\`.`,
    ),
    hints: [
      text('`.then` без `return` или `await` не спира функцията.', '`.then` without `return` or `await` does not pause the function.'),
      text('`await fetchScore()` и върни числото. Не хващай грешката.', '`await fetchScore()` and return the number. Do not catch the error.'),
    ],
    starter: `export async function loadScore(fetchScore: () => Promise<number>): Promise<number> {
  const pending = fetchScore();
  void pending.catch(() => undefined);
  return 0;
}
`,
    solution: `export async function loadScore(fetchScore: () => Promise<number>): Promise<number> {
  return fetchScore();
}
`,
    tests: [
      {
        name: 'returns the loaded score',
        code: `expect(await exports.loadScore(async () => 42)).toBe(42);`,
      },
      {
        name: 'propagates a rejection',
        code: `await expect(exports.loadScore(async () => {
  throw new Error('down');
})).rejects.toThrow('down');`,
      },
    ],
  },
  {
    id: 'vitest-errors',
    trackId: 'vitest',
    order: 9,
    xp: 140,
    kind: 'author',
    tags: [],
    requireTypecheck: true,
    minTests: 3,
    title: text('Грешни пътища', 'Error paths'),
    lesson: text(
      `\`parseJsonConfig\` е валидаторът преди тестът да продължи с грешен \`env\`. Щастливият път не стига.

Спецификация:

- невалиден JSON → \`throw new Error('invalid json')\`
- не-обект → \`throw new Error('config must be an object')\`
- липсващ, празен или не-низ \`env\` → \`throw new Error('env is required')\`
- низ с интервали се trim-ва: \`'{"env":"  stage  "}'\` → \`{ env: 'stage' }\`

\`expect(() => parseJsonConfig('{')).toThrow('invalid json')\` проверява синхронен throw. Без функцията-обвивка \`toThrow\` не вижда грешката — тя гърми преди \`expect\` да я хване.

Мутантите тук приемат липсващ env, не режат интервалите, преглъщат счупен JSON или приемат число. Всеки трябва да падне.`,
      `\`parseJsonConfig\` is the validator that stops a test from continuing with a bad \`env\`. The happy path is not enough.

Spec:

- invalid JSON → \`throw new Error('invalid json')\`
- a non-object → \`throw new Error('config must be an object')\`
- a missing, empty, or non-string \`env\` → \`throw new Error('env is required')\`
- a padded string is trimmed: \`'{"env":"  stage  "}'\` → \`{ env: 'stage' }\`

\`expect(() => parseJsonConfig('{')).toThrow('invalid json')\` checks a synchronous throw. Without the wrapper function, \`toThrow\` never sees the error — it explodes before \`expect\` can catch it.

The mutants here accept a missing env, skip trimming, swallow broken JSON, or accept a number. Each one has to fail.`,
    ),
    hints: [
      text('Обвий викането: `expect(() => parseJsonConfig(...)).toThrow(...)`.', 'Wrap the call: `expect(() => parseJsonConfig(...)).toThrow(...)`.'),
      text("Провери и trim: вход с интервали около `stage` трябва да върне `stage`.", 'Also check trim: input with spaces around `stage` must return `stage`.'),
    ],
    readme: text(
      'Покрий валиден trim, счупен JSON, липсващ env и числов env.',
      'Cover a trimmed valid value, broken JSON, a missing env, and a numeric env.',
    ),
    declarations: `${TEST_GLOBALS}
declare function parseJsonConfig(raw: string): { env: string };
`,
    sut: `function parseJsonConfig(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new Error('invalid json');
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error('config must be an object');
  }
  const env = data.env;
  if (typeof env !== 'string' || env.trim() === '') {
    throw new Error('env is required');
  }
  return { env: env.trim() };
}
`,
    mutants: [
      {
        id: 'missing-ok',
        label: 'a missing env becomes dev',
        code: `function parseJsonConfig(raw) {
  let data;
  try { data = JSON.parse(raw); } catch (error) { throw new Error('invalid json'); }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('config must be an object');
  const env = data.env;
  if (typeof env !== 'string' || env.trim() === '') return { env: 'dev' };
  return { env: env.trim() };
}
`,
      },
      {
        id: 'no-trim',
        label: 'env is not trimmed',
        code: `function parseJsonConfig(raw) {
  let data;
  try { data = JSON.parse(raw); } catch (error) { throw new Error('invalid json'); }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('config must be an object');
  const env = data.env;
  if (typeof env !== 'string' || env.trim() === '') throw new Error('env is required');
  return { env };
}
`,
      },
      {
        id: 'bad-json-ok',
        label: 'invalid json returns dev',
        code: `function parseJsonConfig(raw) {
  let data;
  try { data = JSON.parse(raw); } catch (error) { return { env: 'dev' }; }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('config must be an object');
  const env = data.env;
  if (typeof env !== 'string' || env.trim() === '') throw new Error('env is required');
  return { env: env.trim() };
}
`,
      },
      {
        id: 'number-ok',
        label: 'a numeric env is coerced',
        code: `function parseJsonConfig(raw) {
  let data;
  try { data = JSON.parse(raw); } catch (error) { throw new Error('invalid json'); }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('config must be an object');
  const env = data.env;
  if (env == null || String(env).trim() === '') throw new Error('env is required');
  return { env: String(env).trim() };
}
`,
      },
    ],
    starter: weakTest,
    solution: `test('reads a trimmed env', () => {
  expect(parseJsonConfig('{"env":"  stage  "}')).toEqual({ env: 'stage' });
});

test('rejects broken json', () => {
  expect(() => parseJsonConfig('{')).toThrow('invalid json');
});

test('rejects a missing or blank env', () => {
  expect(() => parseJsonConfig('{}')).toThrow('env is required');
  expect(() => parseJsonConfig('{"env":""}')).toThrow('env is required');
});

test('rejects a numeric env', () => {
  expect(() => parseJsonConfig('{"env":1}')).toThrow('env is required');
});
`,
  },
];
