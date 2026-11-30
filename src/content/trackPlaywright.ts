import { SUT_HTML } from './fixtures';
import type { Challenge } from './types';
import { text } from './types';

export const playwrightChallenges: Challenge[] = [
  {
    id: 'pw-locators',
    trackId: 'playwright',
    order: 1,
    xp: 120,
    sprintSeconds: 180,
    kind: 'locator',
    tags: [],
    title: text('Локатори вместо CSS навика', 'Locators instead of the CSS habit'),
    lesson: text(
      `Ако идваш от Selenium, \`By.cssSelector('.primary')\` още е в пръстите. В Playwright локаторът е lazy и се преоценява преди всяко действие. CSS низът, вързан веднъж, не е същият договор.

В този кадър всички отговори минават през \`getByRole\`. Няма \`data-testid\` и няма \`.icon\`, дори когато атрибутът е наличен. Името разделя Settings от голия ⚙ и Sign in от останалите бутони.

\`page.getByRole('textbox', { name: 'Email' })\` ползва label-а като достъпно име. Password е отделен textbox. Ако изпуснеш \`name\`, улучваш няколко полета и проверката пада — същото като strict mode violation.`,
      `If you come from Selenium, \`By.cssSelector('.primary')\` is still in your fingers. In Playwright a locator is lazy and is re-evaluated before every action. A CSS string captured once is not the same contract.

In this frame every answer goes through \`getByRole\`. No \`data-testid\` and no \`.icon\`, even when the attribute is present. The name separates Settings from the bare ⚙ and Sign in from the other buttons.

\`page.getByRole('textbox', { name: 'Email' })\` uses the label as the accessible name. Password is a different textbox. If you omit \`name\`, you hit several fields and the check fails — the same situation as a strict mode violation.`,
    ),
    hints: [
      text("`page.getByRole('textbox', { name: 'Email' })` за полето.", "`page.getByRole('textbox', { name: 'Email' })` for the field."),
      text("Settings е `page.getByRole('button', { name: 'Settings' })`.", "Settings is `page.getByRole('button', { name: 'Settings' })`."),
    ],
    html: SUT_HTML,
    tasks: [
      {
        id: 'email',
        prompt: text('Email като textbox с име.', 'Email as a named textbox.'),
        target: '#email',
        allowed: ['role'],
      },
      {
        id: 'sign-in',
        prompt: text('Бутонът Sign in.', 'The Sign in button.'),
        target: '[data-testid="login-submit"]',
        allowed: ['role'],
      },
      {
        id: 'remember',
        prompt: text('Чекбоксът Remember me.', 'The Remember me checkbox.'),
        target: '#remember',
        allowed: ['role'],
      },
      {
        id: 'settings',
        prompt: text('Бутонът Settings.', 'The Settings button.'),
        target: '#settings',
        allowed: ['role'],
      },
    ],
    solution: {
      email: "page.getByRole('textbox', { name: 'Email' })",
      'sign-in': "page.getByRole('button', { name: 'Sign in' })",
      remember: "page.getByRole('checkbox', { name: 'Remember me' })",
      settings: "page.getByRole('button', { name: 'Settings' })",
    },
  },
  {
    id: 'pw-autowait',
    trackId: 'playwright',
    order: 2,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('Auto-wait вместо sleep', 'Auto-wait instead of sleep'),
    lesson: text(
      `\`await page.waitForTimeout(2000)\` не чака приложението. Чака стената. Ако тостът дойде за 50 ms, тестът е бавен. Ако дойде за 2100 ms, тестът е flaky.

Преди \`click\` Playwright чака локаторът да е actionable: attached, visible, stable, enabled и да получава събития. Това не е \`sleep\`.

\`await expect(locator).toBeVisible()\` е web-first assertion: повтаря проверката до timeout. \`expect(await locator.isVisible()).toBe(true)\` пита веднъж и не повтаря. Вторият е мигновен Jest assert върху boolean и губи auto-wait.`,
      `\`await page.waitForTimeout(2000)\` does not wait for the application. It waits for the wall. If the toast arrives in 50 ms, the test is slow. If it arrives in 2100 ms, the test is flaky.

Before \`click\`, Playwright waits until the locator is actionable: attached, visible, stable, enabled, and receiving events. That is not a \`sleep\`.

\`await expect(locator).toBeVisible()\` is a web-first assertion: it retries until the timeout. \`expect(await locator.isVisible()).toBe(true)\` asks once and does not retry. The second is an instant Jest assert on a boolean and gives up auto-wait.`,
    ),
    hints: [
      text('Фиксираното чакане не е вързано за готовността на UI.', 'A fixed wait is not tied to the UI being ready.'),
      text('Web-first assertion е `await expect(locator).toBeVisible()`.', 'The web-first assertion is `await expect(locator).toBeVisible()`.'),
    ],
    questions: [
      {
        prompt: text('Защо `await page.waitForTimeout(2000)` е проблем?', 'Why is `await page.waitForTimeout(2000)` a problem?'),
        choices: [
          text('Чака фиксирано време, несвързано с готовността на приложението: бавно е и пак може да изпревари UI.', 'It waits a fixed time unrelated to the app being ready: it is slow and can still race the UI.'),
          text('Playwright го изисква преди всеки click.', 'Playwright requires it before every click.'),
          text('То retry-ва assertion-и.', 'It retries assertions.'),
          text('Пуска tracing.', 'It starts tracing.'),
        ],
        correctIndex: 0,
        explain: text(
          'Ако имаш нужда от условие, чакай условието: локатор, response, URL. Не часовника.',
          'If you need a condition, wait for the condition: a locator, a response, a URL. Not the clock.',
        ),
      },
      {
        prompt: text('Какво прави Playwright преди click върху локатор?', 'What does Playwright do before a click on a locator?'),
        choices: [
          text('Чака локаторът да е actionable: attached, visible, stable, enabled, да получава събития.', 'It waits until the locator is actionable: attached, visible, stable, enabled, and receiving events.'),
          text('Праща click към случаен елемент.', 'It sends the click to a random element.'),
          text('Винаги изключва всички анимации.', 'It always disables every animation.'),
          text('Винаги чака точно 30 секунди.', 'It always waits exactly 30 seconds.'),
        ],
        correctIndex: 0,
        explain: text(
          'Затова \`click()\` върху още невидим бутон често минава без ръчен wait. Ръчният waitForTimeout е остатък от Selenium навика.',
          'That is why \`click()\` on a button that is not visible yet often passes without a manual wait. \`waitForTimeout\` is a leftover Selenium habit.',
        ),
      },
      {
        prompt: text('Тост се появява 50 ms след click. Кое твърдение чака?', 'A toast appears 50 ms after the click. Which assertion waits?'),
        choices: [
          text('`await expect(toast).toBeVisible()`', '`await expect(toast).toBeVisible()`'),
          text('`expect(await toast.isVisible()).toBe(true)` веднъж, без retry', '`expect(await toast.isVisible()).toBe(true)` once, with no retry'),
          text('`await page.waitForTimeout(1)`', '`await page.waitForTimeout(1)`'),
          text('`console.log(toast)`', '`console.log(toast)`'),
        ],
        correctIndex: 0,
        explain: text(
          'Мигновеният boolean е горд, когато тостът закъснее с кадър. Web-first assertion-ът пита отново.',
          'The instant boolean fails when the toast is one frame late. The web-first assertion asks again.',
        ),
      },
    ],
  },
  {
    id: 'pw-steps',
    trackId: 'playwright',
    order: 3,
    xp: 90,
    kind: 'order',
    tags: [],
    title: text('Редът на един UI тест', 'The order of one UI test'),
    lesson: text(
      `Подреди стъпките така, както биха стояли в \`test()\`. Първо навигация, после попълване, после действие, после web-first assertion към екрана, който доказва успеха.

Assertion преди \`goto\` проверява празна страница. \`click\` преди паролата праща празна форма. \`expect\` без \`await\` върху локатор не е стъпка тук — всяка от тези вече го има.`,
      `Order the steps the way they would sit inside \`test()\`. Navigation first, then fill, then the action, then a web-first assertion on the screen that proves success.

An assertion before \`goto\` checks an empty page. A \`click\` before the password submits an empty form. An \`expect\` without \`await\` on a locator is not one of these steps — each of them already awaits.`,
    ),
    hints: [
      text('`goto` е първо.', '`goto` is first.'),
      text('Assertion-ът за заглавието Inbox е последен.', 'The assertion on the Inbox heading is last.'),
    ],
    steps: [
      { id: 'goto', text: text("`await page.goto('/login')`", "`await page.goto('/login')`") },
      { id: 'email', text: text("`await page.getByLabel('Email').fill('qa@example.com')`", "`await page.getByLabel('Email').fill('qa@example.com')`") },
      { id: 'password', text: text("`await page.getByLabel('Password').fill('secret')`", "`await page.getByLabel('Password').fill('secret')`") },
      { id: 'click', text: text("`await page.getByRole('button', { name: 'Sign in' }).click()`", "`await page.getByRole('button', { name: 'Sign in' }).click()`") },
      { id: 'assert', text: text("`await expect(page.getByRole('heading', { name: 'Inbox' })).toBeVisible()`", "`await expect(page.getByRole('heading', { name: 'Inbox' })).toBeVisible()`") },
    ],
    correctOrder: ['goto', 'email', 'password', 'click', 'assert'],
  },
  {
    id: 'pw-fixtures',
    trackId: 'playwright',
    order: 4,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('Fixtures и изолация', 'Fixtures and isolation'),
    lesson: text(
      `Fixture със scope \`test\` се вдига наново за всеки тест. Scope \`worker\` се вдига веднъж за worker процеса и се споделя от тестовете върху него. Споделен login на worker без \`storageState\` е готова утечка, ако тестовете пишат в една сметка.

Отделен \`browserContext\` на тест изолира cookie, storage и permissions. Паралелността тогава не бърка сесиите.

\`storageState\` записва вече влязла сесия и я зарежда, за да не повтаряш UI login във всеки тест. Това не е mock на CSS и не е retry.`,
      `A fixture with \`test\` scope is created again for every test. \`worker\` scope is created once per worker process and shared by the tests on that worker. A shared worker login without \`storageState\` is a ready-made leak when tests write into one account.

A separate \`browserContext\` per test isolates cookies, storage, and permissions. Parallelism then does not mix sessions.

\`storageState\` saves an already signed-in session and loads it so you do not repeat the UI login in every test. It is not a CSS mock and it is not a retry.`,
    ),
    hints: [
      text('`test` scope е на тест. `worker` scope е на процес.', '`test` scope is per test. `worker` scope is per process.'),
      text('`storageState` пренася автентикирана сесия.', '`storageState` carries an authenticated session.'),
    ],
    questions: [
      {
        prompt: text('Каква е разликата между fixture със scope `test` и scope `worker`?', 'What is the difference between a `test`-scoped fixture and a `worker`-scoped one?'),
        choices: [
          text('`test`: нов за всеки тест. `worker`: веднъж на worker процес, споделен от тестовете му.', '`test`: fresh per test. `worker`: once per worker process, shared by its tests.'),
          text('Те са едно и също.', 'They are the same.'),
          text('Worker fixture работи само в браузъра.', 'A worker fixture runs only in the browser.'),
          text('Test fixture не може да е async.', 'A test fixture cannot be async.'),
        ],
        correctIndex: 0,
        explain: text(
          'Скъпият ресурс (браузър) често е worker. Сесията и данните на теста трябва да са `test`, освен ако нарочно ползваш storageState.',
          'The expensive resource (the browser) is often worker-scoped. The session and the test data should be `test` scoped unless you deliberately use storageState.',
        ),
      },
      {
        prompt: text('Защо всеки тест да има свой browser context?', 'Why give each test its own browser context?'),
        choices: [
          text('Изолира cookie, storage и permissions, за да няма теч между тестове.', 'It isolates cookies, storage, and permissions so tests do not leak into each other.'),
          text('Прави trace-а по-малък, като трие assertion-и.', 'It makes the trace smaller by deleting assertions.'),
          text('Споделя един login между паралелни тестове без storageState.', 'It shares one login across parallel tests without storageState.'),
          text('Заменя локаторите.', 'It replaces locators.'),
        ],
        correctIndex: 0,
        explain: text(
          'Споделен context е споделен localStorage. Следващият тест влиза като предишния потребител и пада „на случаен принцип“ в CI.',
          'A shared context is shared localStorage. The next test signs in as the previous user and fails "randomly" in CI.',
        ),
      },
      {
        prompt: text('За какво е `storageState`?', 'What is `storageState` for?'),
        choices: [
          text('Да преизползваш автентикирана сесия без UI login във всеки тест.', 'Reusing an authenticated session without repeating the UI login in every test.'),
          text('Да mock-неш CSS.', 'Mocking CSS.'),
          text('Да изключиш retry.', 'Disabling retries.'),
          text('Да пазиш snapshot-и в git.', 'Storing snapshots in git.'),
        ],
        correctIndex: 0,
        explain: text(
          'Login тестът минава през UI. Останалите зареждат файла. Така един сменен селектор на паролата не чупи 80 теста.',
          'The login test goes through the UI. The others load the file. Then one changed password selector does not break 80 tests.',
        ),
      },
    ],
  },
  {
    id: 'pw-pom',
    trackId: 'playwright',
    order: 5,
    xp: 140,
    kind: 'pom',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Тънък Page Object', 'A thin page object'),
    lesson: text(
      `Page Object крие локаторите зад намерение: \`email()\`, \`signIn()\`. Тънкият POM връща локатор (или прави действие) и не съдържа \`expect\`. Assertion-ът остава в теста, за да се чете историята на едно място.

В това упражнение няма истински Playwright клас — браузърът не се пуска вътре в редактора. Всяка функция връща низ с локатор, а доджото го оценява срещу кадъра. Същият низ би стоял в \`return this.page.getByLabel('Email')\`.

\`error()\` сочи \`role="alert"\`. Не връзвай CSS класа \`.alert\`: утре ще стане \`toast\`.`,
      `A page object hides locators behind intent: \`email()\`, \`signIn()\`. A thin POM returns a locator (or performs an action) and does not contain \`expect\`. The assertion stays in the test so the story is readable in one place.

This exercise is not a real Playwright class — a browser does not launch inside the editor. Each function returns a locator string, and the dojo evaluates it against the frame. The same string would live in \`return this.page.getByLabel('Email')\`.

\`error()\` points at \`role="alert"\`. Do not couple it to the CSS class \`.alert\`: tomorrow that class will be named \`toast\`.`,
    ),
    hints: [
      text("`email` връща `page.getByLabel('Email')`.", "`email` returns `page.getByLabel('Email')`."),
      text("`error` връща `page.getByRole('alert')`.", "`error` returns `page.getByRole('alert')`."),
    ],
    html: SUT_HTML,
    starter: `export function email(): string {
  return '';
}

export function password(): string {
  return '';
}

export function signIn(): string {
  return '';
}

export function error(): string {
  return '';
}
`,
    solution: `export function email(): string {
  return "page.getByLabel('Email')";
}

export function password(): string {
  return "page.getByLabel('Password')";
}

export function signIn(): string {
  return "page.getByRole('button', { name: 'Sign in' })";
}

export function error(): string {
  return "page.getByRole('alert')";
}
`,
    methods: [
      {
        name: 'email',
        prompt: text('email(): полето Email.', 'email(): the Email field.'),
        target: '#email',
        allowed: ['label', 'role'],
      },
      {
        name: 'password',
        prompt: text('password(): полето Password.', 'password(): the Password field.'),
        target: '#password',
        allowed: ['label', 'role'],
      },
      {
        name: 'signIn',
        prompt: text('signIn(): бутонът Sign in.', 'signIn(): the Sign in button.'),
        target: '[data-testid="login-submit"]',
        allowed: ['role'],
      },
      {
        name: 'error',
        prompt: text('error(): съобщението с role alert.', 'error(): the alert message.'),
        target: '#login-error',
        allowed: ['role'],
      },
    ],
  },
  {
    id: 'pw-api',
    trackId: 'playwright',
    order: 6,
    xp: 140,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Assertion след response.json()', 'An assertion after response.json()'),
    lesson: text(
      `\`request.newContext()\` в Playwright удря API без UI. След \`const body = await response.json()\` тялото е \`unknown\`. Кастът \`as Todo\` не проверява нищо в runtime.

\`assertTodo\` е тясната проверка, която би сложил веднага след JSON-а:

- не-обект, \`null\` или масив → грешка, чийто текст съдържа \`object\`
- празен \`id\` → текст съдържа \`id\`
- празен или не-низ \`title\` → \`title\`
- \`done\`, който не е boolean → \`done\`
- валиден todo не хвърля

Това не пуска истински HTTP. Пуска оракула, без който \`expect(response.ok()).toBeTruthy()\` е зелен и при грешно тяло.

Съобщението на грешката трябва да съдържа съответната дума, не да е празен \`throw new Error()\`.`,
      `Playwright \`request.newContext()\` hits an API without the UI. After \`const body = await response.json()\` the body is \`unknown\`. A cast \`as Todo\` checks nothing at runtime.

\`assertTodo\` is the narrow check you would put immediately after the JSON:

- a non-object, \`null\`, or an array → an error whose text contains \`object\`
- an empty \`id\` → the text contains \`id\`
- an empty or non-string \`title\` → \`title\`
- a \`done\` that is not boolean → \`done\`
- a valid todo does not throw

This does not send real HTTP. It runs the oracle without which \`expect(response.ok()).toBeTruthy()\` stays green on a wrong body.

The error message must contain the matching word, not an empty \`throw new Error()\`.`,
    ),
    hints: [
      text('Първо отхвърли `null`, масив и не-обект със съобщение, което съдържа `object`.', 'First reject `null`, arrays, and non-objects with a message that contains `object`.'),
      text('После провери типа на `id`, `title` и `done` поотделно и включи името на полето в грешката.', 'Then check the types of `id`, `title`, and `done` separately and include the field name in the error.'),
    ],
    starter: `export function assertTodo(input: unknown): void {
  void input;
}
`,
    solution: `export function assertTodo(input: unknown): void {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new Error('todo must be an object');
  }
  const todo = input as Record<string, unknown>;
  if (typeof todo.id !== 'string' || todo.id.length === 0) throw new Error('invalid id');
  if (typeof todo.title !== 'string' || todo.title.trim().length === 0) throw new Error('invalid title');
  if (typeof todo.done !== 'boolean') throw new Error('invalid done');
}
`,
    tests: [
      {
        name: 'accepts a valid todo',
        code: `expect(() => exports.assertTodo({ id: '1', title: 'Write test', done: false })).not.toThrow();`,
      },
      {
        name: 'rejects a non-object',
        code: `expect(() => exports.assertTodo(null)).toThrow('object');`,
      },
      {
        name: 'rejects an empty id',
        code: `expect(() => exports.assertTodo({ id: '', title: 'x', done: true })).toThrow('id');`,
      },
      {
        name: 'rejects a blank title',
        code: `expect(() => exports.assertTodo({ id: '1', title: '   ', done: true })).toThrow('title');`,
      },
      {
        name: 'rejects a non-boolean done',
        code: `expect(() => exports.assertTodo({ id: '1', title: 'x', done: 'no' })).toThrow('done');`,
      },
    ],
  },
  {
    id: 'pw-route',
    trackId: 'playwright',
    order: 7,
    xp: 100,
    kind: 'quiz',
    tags: [],
    title: text('page.route', 'page.route'),
    lesson: text(
      `\`page.route(pattern, handler)\` прехваща заявка. Можеш да \`fulfill\`, \`abort\` или \`continue\`. Това не пипа production базата.

Забравен \`await\` пред \`route.fulfill\` пуска навигацията да изпревари отговора. Тестът ту зелен, ту празен списък.

Ако искаш истинския backend, но едно поле да е различно: \`const response = await route.fetch()\`, промени JSON и \`await route.fulfill({ response, json })\`. \`abort\` и после \`fulfill\` е грешка — заявката вече е приключена.

Mock-ът стои преди действието, което праща заявката. \`route\` след \`goto\` не хваща заявката, която вече е тръгнала.`,
      `\`page.route(pattern, handler)\` intercepts a request. You can \`fulfill\`, \`abort\`, or \`continue\`. It does not touch the production database.

A missing \`await\` before \`route.fulfill\` lets navigation race the response. The test is sometimes green and sometimes an empty list.

When you want the real backend but one field changed: \`const response = await route.fetch()\`, edit the JSON, and \`await route.fulfill({ response, json })\`. \`abort\` followed by \`fulfill\` is wrong — the request is already finished.

The mock belongs before the action that sends the request. A \`route\` after \`goto\` misses the request that already left.`,
    ),
    hints: [
      text('`route` прехваща. Не пипа production.', '`route` intercepts. It does not touch production.'),
      text('Липсващият await пред `route.fulfill` е race.', 'The missing await before `route.fulfill` is a race.'),
    ],
    questions: [
      {
        prompt: text('Какво прави `page.route("**/api/todos", handler)`?', 'What does `page.route("**/api/todos", handler)` do?'),
        choices: [
          text('Прехваща съвпадащи заявки, за да може тестът да fulfill, abort или continue.', 'It intercepts matching requests so the test can fulfill, abort, or continue.'),
          text('Обновява production базата.', 'It updates the production database.'),
          text('Сменя CSS.', 'It replaces CSS.'),
          text('Изключва локаторите.', 'It disables locators.'),
        ],
        correctIndex: 0,
        explain: text(
          'Шаблонът е URL, не локатор. `**/api/todos` хваща този път на всеки host.',
          'The pattern is a URL, not a locator. `**/api/todos` matches that path on any host.',
        ),
      },
      {
        prompt: text(
          'Къде е бъгът?\n\n```ts\nawait page.route("**/api/todos", async (route) => {\n  route.fulfill({ json: [] });\n});\nawait page.goto("/todos");\n```',
          'Where is the bug?\n\n```ts\nawait page.route("**/api/todos", async (route) => {\n  route.fulfill({ json: [] });\n});\nawait page.goto("/todos");\n```',
        ),
        choices: [
          text('Липсва `await` пред `route.fulfill`, затова отговорът може да закъснее спрямо навигацията.', 'Missing `await` on `route.fulfill`, so the response can race the navigation.'),
          text('`goto` е забранен след `route`.', '`goto` is illegal after `route`.'),
          text('`json: []` е винаги грешен.', '`json: []` is always wrong.'),
          text('`route` не може да fulfill-не GET.', '`route` cannot fulfill a GET.'),
        ],
        correctIndex: 0,
        explain: text(
          'Handler-ът е `async`, но без await функцията свършва преди fulfill да приключи. Заяви `await route.fulfill(...)`.',
          'The handler is `async`, but without await the function finishes before fulfill settles. Write `await route.fulfill(...)`.',
        ),
      },
      {
        prompt: text('Искаш истинския backend, но едно поле да се смени. Коя форма е вярна?', 'You want the real backend, but one field changed. Which shape is right?'),
        choices: [
          text('`const response = await route.fetch();` промени JSON; `await route.fulfill({ response, json })`.', '`const response = await route.fetch();` edit the JSON; `await route.fulfill({ response, json })`.'),
          text('`await route.abort(); await route.fulfill()`.', '`await route.abort(); await route.fulfill()`.'),
          text('`await page.waitForTimeout(5000)`.', '`await page.waitForTimeout(5000)`.'),
          text('Изтрий теста.', 'Delete the test.'),
        ],
        correctIndex: 0,
        explain: text(
          '`route.fetch()` пуска истинската заявка без да я праща към страницата. После fulfill дава на страницата редактираното тяло.',
          '`route.fetch()` performs the real request without sending it to the page. fulfill then gives the page the edited body.',
        ),
      },
    ],
  },
  {
    id: 'pw-trace',
    trackId: 'playwright',
    order: 8,
    xp: 80,
    kind: 'quiz',
    tags: [],
    title: text('Trace, когато CI падне', 'A trace when CI fails'),
    lesson: text(
      `Trace zip-ът пази timeline, DOM snapshot-и, мрежа и конзола. Най-евтин е \`trace: 'on-first-retry'\`: локалният зелен пуск не пише архив, а падналият retry в CI носи доказателство.

Не commit-вай trace с токени, реални имейли или пароли, въведени във формата. Locator имената не са тайна. Паролата е.

Trace не заменя assertion. Той обяснява червения тест. Unit тест на чиста функция няма нужда от него.`,
      `A trace zip keeps the timeline, DOM snapshots, network, and console. The cheap setting is \`trace: 'on-first-retry'\`: a local green run writes no archive, and a failed retry in CI keeps the evidence.

Do not commit a trace that contains tokens, real emails, or passwords typed into a form. Locator names are not a secret. The password is.

A trace does not replace an assertion. It explains a red test. A unit test of a pure function does not need one.`,
    ),
    hints: [
      text('`on-first-retry` записва само когато тестът се повтаря.', '`on-first-retry` records only when the test is retrying.'),
      text('Изчисти тайни преди да пратиш zip-а.', 'Scrub secrets before you share the zip.'),
    ],
    questions: [
      {
        prompt: text('Кога trace zip-ът е най-полезен?', 'When is a trace zip the most useful?'),
        choices: [
          text('CI е паднал и ти трябва timeline, DOM, мрежа и конзола от този retry.', 'CI failed and you need the timeline, DOM, network, and console from that retry.'),
          text('Искаш да махнеш assertion-и.', 'You want to remove assertions.'),
          text('Пишеш unit тест на чиста функция.', 'You are writing a unit test of a pure function.'),
          text('Искаш да пазиш пароли в repo-то.', 'You want to store passwords in the repo.'),
        ],
        correctIndex: 0,
        explain: text(
          'Отвори го с `npx playwright show-trace`. Снимката на DOM в момента на click често стига за крехък локатор.',
          'Open it with `npx playwright show-trace`. The DOM snapshot at the click is often enough to explain a brittle locator.',
        ),
      },
      {
        prompt: text("Какво значи `trace: 'on-first-retry'`?", "What does `trace: 'on-first-retry'` mean?"),
        choices: [
          text('Пише trace само ако тестът се retry-ва: евтино локално, доказателство при падане в CI.', 'Record a trace only if the test is retrying: cheap locally, evidence when CI fails.'),
          text('Записва всеки зелен тест и commit-ва zip-а.', 'Record every green test and commit the zip.'),
          text('Изключва retry.', 'It disables retries.'),
          text('Пуска само видео.', 'It turns on video only.'),
        ],
        correctIndex: 0,
        explain: text(
          '`on` пълни диска. `off` те оставя сляп в CI. `on-first-retry` е компромисът, който си струва.',
          '`on` fills the disk. `off` leaves you blind in CI. `on-first-retry` is the compromise that earns its keep.',
        ),
      },
      {
        prompt: text('Какво да изчистиш от trace преди да го пратиш?', 'What should you scrub from a trace before sharing it?'),
        choices: [
          text('Токени, имейли на реални потребители и тайни, въведени във формата.', 'Tokens, real users’ emails, and secrets typed into the form.'),
          text('Имената на локаторите.', 'Locator names.'),
          text('Заглавието на теста.', 'The test title.'),
          text('Timeout-ите на assertion-ите.', 'Assertion timeouts.'),
        ],
        correctIndex: 0,
        explain: text(
          'Trace-ът е запис на браузъра. Ако си написал парола в `fill`, тя е вътре.',
          'A trace is a recording of the browser. If you `fill` a password, it is in there.',
        ),
      },
    ],
  },
  {
    id: 'pw-parallel',
    trackId: 'playwright',
    order: 9,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('Паралелност и споделено състояние', 'Parallelism and shared state'),
    lesson: text(
      `Два теста трият един и същ потребител. Локално с \`workers: 1\` са зелени. В CI с няколко worker-а се гонят и единият получава 404. \`getByRole\` не е случаен. Споделеното backend състояние е.

Поправката е уникални данни на тест или изолиран потребител на worker. \`workers: 1\` скрива симптома и оставя бавен suite, който пак се чупи ако някой пусне паралелно локално.

\`test.describe.configure({ mode: 'serial' })\` пуска групата по ред и спира останалите след падане. Ползвай го рядко: то връзва тестовете един за друг. Изолацията е по-евтина от сериализацията.`,
      `Two tests delete the same user. Locally with \`workers: 1\` they are green. In CI with several workers they race and one gets a 404. \`getByRole\` is not random. Shared backend state is.

The fix is unique data per test, or an isolated user per worker. \`workers: 1\` hides the symptom and leaves a slow suite that still breaks if someone runs it in parallel locally.

\`test.describe.configure({ mode: 'serial' })\` runs that group in order and skips the rest after a failure. Use it rarely: it ties tests to each other. Isolation is cheaper than serialization.`,
    ),
    hints: [
      text('Ако пада само в CI, помисли за споделени данни и workers.', 'If it fails only in CI, think about shared data and workers.'),
      text('Уникални данни на тест, не вечен `workers: 1`.', 'Unique data per test, not a permanent `workers: 1`.'),
    ],
    questions: [
      {
        prompt: text(
          'Два теста ползват един потребител и го трият. Падат само в CI. Най-вероятната причина?',
          'Two tests use the same user and delete them. They fail only in CI. The most likely cause?',
        ),
        choices: [
          text('Worker-ите вървят паралелно и споделят backend състояние.', 'Workers run in parallel and share backend state.'),
          text('`getByRole` е случаен.', '`getByRole` is random.'),
          text('Trace viewer-ът променя DOM.', 'The trace viewer changes the DOM.'),
          text('TypeScript strict mode.', 'TypeScript strict mode.'),
        ],
        correctIndex: 0,
        explain: text(
          'Локално един worker скрива гонката. CI я показва. Търси споделен ключ, не локатора.',
          'Locally one worker hides the race. CI reveals it. Look for a shared key, not the locator.',
        ),
      },
      {
        prompt: text('Коя поправка съответства на проблема?', 'Which fix matches the problem?'),
        choices: [
          text('Уникални данни на тест или изолиран потребител на worker.', 'Unique data per test, or an isolated user per worker.'),
          text('`waitForTimeout(10000)`', '`waitForTimeout(10000)`'),
          text('Вечен `workers: 1`, без да пипаш споделеното състояние.', 'A permanent `workers: 1`, without touching the shared state.'),
          text('Махане на assertion-ите.', 'Removing the assertions.'),
        ],
        correctIndex: 0,
        explain: text(
          '`workers: 1` е временна скоба, докато изолираш данните. Не е дизайн.',
          '`workers: 1` is a temporary brace while you isolate the data. It is not a design.',
        ),
      },
      {
        prompt: text('Какво прави `test.describe.configure({ mode: "serial" })`?', 'What does `test.describe.configure({ mode: "serial" })` do?'),
        choices: [
          text('Пусска тестовете в групата по ред и пропуска останалите след падане. Рядко.', 'It runs the tests in that group in order and skips the rest after a failure. Rarely.'),
          text('Включва паралелност.', 'It enables parallelism.'),
          text('Mock-ва мрежата.', 'It mocks the network.'),
          text('Оправя strict mode.', 'It fixes strict mode.'),
        ],
        correctIndex: 0,
        explain: text(
          'Serial вързва падането на първия тест с пропускането на следващите. Изолираният тест пада сам и казва истината.',
          'Serial ties the first failure to skipping the rest. An isolated test fails alone and tells the truth.',
        ),
      },
    ],
  },
  {
    id: 'pw-flake',
    trackId: 'playwright',
    order: 10,
    xp: 110,
    sprintSeconds: 150,
    kind: 'quiz',
    tags: ['flake'],
    title: text('Flake Hunter', 'Flake Hunter'),
    lesson: text(
      `Flaky тестът не е „CI е странен“. Той лъже: ту зелен, ту червен, без промяна в продукта. Най-честите модели:

- \`waitForTimeout\`, после еднократен \`count()\`
- \`locator.first()\`, когато два бутона се казват Delete
- \`retries: 2\`, които скриват гонката от човека, но не и от клиента

Стабилният брой редове е \`await expect(locator).toHaveCount(3)\`. Той чака. \`count()\` плюс \`expect\` от Jest пита веднъж.

Strict mode violation при два Delete бутона се оправя с обхват: \`row.getByRole('button', { name: 'Delete' })\`. \`.first()\` избира геометрия, не намерение.

Retry е колан, не поправка. Синтактична грешка не минава на втория път. Гонка може да мине и затова остава в продукта.`,
      `A flaky test is not "CI being weird". It lies: green, then red, with no product change. The usual patterns:

- \`waitForTimeout\`, then a one-shot \`count()\`
- \`locator.first()\` when two buttons are both named Delete
- \`retries: 2\`, which hides the race from the human but not from the customer

The stable row count is \`await expect(locator).toHaveCount(3)\`. It waits. \`count()\` plus a Jest \`expect\` asks once.

A strict mode violation on two Delete buttons is fixed by scope: \`row.getByRole('button', { name: 'Delete' })\`. \`.first()\` picks geometry, not intent.

A retry is a seatbelt, not a fix. A syntax error does not pass the second time. A race might, and then it stays in the product.`,
    ),
    hints: [
      text('Еднократният `count()` след sleep е flaky. `toHaveCount` чака.', 'A one-shot `count()` after a sleep is flaky. `toHaveCount` waits.'),
      text('При два Delete бутона стесни локатора до реда, не `.first()`.', 'With two Delete buttons, narrow the locator to the row, not `.first()`.'),
    ],
    questions: [
      {
        prompt: text(
          'Кой фрагмент е flaky?\n\nA. `await expect(page.getByRole("row")).toHaveCount(3)`\nB. `await page.waitForTimeout(1000); expect(await page.locator("tr").count()).toBe(3)`\nC. `await page.getByRole("button", { name: "Refresh" }).click()`\nD. `await expect(page.getByText("Saved")).toBeVisible()`',
          'Which snippet is flaky?\n\nA. `await expect(page.getByRole("row")).toHaveCount(3)`\nB. `await page.waitForTimeout(1000); expect(await page.locator("tr").count()).toBe(3)`\nC. `await page.getByRole("button", { name: "Refresh" }).click()`\nD. `await expect(page.getByText("Saved")).toBeVisible()`',
        ),
        choices: [
          text('A', 'A'),
          text('B', 'B'),
          text('C', 'C'),
          text('D', 'D'),
        ],
        correctIndex: 1,
        explain: text(
          'B чака една секунда и после брои веднъж. Ако редовете дойдат на 1100 ms, тестът лъже. A и D повтарят проверката.',
          'B waits one second and then counts once. If the rows arrive at 1100 ms, the test lies. A and D retry the check.',
        ),
      },
      {
        prompt: text(
          'Локатор улучва два бутона Delete и Playwright хвърля strict mode violation. Правата поправка?',
          'A locator matches two Delete buttons and Playwright throws a strict mode violation. The right fix?',
        ),
        choices: [
          text("Стесни до реда: `row.getByRole('button', { name: 'Delete' })`.", "Narrow it to the row: `row.getByRole('button', { name: 'Delete' })`."),
          text('`page.locator("button").first()` винаги.', '`page.locator("button").first()` always.'),
          text('`waitForTimeout`.', '`waitForTimeout`.'),
          text('Хвани грешката и мини теста.', 'Catch the error and pass the test.'),
        ],
        correctIndex: 0,
        explain: text(
          '`.first()` избира кой бутон е по-нависоко днес. Утре редът в DOM се сменя и триеш грешната фактура.',
          '`.first()` picks whichever button is higher today. Tomorrow the DOM order changes and you delete the wrong invoice.',
        ),
      },
      {
        prompt: text('Какво крие `retries: 2`?', 'What does `retries: 2` hide?'),
        choices: [
          text('Истинска гонка, която още удря клиентите. Retry е колан, не поправка.', 'A real race that still hits customers. A retry is a seatbelt, not a fix.'),
          text('Синтактични грешки, защото минават на втория път.', 'Syntax errors, because they pass the second time.'),
          text('Грешки на типовете.', 'Type errors.'),
          text('Липсващ import, който винаги минава втория път.', 'A missing import, which always passes the second time.'),
        ],
        correctIndex: 0,
        explain: text(
          'Синтаксисът пада всеки път. Гонката пада понякога и retry я прави зелена в репорта.',
          'A syntax error fails every time. A race fails sometimes, and a retry makes the report green.',
        ),
      },
    ],
  },
];
