import type { Challenge } from './types';
import { text } from './types';

export const beyondChallenges: Challenge[] = [
  {
    id: 'beyond-contract',
    trackId: 'beyond',
    order: 1,
    xp: 150,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Мини контракт на payload', 'A small payload contract'),
    lesson: text(
      `Контрактният тест не пита „върна ли 200“. Пита дали тялото държи договора. Тук договорът на потребител е:

- обект, не масив и не \`null\`. Ако не е, върни само \`[{ path: '$', message: 'must be an object' }]\` и спри.
- \`email\` е низ и съдържа \`@\`, иначе \`{ path: 'email', message: 'must be an email string' }\`
- \`role\` е \`admin\`, \`tester\` или \`viewer\`, иначе \`{ path: 'role', message: 'invalid role' }\`
- \`active\` е boolean, иначе \`{ path: 'active', message: 'must be boolean' }\`

Върни всички нарушения наведнъж, не само първото. Непознати полета са позволени. Не мутирай входа.

Празен масив означава валиден payload. Това е оракулът, който schema инструмент (Zod, Ajv, Pact) би върнал като списък, не като един throw.`,
      `A contract test does not ask "did it return 200". It asks whether the body keeps the contract. The user contract here is:

- an object, not an array and not \`null\`. If it is not, return only \`[{ path: '$', message: 'must be an object' }]\` and stop.
- \`email\` is a string and contains \`@\`, otherwise \`{ path: 'email', message: 'must be an email string' }\`
- \`role\` is \`admin\`, \`tester\`, or \`viewer\`, otherwise \`{ path: 'role', message: 'invalid role' }\`
- \`active\` is boolean, otherwise \`{ path: 'active', message: 'must be boolean' }\`

Return every violation at once, not only the first. Unknown fields are allowed. Do not mutate the input.

An empty array means a valid payload. This is the oracle a schema tool (Zod, Ajv, Pact) would return as a list, not as a single throw.`,
    ),
    hints: [
      text('Ако входът не е обект, върни един violation за `$` и не продължавай.', 'If the input is not an object, return one `$` violation and stop.'),
      text('Събирай email, role и active в един масив. Не `return` на първата грешка.', 'Collect email, role, and active into one array. Do not `return` on the first error.'),
    ],
    starter: `export type Violation = { path: string; message: string };

export function validateUserPayload(input: unknown): Violation[] {
  void input;
  return [];
}
`,
    solution: `export type Violation = { path: string; message: string };

export function validateUserPayload(input: unknown): Violation[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return [{ path: '$', message: 'must be an object' }];
  }
  const obj = input as Record<string, unknown>;
  const violations: Violation[] = [];
  if (typeof obj.email !== 'string' || !obj.email.includes('@')) {
    violations.push({ path: 'email', message: 'must be an email string' });
  }
  const roles = ['admin', 'tester', 'viewer'];
  if (typeof obj.role !== 'string' || !roles.includes(obj.role)) {
    violations.push({ path: 'role', message: 'invalid role' });
  }
  if (typeof obj.active !== 'boolean') {
    violations.push({ path: 'active', message: 'must be boolean' });
  }
  return violations;
}
`,
    tests: [
      {
        name: 'a valid payload has no violations',
        code: `expect(exports.validateUserPayload({ email: 'qa@example.com', role: 'tester', active: true, extra: 1 })).toEqual([]);`,
      },
      {
        name: 'null is only an object violation',
        code: `expect(exports.validateUserPayload(null)).toEqual([{ path: '$', message: 'must be an object' }]);`,
      },
      {
        name: 'collects every missing field',
        code: `
const found = exports.validateUserPayload({});
expect(found).toEqual([
  { path: 'email', message: 'must be an email string' },
  { path: 'role', message: 'invalid role' },
  { path: 'active', message: 'must be boolean' },
]);
`,
      },
      {
        name: 'email without @ and a bad role together',
        code: `
const found = exports.validateUserPayload({ email: 'qa.example.com', role: 'owner', active: true });
expect(found.map((item) => item.path)).toEqual(['email', 'role']);
`,
      },
      {
        name: 'active must be boolean',
        code: `
const found = exports.validateUserPayload({ email: 'qa@example.com', role: 'viewer', active: 'yes' });
expect(found).toEqual([{ path: 'active', message: 'must be boolean' }]);
`,
      },
    ],
  },
  {
    id: 'beyond-visual',
    trackId: 'beyond',
    order: 2,
    xp: 80,
    kind: 'quiz',
    tags: [],
    title: text('Visual regression без шум', 'Visual regression without the noise'),
    lesson: text(
      `Цял screenshot на homepage включва дата, банер за бисквитки, реклама и анти-алиасинг, който се различава между Linux CI и macOS. Diff-ът става червен всеки ден и някой пуска update на baseline-а. Тогава вече не хващаш нищо.

Добрият visual check е малък: един компонент, анимациите спрени, динамичният текст маскиран. \`maxDiffPixelRatio\` понася прашинка от рендера. Не е начин да игнорираш реален бъг. Праг 1 (100% разлика) приема всичко.

Не обновявай baseline при всяко падане в CI. Прегледай diff-а, както при snapshot.`,
      `A full homepage screenshot includes the date, a cookie banner, an ad, and anti-aliasing that differs between Linux CI and macOS. The diff goes red every day and someone updates the baseline. Then it catches nothing.

A good visual check is small: one component, animations disabled, dynamic text masked. \`maxDiffPixelRatio\` tolerates a speck of rendering noise. It is not a way to ignore a real bug. A threshold of 1 (100% difference) accepts everything.

Do not update the baseline on every CI failure. Review the diff, the same way you would a snapshot.`,
    ),
    hints: [
      text('Малък кадър на компонента, не цялата начална страница.', 'A small frame of the component, not the whole homepage.'),
      text('Прагът понася шум. Не заменя прегледа на diff-а.', 'The threshold tolerates noise. It does not replace reading the diff.'),
    ],
    questions: [
      {
        prompt: text('Защо пълностраничните screenshot-и стават шумни?', 'Why do full-page screenshots get noisy?'),
        choices: [
          text('Анти-алиасинг, анимации, дати, реклами и шрифтове се различават по ОС.', 'Anti-aliasing, animations, dates, ads, and fonts differ by OS.'),
          text('`getByRole` чете пиксели.', '`getByRole` reads pixels.'),
          text('HTTP 204 има тяло.', 'HTTP 204 has a body.'),
          text('TypeScript сменя цветовете.', 'TypeScript changes colors.'),
        ],
        correctIndex: 0,
        explain: text(
          'Маскирай региона с датата. Изключи анимациите с `animations: "disabled"` в Playwright screenshot опциите.',
          'Mask the date region. Disable animations with `animations: "disabled"` in the Playwright screenshot options.',
        ),
      },
      {
        prompt: text('Кой visual check за бутон е добър?', 'Which visual check for a button is a good one?'),
        choices: [
          text('Малък screenshot на компонента, със спрени анимации и маскиран динамичен текст.', 'A small screenshot of the component, with animations disabled and dynamic text masked.'),
          text('Цялата маркетингова страница, включително часът на банера.', 'The whole marketing page, including the banner timestamp.'),
          text('Праг 1, тоест 100% разлика е позволена.', 'A threshold of 1, so a 100% pixel difference is allowed.'),
          text('Автоматичен update на baseline при всяко падане.', 'An automatic baseline update on every failure.'),
        ],
        correctIndex: 0,
        explain: text(
          'Компонентният кадър се ревюира. Цялата страница се update-ва на сляпо.',
          'A component frame can be reviewed. A full page gets updated blindly.',
        ),
      },
      {
        prompt: text('За какво са threshold и maxDiffPixelRatio?', 'What are threshold and maxDiffPixelRatio for?'),
        choices: [
          text('Да понасят дребен шум от рендера. Държи се стегнат праг, не се крие бъг.', 'To tolerate tiny rendering noise. Keep the threshold tight; do not hide a bug.'),
          text('Да заменят assertion-и.', 'To replace assertions.'),
          text('Да пропуснат axe.', 'To skip axe.'),
          text('Да ускорят unit тестовете.', 'To speed up unit tests.'),
        ],
        correctIndex: 0,
        explain: text(
          'Ако прагът поема липсващ бутон, visual тестът е зелен декор.',
          'If the threshold swallows a missing button, the visual test is green decoration.',
        ),
      },
    ],
  },
  {
    id: 'beyond-axe',
    trackId: 'beyond',
    order: 3,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('axe не е целият одит', 'axe is not the whole audit'),
    lesson: text(
      `\`@axe-core/playwright\` намира много нарушения автоматично: липсващо име, контраст, счупен ARIA. Не намира дали името значи нещо за човек („button“ срещу „Delete invoice 1042“) и дали редът на четене следва задачата.

Когато тестът падне на \`button-name\`, продуктната поправка е видимо име или \`aria-label\`. \`disableRules: ['button-name']\` в първия ден изтрива сигнала. \`aria-hidden\` върху нещо, което се кликва, маха елемента от дървото и оставя капана.

Axe допълва \`getByRole\`. Ако локаторът ти трябва \`data-testid\`, защото няма име, axe вероятно ще падне на същия контрол. Двата инструмента сочат един и същ дълг.`,
      `\`@axe-core/playwright\` finds many violations automatically: a missing name, contrast, broken ARIA. It does not find whether the name means something to a human ("button" versus "Delete invoice 1042") or whether the reading order follows the task.

When a test fails on \`button-name\`, the product fix is a visible name or an \`aria-label\`. \`disableRules: ['button-name']\` on day one deletes the signal. \`aria-hidden\` on something clickable removes it from the tree and leaves the trap.

Axe complements \`getByRole\`. If your locator needs a \`data-testid\` because there is no name, axe will probably fail on that same control. The two tools point at the same debt.`,
    ),
    hints: [
      text('Поправката на `button-name` е достъпно име, не изключено правило.', 'The fix for `button-name` is an accessible name, not a disabled rule.'),
      text('Axe не преценява дали името е смислено за задачата.', 'Axe does not judge whether the name is meaningful for the task.'),
    ],
    questions: [
      {
        prompt: text('Какво намира axe-core в Playwright?', 'What does axe-core find in Playwright?'),
        choices: [
          text('Много нарушения на достъпността: липсващи имена, контраст, счупен ARIA.', 'Many accessibility violations: missing names, contrast, broken ARIA.'),
          text('Всеки usability проблем и всяко липсващо изискване.', 'Every usability issue and every missing requirement.'),
          text('Само проблеми с производителността.', 'Only performance problems.'),
          text('Само flaky локатори.', 'Only flaky locators.'),
        ],
        correctIndex: 0,
        explain: text(
          'Автоматичният скан е широк и непълен. Ръчният преглед с клавиатура остава.',
          'The automated scan is broad and incomplete. A manual keyboard pass still remains.',
        ),
      },
      {
        prompt: text('Тестът пада на `button-name`. Правата продуктна поправка?', 'The test fails on `button-name`. The right product fix?'),
        choices: [
          text('Дай на бутона достъпно име (видим текст или aria-label) и запази проверката.', 'Give the button an accessible name (visible text or aria-label) and keep the check.'),
          text("`disableRules: ['button-name']` още на първия ден.", "`disableRules: ['button-name']` on day one."),
          text('Скрий бутона с aria-hidden и остави клика.', 'Hide the button with aria-hidden and leave the click target.'),
          text('Направи snapshot на нарушението, за да остане.', 'Snapshot the violation so it stays.'),
        ],
        correctIndex: 0,
        explain: text(
          'Изключеното правило прави следващия гол бутон невидим за теста. Името оправя и локатора, и скенера.',
          'A disabled rule makes the next nameless button invisible to the test. A name fixes both the locator and the scanner.',
        ),
      },
      {
        prompt: text('Какво автоматичният axe скан пропуска?', 'What does an automated axe scan miss?'),
        choices: [
          text('Дали редът на четене следва задачата и дали името значи нещо за човек.', 'Whether the reading order matches the task, and whether the name means something to a human.'),
          text('Липсващ alt, който axe никога не вижда.', 'A missing alt, which axe can never see.'),
          text('Контраст, който axe не проверява.', 'Contrast, which axe does not check.'),
          text('Дублирани id, които axe игнорира.', 'Duplicate ids, which axe ignores.'),
        ],
        correctIndex: 0,
        explain: text(
          'Axe проверява alt, контраст и дублирани id. Не проверява дали „OK“ е достатъчно име за изтриване на фактура.',
          'Axe does check alt, contrast, and duplicate ids. It does not check whether "OK" is a sufficient name for deleting an invoice.',
        ),
      },
    ],
  },
  {
    id: 'beyond-gha',
    trackId: 'beyond',
    order: 4,
    xp: 100,
    kind: 'order',
    tags: [],
    title: text('Подредба в GitHub Actions', 'Order in GitHub Actions'),
    lesson: text(
      `Същият ред работи на GitHub-hosted runner и на self-hosted runner (или Forgejo/Gitea с подобен YAML). Липсващата стъпка, която хората забравят, е \`npx playwright install --with-deps\`: тестовете компилират, браузърът липсва, CI е червен с „browser not found“.

\`npm ci\` иска lockfile и чист \`node_modules\`. \`npm install\` в CI може да обнови версии тихо.

Качи \`playwright-report\` с \`actions/upload-artifact\` и \`if: failure()\`. Зеленият puск не трупа архиви. Unit тестовете вървят преди e2e, за да не чакаш браузър заради счупен pure function.

Кеш на \`node_modules\` е по желание и понякога скрива нов Playwright browser. Не разчитай на него за \`ms-playwright\`.`,
      `The same order works on a GitHub-hosted runner and on a self-hosted runner (or Forgejo/Gitea with similar YAML). The step people forget is \`npx playwright install --with-deps\`: the tests compile, the browser is missing, and CI is red with "browser not found".

\`npm ci\` wants the lockfile and a clean \`node_modules\`. \`npm install\` in CI can quietly change versions.

Upload \`playwright-report\` with \`actions/upload-artifact\` and \`if: failure()\`. A green run should not pile up archives. Unit tests run before e2e so you do not wait for a browser because a pure function is broken.

Caching \`node_modules\` is optional and sometimes hides a new Playwright browser. Do not rely on it for \`ms-playwright\`.`,
    ),
    hints: [
      text('checkout, после Node, после `npm ci`.', 'checkout, then Node, then `npm ci`.'),
      text('`playwright install` е преди тестовете. Артефактът е последен и само при failure.', '`playwright install` comes before the tests. The artifact is last and only on failure.'),
    ],
    steps: [
      { id: 'checkout', text: text('`actions/checkout`', '`actions/checkout`') },
      { id: 'setup-node', text: text('`actions/setup-node` с фиксирана версия на Node', '`actions/setup-node` with a pinned Node version') },
      { id: 'npm-ci', text: text('`npm ci`', '`npm ci`') },
      { id: 'pw-install', text: text('`npx playwright install --with-deps`', '`npx playwright install --with-deps`') },
      { id: 'unit', text: text('`npm test` (unit)', '`npm test` (unit)') },
      { id: 'e2e', text: text('`npm run test:e2e`', '`npm run test:e2e`') },
      { id: 'upload', text: text('`actions/upload-artifact` за playwright-report, `if: failure()`', '`actions/upload-artifact` for the playwright-report, `if: failure()`') },
    ],
    correctOrder: ['checkout', 'setup-node', 'npm-ci', 'pw-install', 'unit', 'e2e', 'upload'],
  },
  {
    id: 'beyond-boundaries',
    trackId: 'beyond',
    order: 5,
    xp: 140,
    sprintSeconds: 180,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Граници и класове', 'Boundaries and classes'),
    lesson: text(
      `Не имплементираш функцията. Дизайнираш редовете, които би подал на \`test.each\`.

\`discountFor(qty)\` работи само с цели числа:

- \`qty < 1\` или \`qty > 100\` → \`'invalid'\`
- \`1..9\` → \`'none'\`
- \`10..100\` → \`'discount'\`

Границите, които иска проверката: \`0\`, \`1\`, \`9\`, \`10\`, \`100\`, \`101\`. Вътрешна точка (например \`50\`) е добре дошла, но не заменя границата.

Експортирай \`cases\` като масив от \`{ qty, expected }\`. Грешен етикет на иначе вярна граница е червен тест: оракулът се сверява със спецификацията, не с твоето мнение.

\`0\` е невалиден, не „none“. \`10\` вече е отстъпка. \`100\` още е отстъпка. \`101\` е невалиден.`,
      `You do not implement the function. You design the rows you would pass to \`test.each\`.

\`discountFor(qty)\` only accepts integers:

- \`qty < 1\` or \`qty > 100\` → \`'invalid'\`
- \`1..9\` → \`'none'\`
- \`10..100\` → \`'discount'\`

The boundaries this check requires: \`0\`, \`1\`, \`9\`, \`10\`, \`100\`, \`101\`. An interior point (for example \`50\`) is welcome, but it does not replace a boundary.

Export \`cases\` as an array of \`{ qty, expected }\`. A wrong label on an otherwise real boundary is a red test: the oracle is the specification, not your guess.

\`0\` is invalid, not "none". \`10\` is already a discount. \`100\` is still a discount. \`101\` is invalid.`,
    ),
    hints: [
      text('Шестте задължителни qty са 0, 1, 9, 10, 100 и 101.', 'The six required qty values are 0, 1, 9, 10, 100, and 101.'),
      text('`9` е none, `10` е discount. Не ги разменяй.', '`9` is none, `10` is discount. Do not swap them.'),
    ],
    starter: `export const cases: { qty: number; expected: 'none' | 'discount' | 'invalid' }[] = [];
`,
    solution: `export const cases: { qty: number; expected: 'none' | 'discount' | 'invalid' }[] = [
  { qty: 0, expected: 'invalid' },
  { qty: 1, expected: 'none' },
  { qty: 9, expected: 'none' },
  { qty: 10, expected: 'discount' },
  { qty: 50, expected: 'discount' },
  { qty: 100, expected: 'discount' },
  { qty: 101, expected: 'invalid' },
];
`,
    tests: [
      {
        name: 'includes the boundaries with the spec labels',
        code: `
const cases = exports.cases;
expect(Array.isArray(cases)).toBe(true);
function expectedFor(qty) {
  if (!Number.isInteger(qty) || qty < 1 || qty > 100) return 'invalid';
  if (qty >= 10) return 'discount';
  return 'none';
}
for (const qty of [0, 1, 9, 10, 100, 101]) {
  const found = cases.find((item) => item && item.qty === qty);
  expect(found).toBeTruthy();
  expect(found.expected).toBe(expectedFor(qty));
}
for (const item of cases) {
  expect(item.expected).toBe(expectedFor(item.qty));
}
`,
      },
    ],
  },
  {
    id: 'beyond-llm',
    trackId: 'beyond',
    order: 6,
    xp: 150,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Rubric за отговор на модел', 'A rubric for a model answer'),
    lesson: text(
      `Точен низ срещу отговор на LLM е крехък: парафразата е вярна и тестът е червен. Rubric проверява факти, не формулировка.

\`gradeAnswer(answer, rubric)\` връща \`{ pass, missing, forbidden }\`.

- сравнението е подниз, без значение на регистъра
- \`missing\` са термините от \`mustMention\`, които ги няма
- \`forbidden\` са термините от \`mustNotMention\`, които ги има
- \`pass\` е true само ако отговорът не е празен след trim, \`missing\` е празен и \`forbidden\` е празен
- не мутирай масивите на rubric-а

Празно \`mustMention\` и непразен отговор без забранени думи минава. Празен отговор не минава, дори rubric-ът да е празен.

Ограничение, което трябва да знаеш: поднизът \`trace\` се хваща вътре в \`traceback\`. За продуктова eval проверка често искаш граница на дума. Тук договорът е подниз, за да е проверката еднозначна.`,
      `An exact string against an LLM answer is brittle: the paraphrase is right and the test is red. A rubric checks facts, not wording.

\`gradeAnswer(answer, rubric)\` returns \`{ pass, missing, forbidden }\`.

- matching is a case-insensitive substring
- \`missing\` lists \`mustMention\` terms that are absent
- \`forbidden\` lists \`mustNotMention\` terms that are present
- \`pass\` is true only when the trimmed answer is non-empty, \`missing\` is empty, and \`forbidden\` is empty
- do not mutate the rubric arrays

An empty \`mustMention\` and a non-empty answer with no forbidden terms passes. An empty answer does not pass, even if the rubric is empty.

A limit you should know: the substring \`trace\` matches inside \`traceback\`. A production eval often wants a word boundary. The contract here is a substring so the check stays unambiguous.`,
    ),
    hints: [
      text('Сравни `answer.toLowerCase()` с `term.toLowerCase()`.', 'Compare `answer.toLowerCase()` with `term.toLowerCase()`.'),
      text('`pass` иска и непразен текст. Празен низ не минава.', '`pass` also requires non-empty text. An empty string does not pass.'),
    ],
    starter: `export function gradeAnswer(
  answer: string,
  rubric: { mustMention: string[]; mustNotMention: string[] },
): { pass: boolean; missing: string[]; forbidden: string[] } {
  void answer;
  void rubric;
  return { pass: true, missing: [], forbidden: [] };
}
`,
    solution: `export function gradeAnswer(
  answer: string,
  rubric: { mustMention: string[]; mustNotMention: string[] },
): { pass: boolean; missing: string[]; forbidden: string[] } {
  const haystack = answer.toLowerCase();
  const missing = rubric.mustMention.filter((term) => !haystack.includes(term.trim().toLowerCase()));
  const forbidden = rubric.mustNotMention.filter((term) => haystack.includes(term.trim().toLowerCase()));
  const pass = answer.trim().length > 0 && missing.length === 0 && forbidden.length === 0;
  return { pass, missing, forbidden };
}
`,
    tests: [
      {
        name: 'passes when every fact is present',
        code: `
const result = exports.gradeAnswer('Use Vitest for the pure function and Playwright for the UI.', {
  mustMention: ['Vitest', 'Playwright'],
  mustNotMention: ['Selenium'],
});
expect(result).toEqual({ pass: true, missing: [], forbidden: [] });
`,
      },
      {
        name: 'lists a missing fact',
        code: `
const result = exports.gradeAnswer('Playwright covers the UI.', {
  mustMention: ['Vitest', 'Playwright'],
  mustNotMention: [],
});
expect(result.pass).toBe(false);
expect(result.missing).toEqual(['Vitest']);
expect(result.forbidden).toEqual([]);
`,
      },
      {
        name: 'catches a forbidden phrase ignoring case',
        code: `
const result = exports.gradeAnswer('As an AI I invented a stack trace.', {
  mustMention: ['stack'],
  mustNotMention: ['as an AI'],
});
expect(result.pass).toBe(false);
expect(result.forbidden).toEqual(['as an AI']);
expect(result.missing).toEqual([]);
`,
      },
      {
        name: 'an empty answer fails even with an empty rubric',
        code: `
expect(exports.gradeAnswer('   ', { mustMention: [], mustNotMention: [] })).toEqual({
  pass: false,
  missing: [],
  forbidden: [],
});
`,
      },
      {
        name: 'does not mutate the rubric arrays',
        code: `
const rubric = { mustMention: ['Vitest'], mustNotMention: ['Selenium'] };
const before = rubric.mustMention.slice();
exports.gradeAnswer('vitest', rubric);
expect(rubric.mustMention).toEqual(before);
expect(rubric.mustNotMention).toEqual(['Selenium']);
`,
      },
    ],
  },
  {
    id: 'beyond-design',
    trackId: 'beyond',
    order: 7,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('Къде живее проверката', 'Where the check lives'),
    lesson: text(
      `\`shippingCost\` е чиста функция. Границите 0, 1.1 и 31 кг са unit тестове. Един UI или API тест стига, за да върже показаната цена с функцията. Пълен UI тест за всяка граница е бавен и flaky, без да добавя класове.

Mutation testing (Stryker и подобни) убива мутант, когато тестът е зелен на оригинала и червен на променения код. 100% coverage без това не доказва оракула. Упражненията с мутанти по-рано в доджото са същата идея, на малко.

За LLM обобщение на бъг силната проверка е rubric: трябва да спомене стъпките и очаквания резултат, не бива да измисля stack trace, който го няма във входа. \`toBe(exactGoldenString)\` наказва всяка парафраза.`,
      `\`shippingCost\` is a pure function. The boundaries 0, 1.1, and 31 kg are unit tests. One UI or API test is enough to tie the displayed price to the function. A full UI test for every boundary is slow and flaky, and it adds no new classes.

Mutation testing (Stryker and similar tools) kills a mutant when a test is green on the original and red on the changed code. 100% coverage without that does not prove the oracle. The mutant exercises earlier in the dojo are the same idea, scaled down.

For an LLM summary of a bug, the strong check is a rubric: it must mention the steps and the expected result, and it must not invent a stack trace that was not in the input. \`toBe(exactGoldenString)\` punishes every paraphrase.`,
    ),
    hints: [
      text('Границите на чистата функция са unit тестове.', 'Boundaries of a pure function are unit tests.'),
      text('Мутантът умира, когато тестът падне върху променения код.', 'A mutant dies when the test fails on the changed code.'),
    ],
    questions: [
      {
        prompt: text(
          'Имаш чиста `shippingCost` и UI, който я вика. Къде отиват граничните стойности първо?',
          'You have a pure `shippingCost` and a UI that calls it. Where do the boundary values go first?',
        ),
        choices: [
          text('Unit тестове върху функцията, плюс един UI или API тест, че показаната цена съвпада за представителен случай.', 'Unit tests on the function, plus one UI or API test that the displayed price matches for a representative case.'),
          text('Само пълен UI тест за всяка граница.', 'Only a full UI test for every boundary.'),
          text('Само ръчна таблица.', 'Only a manual spreadsheet.'),
          text('Visual snapshot на началната страница.', 'A visual snapshot of the homepage.'),
        ],
        correctIndex: 0,
        explain: text(
          'Пирамидата не е догма, но границата на чисто правило не трябва да минава през браузър.',
          'The pyramid is not dogma, but the boundary of a pure rule should not have to go through a browser.',
        ),
      },
      {
        prompt: text('Кога mutation тестът убива мутант?', 'When does a mutation test kill a mutant?'),
        choices: [
          text('Тестът пада върху променения код и е минавал върху оригинала.', 'A test fails on the mutated code and passed on the original.'),
          text('Coverage е 100%.', 'Coverage is 100%.'),
          text('Мутантът компилира по-бавно.', 'The mutant compiles more slowly.'),
          text('Snapshot-ът е обновен.', 'The snapshot was updated.'),
        ],
        correctIndex: 0,
        explain: text(
          'Жив мутант значи, че никой тест не е забелязал промяната. Coverage може да е пълен и пак да е така.',
          'A surviving mutant means no test noticed the change. Coverage can be complete and that can still be true.',
        ),
      },
      {
        prompt: text('Модел обобщава bug report. Коя автоматична проверка е силна?', 'A model summarizes a bug report. Which automated check is strong?'),
        choices: [
          text('Rubric: да спомене стъпките и очаквания резултат и да не измисля stack trace, който го няма във входа.', 'A rubric: it must mention the steps and the expected result, and must not invent a stack trace that was not in the input.'),
          text('`expect(output).toBe(exactGoldenString)` без толеранс.', '`expect(output).toBe(exactGoldenString)` with no tolerance.'),
          text('Screenshot на чата.', 'A screenshot of the chat.'),
          text('Изключване на теста в CI.', 'Disabling the test in CI.'),
        ],
        correctIndex: 0,
        explain: text(
          'Точният низ наказва добрия парафраз и пуска измислен stack, ако златото случайно го съдържа. Rubric-ът вързва фактите.',
          'An exact string punishes a good paraphrase and can allow an invented stack if the golden text happens to contain one. The rubric binds the facts.',
        ),
      },
    ],
  },
];
