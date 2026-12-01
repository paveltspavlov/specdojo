import { SUT_HTML } from './fixtures';
import type { Challenge } from './types';
import { text } from './types';

export const campaignTypescript: Challenge[] = [
  {
    id: 'ts-guard',
    trackId: 'typescript',
    order: 10,
    xp: 140,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Type predicate за API тяло', 'A type predicate for an API body'),
    lesson: text(
      `След \`response.json()\` имаш \`unknown\`. Type predicate \`value is ApiUser\` казва на компилатора: ако функцията върне true, стойността вече е \`ApiUser\`.

Правилата тук са строги, защото фикстура с грешен email минава през теста и чупи assertion-а по-късно:

- обект, не \`null\` и не масив
- \`id\` е непразен низ
- \`email\` е низ и съдържа \`@\`

Върни \`false\` за всичко останало. Не хвърляй. Cast \`as ApiUser\` без проверка не е predicate.`,
      `After \`response.json()\` you have \`unknown\`. A type predicate \`value is ApiUser\` tells the compiler: if the function returns true, the value is an \`ApiUser\`.

The rules here are strict, because a fixture with a bad email sails through the test and breaks an assertion later:

- an object, not \`null\` and not an array
- \`id\` is a non-empty string
- \`email\` is a string and contains \`@\`

Return \`false\` for everything else. Do not throw. A cast \`as ApiUser\` without a check is not a predicate.`,
    ),
    hints: [
      text('Отхвърли `null` и масивите преди да четеш полета.', 'Reject `null` and arrays before reading fields.'),
      text('`email.includes("@")` е достатъчно за този договор.', '`email.includes("@")` is enough for this contract.'),
    ],
    starter: `export type ApiUser = { id: string; email: string };

export function isApiUser(value: unknown): value is ApiUser {
  void value;
  return false;
}
`,
    solution: `export type ApiUser = { id: string; email: string };

export function isApiUser(value: unknown): value is ApiUser {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === 'string' && record.id.length > 0 && typeof record.email === 'string' && record.email.includes('@');
}
`,
    tests: [
      { name: 'accepts a real user', code: `expect(exports.isApiUser({ id: 'usr_1', email: 'qa@example.com' })).toBe(true);` },
      { name: 'rejects null and arrays', code: `expect(exports.isApiUser(null)).toBe(false);\nexpect(exports.isApiUser([{ id: 'a', email: 'a@b.c' }])).toBe(false);` },
      { name: 'rejects a missing @', code: `expect(exports.isApiUser({ id: 'usr_1', email: 'qa.example.com' })).toBe(false);` },
      { name: 'rejects an empty id', code: `expect(exports.isApiUser({ id: '', email: 'qa@example.com' })).toBe(false);` },
    ],
  },
  {
    id: 'ts-brand',
    trackId: 'typescript',
    order: 11,
    xp: 130,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Branded id', 'A branded id'),
    lesson: text(
      `\`string\` е твърде широк за id на потребител. Branded type \`UserId\` е пак низ в runtime, но не се присвоява от гол \`string\` без функция, която проверява формата.

Договорът: \`asUserId\` реже краищата и приема само стойности, които започват с \`usr_\`. Иначе хвърля \`Error\`, чийто текст съдържа \`invalid\`.

В теста id-то се сравнява като низ. Типът пази извикващия да не подаде email там, където се чака \`UserId\`.`,
      `\`string\` is too wide for a user id. A branded \`UserId\` is still a string at runtime, but a bare \`string\` is not assignable to it without a function that checks the shape.

The contract: \`asUserId\` trims and accepts only values that start with \`usr_\`. Otherwise it throws an \`Error\` whose text contains \`invalid\`.

The tests compare the id as a string. The type stops a caller from passing an email where a \`UserId\` is required.`,
    ),
    hints: [
      text('Празен низ и низ без префикс трябва да хвърлят.', 'An empty string and a string without the prefix must throw.'),
      text('Върни trimmed низа. `usr_9` минава.', 'Return the trimmed string. `usr_9` passes.'),
    ],
    starter: `export type UserId = string & { readonly __brand: 'UserId' };

export function asUserId(value: string): UserId {
  return value as UserId;
}
`,
    solution: `export type UserId = string & { readonly __brand: 'UserId' };

export function asUserId(value: string): UserId {
  const trimmed = value.trim();
  if (!trimmed.startsWith('usr_')) throw new Error('invalid user id');
  return trimmed as UserId;
}
`,
    tests: [
      { name: 'accepts a prefixed id', code: `expect(exports.asUserId('  usr_9  ')).toBe('usr_9');` },
      { name: 'rejects a bare string', code: `expect(() => exports.asUserId('9')).toThrow('invalid');` },
      { name: 'rejects blank', code: `expect(() => exports.asUserId('   ')).toThrow('invalid');` },
    ],
  },
  {
    id: 'ts-seal',
    trackId: 'typescript',
    order: 12,
    xp: 120,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Копие, не споделена фикстура', 'A copy, not a shared fixture'),
    lesson: text(
      `\`Readonly<T>\` спира присвояване в TypeScript. В runtime обектът пак се мутира, ако върнеш същата референция. Два теста тогава си делят ролята.

\`sealFixture\` връща плитко копие. Мутация на резултата не пипа оригинала. Не ползвай \`Object.freeze\` върху входа.

Това е същият инстинкт като при \`buildUser\`: всяко извикване дава нов обект.`,
      `\`Readonly<T>\` blocks assignment in TypeScript. At runtime the object can still be mutated if you return the same reference. Two tests then share a role.

\`sealFixture\` returns a shallow copy. Mutating the result does not touch the original. Do not \`Object.freeze\` the input.

This is the same instinct as \`buildUser\`: every call yields a new object.`,
    ),
    hints: [
      text('`{ ...value }` е ново копие за плосък обект.', '`{ ...value }` is a new copy for a flat object.'),
      text('Не връщай `value` директно.', 'Do not return `value` directly.'),
    ],
    starter: `export function sealFixture<T extends object>(value: T): Readonly<T> {
  return value;
}
`,
    solution: `export function sealFixture<T extends object>(value: T): Readonly<T> {
  return { ...value };
}
`,
    tests: [
      {
        name: 'copies the fields',
        code: `expect(exports.sealFixture({ role: 'tester', id: 'u-1' })).toEqual({ role: 'tester', id: 'u-1' });`,
      },
      {
        name: 'mutating the copy does not leak',
        code: `
const source = { role: 'tester' };
const copy = exports.sealFixture(source);
copy.role = 'admin';
expect(source.role).toBe('tester');
`,
      },
    ],
  },
  {
    id: 'ts-read-env',
    trackId: 'typescript',
    order: 13,
    xp: 140,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Await, после narrowing', 'Await, then narrow'),
    lesson: text(
      `Async функция, която връща \`unknown\`, се чете така: първо \`await\`, после стесни. Ако върнеш преди await, тестът вижда празен низ, а rejection-ът се губи.

\`readEnv(load)\` вика \`load\`, чака обект и връща \`env\` като trimmed низ. Ако тялото не е обект, хвърли грешка с текст \`config\`. Ако \`env\` липсва, е празен или не е низ, хвърли грешка с текст \`env\`.

Не поглъщай грешката на \`load\`. Нека се разпространи.`,
      `An async function that returns \`unknown\` is read like this: \`await\` first, then narrow. If you return before the await, the test sees an empty string and the rejection is lost.

\`readEnv(load)\` calls \`load\`, waits for an object, and returns \`env\` as a trimmed string. If the body is not an object, throw an error whose text is \`config\`. If \`env\` is missing, blank, or not a string, throw an error whose text is \`env\`.

Do not swallow \`load\`'s error. Let it propagate.`,
    ),
    hints: [
      text('`const value = await load()` преди всяка проверка.', '`const value = await load()` before any check.'),
      text('Масивът не е config обект.', 'An array is not a config object.'),
    ],
    starter: `export async function readEnv(load: () => Promise<unknown>): Promise<string> {
  void load;
  return '';
}
`,
    solution: `export async function readEnv(load: () => Promise<unknown>): Promise<string> {
  const value = await load();
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('config');
  }
  const env = (value as { env?: unknown }).env;
  if (typeof env !== 'string' || env.trim() === '') throw new Error('env');
  return env.trim();
}
`,
    tests: [
      { name: 'reads a trimmed env', code: `expect(await exports.readEnv(async () => ({ env: '  stage  ' }))).toBe('stage');` },
      { name: 'rejects a non-object', code: `await expect(exports.readEnv(async () => null)).rejects.toThrow('config');` },
      { name: 'rejects a missing env', code: `await expect(exports.readEnv(async () => ({ env: '' }))).rejects.toThrow('env');` },
      { name: 'propagates loader failures', code: `await expect(exports.readEnv(async () => { throw new Error('down'); })).rejects.toThrow('down');` },
    ],
  },
  {
    id: 'ts-satisfies',
    trackId: 'typescript',
    order: 14,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('satisfies срещу as', 'satisfies versus as'),
    lesson: text(
      `\`as Role\` казва на компилатора да млъкне. \`satisfies Role\` проверява стойността и пази тесния литерален тип.

За таблица от фикстури \`as const satisfies readonly Fixture[]\` хваща грешен ключ и пази autocomplete по конкретните id-та. \`as Fixture[]\` разширява всичко до \`string\`.

Ако кастът е грешен, тестът компилира и пада в runtime. \`satisfies\` пада още при \`tsc\`.`,
      `\`as Role\` tells the compiler to be quiet. \`satisfies Role\` checks the value and keeps the narrow literal type.

For a fixture table, \`as const satisfies readonly Fixture[]\` catches a wrong key and keeps autocomplete on the concrete ids. \`as Fixture[]\` widens everything to \`string\`.

If the cast is wrong, the test compiles and fails at runtime. \`satisfies\` fails at \`tsc\`.`,
    ),
    hints: [
      text('`as` маха проверката. `satisfies` я прави.', '`as` removes the check. `satisfies` performs it.'),
      text('Литералният тип остава след satisfies.', 'The literal type remains after satisfies.'),
    ],
    questions: [
      {
        prompt: text('Какво прави `const role = "tester" as Role`, ако `"tester"` не е в union-а?', 'What does `const role = "tester" as Role` do when `"tester"` is not in the union?'),
        choices: [
          text('Компилацията спира.', 'Compilation stops.'),
          text('Кастът минава, а грешката излиза чак когато кодът тръгне.', 'The cast succeeds, and the mistake shows up only when the code runs.'),
          text('Vitest го превръща в skip.', 'Vitest turns it into a skip.'),
          text('Стойността става `null`.', 'The value becomes `null`.'),
        ],
        correctIndex: 1,
        explain: text('`as` е заповед, не проверка.', '`as` is an order, not a check.'),
      },
      {
        prompt: text('Защо `satisfies` е по-добър за таблица с фикстури?', 'Why is `satisfies` better for a fixture table?'),
        choices: [
          text('Проверява формата и пази тесните литерали за autocomplete.', 'It checks the shape and keeps the narrow literals for autocomplete.'),
          text('Трие типовете от bundle-а по-бързо.', 'It erases types from the bundle faster.'),
          text('Mock-ва `fetch`.', 'It mocks `fetch`.'),
          text('Заменя runtime тест.', 'It replaces a runtime test.'),
        ],
        correctIndex: 0,
        explain: text(
          'Грешен ключ светва в редактора. Верният ключ остава литерал, не разширен `string`.',
          'A wrong key lights up in the editor. A right key stays a literal, not a widened `string`.',
        ),
      },
      {
        prompt: text('Кое пази и проверката, и литералния тип на масив от роли?', 'Which one keeps both the check and the literal type of a role array?'),
        choices: [
          text('`as const satisfies readonly Role[]`', '`as const satisfies readonly Role[]`'),
          text('`as Role[]`', '`as Role[]`'),
          text('`as any`', '`as any`'),
          text('`as unknown as Role[]`', '`as unknown as Role[]`'),
        ],
        correctIndex: 0,
        explain: text(
          'Двойният каст през `unknown` е още по-тих от единичния `as`.',
          'A double cast through `unknown` is even quieter than a single `as`.',
        ),
      },
    ],
  },
];

export const campaignPlaywright: Challenge[] = [
  {
    id: 'pw-actions',
    trackId: 'playwright',
    order: 11,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('fill, не type', 'fill, not type'),
    lesson: text(
      `\`locator.fill(value)\` фокусира, чисти полето и слага стойността наведнъж. \`pressSequentially\` праща клавиш по клавиш и е за случаи, където сайтът слуша \`keydown\`.

\`click({ force: true })\` прескача actionability. Това е начин да минеш през overlay, който потребителят не може да мине. Ползвай го като сигнал, че локаторът или приложението е сбъркано, не като навик.

\`press('Enter')\` върху бутон Submit е резерва. Предпочитай \`click\` върху ролята, освен ако спецификацията е именно клавиатурата.`,
      `\`locator.fill(value)\` focuses, clears the field, and sets the value at once. \`pressSequentially\` sends one key at a time and is for pages that listen to \`keydown\`.

\`click({ force: true })\` skips actionability. That is how you click through an overlay a person cannot pass. Treat it as a signal that the locator or the app is wrong, not as a habit.

\`press('Enter')\` on a Submit button is a fallback. Prefer \`click\` on the role unless the specification is specifically the keyboard.`,
    ),
    hints: [
      text('`fill` чисти полето. `type` в стария API не го прави така.', '`fill` clears the field. The old `type` API does not do that the same way.'),
      text('`force: true` не е поправка за overlay.', '`force: true` is not a fix for an overlay.'),
    ],
    questions: [
      {
        prompt: text('Кое действие слага email и маха стария текст?', 'Which action sets an email and removes the old text?'),
        choices: [
          text("`await email.fill('qa@example.com')`", "`await email.fill('qa@example.com')`"),
          text("`await email.click({ force: true })`", "`await email.click({ force: true })`"),
          text('`await page.waitForTimeout(200)`', '`await page.waitForTimeout(200)`'),
          text("`await email.press('a')` веднъж", "`await email.press('a')` once"),
        ],
        correctIndex: 0,
        explain: text('`fill` е действието за стойност на поле.', '`fill` is the action for a field value.'),
      },
      {
        prompt: text('Кога `pressSequentially` е уместен?', 'When is `pressSequentially` appropriate?'),
        choices: [
          text('Страницата реагира на всеки клавиш, например търсене при `input`.', 'The page reacts to each key, for example search-as-you-type.'),
          text('Винаги, защото е по-бърз от fill.', 'Always, because it is faster than fill.'),
          text('За да минеш през невидим бутон.', 'To get through an invisible button.'),
          text('Вместо assertion.', 'Instead of an assertion.'),
        ],
        correctIndex: 0,
        explain: text('Иначе `fill` е по-стабилен и по-кратък.', 'Otherwise `fill` is more stable and shorter.'),
      },
      {
        prompt: text('Какво крие `click({ force: true })`?', 'What does `click({ force: true })` hide?'),
        choices: [
          text('Че елементът не е actionable: скрит, покрит или disabled.', 'That the element is not actionable: hidden, covered, or disabled.'),
          text('Че локаторът е getByRole.', 'That the locator is getByRole.'),
          text('Че trace е изключен.', 'That tracing is off.'),
          text('Че тестът е unit.', 'That the test is a unit test.'),
        ],
        correctIndex: 0,
        explain: text('Ако ти трябва force, първо питай защо click-ът не чака.', 'If you need force, first ask why the click will not wait.'),
      },
    ],
  },
  {
    id: 'pw-assertions',
    trackId: 'playwright',
    order: 12,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('Web-first assertion', 'Web-first assertions'),
    lesson: text(
      `\`await expect(locator).toHaveText('Saved')\` повтаря проверката до timeout. \`expect(await locator.textContent()).toBe('Saved')\` пита веднъж.

\`toBeVisible\`, \`toHaveCount\`, \`toHaveValue\` са от същото семейство. \`isVisible()\` връща boolean веднага и не е assertion, който чака.

Ако текстът се появява след заявка, web-first assertion-ът е skill check-ът. Еднократният boolean е хвърлен зар без модификатор.`,
      `\`await expect(locator).toHaveText('Saved')\` retries until the timeout. \`expect(await locator.textContent()).toBe('Saved')\` asks once.

\`toBeVisible\`, \`toHaveCount\`, and \`toHaveValue\` are the same family. \`isVisible()\` returns a boolean immediately and is not an assertion that waits.

If the text appears after a request, the web-first assertion is the skill check. The one-shot boolean is a die rolled with no modifier.`,
    ),
    hints: [
      text('Чакащото твърдение е `await expect(locator)...`.', 'The waiting assertion is `await expect(locator)...`.'),
      text('`textContent()` веднъж не повтаря.', '`textContent()` once does not retry.'),
    ],
    questions: [
      {
        prompt: text('Кое чака текстът Saved да се появи?', 'Which one waits for the text Saved to appear?'),
        choices: [
          text("`await expect(status).toHaveText('Saved')`", "`await expect(status).toHaveText('Saved')`"),
          text("`expect(await status.textContent()).toBe('Saved')`", "`expect(await status.textContent()).toBe('Saved')`"),
          text('`console.log(await status.textContent())`', '`console.log(await status.textContent())`'),
          text('`await page.waitForTimeout(1000)`', '`await page.waitForTimeout(1000)`'),
        ],
        correctIndex: 0,
        explain: text('`toHaveText` е web-first. Другите питат или спят.', '`toHaveText` is web-first. The others ask once or sleep.'),
      },
      {
        prompt: text('Какво връща `locator.isVisible()`?', 'What does `locator.isVisible()` return?'),
        choices: [
          text('Моментен boolean, без retry.', 'An instant boolean, with no retry.'),
          text('Promise, който чака докато стане видим.', 'A promise that waits until it is visible.'),
          text('Trace zip.', 'A trace zip.'),
          text('Броя на съвпаденията след auto-wait за count.', 'The match count after an auto-wait for count.'),
        ],
        correctIndex: 0,
        explain: text('За чакане ползвай `toBeVisible`, не `isVisible` вътре в `expect`.', 'To wait, use `toBeVisible`, not `isVisible` inside `expect`.'),
      },
      {
        prompt: text('Кое проверява, че в таблицата има 3 реда, и чака?', 'Which one checks that the table has 3 rows, and waits?'),
        choices: [
          text("`await expect(page.getByRole('row')).toHaveCount(3)`", "`await expect(page.getByRole('row')).toHaveCount(3)`"),
          text("`expect(await page.getByRole('row').count()).toBe(3)`", "`expect(await page.getByRole('row').count()).toBe(3)`"),
          text("`await page.locator('tr').first().click({ force: true })`", "`await page.locator('tr').first().click({ force: true })`"),
          text('`await page.waitForTimeout(3000)`', '`await page.waitForTimeout(3000)`'),
        ],
        correctIndex: 0,
        explain: text('`count()` е моментна снимка. `toHaveCount` повтаря.', '`count()` is a snapshot. `toHaveCount` retries.'),
      },
    ],
  },
  {
    id: 'pw-chain',
    trackId: 'playwright',
    order: 13,
    xp: 130,
    kind: 'locator',
    tags: [],
    title: text('Верига от локатори', 'A locator chain'),
    lesson: text(
      `Ред в таблица и бадж в него са два въпроса. Първо стесни до реда по достъпното му име, после търси вътре.

\`page.getByRole('row', { name: 'checkout.spec.ts' }).getByText('Failed', { exact: true })\` не улучва другия Passed бадж.

Ако започнеш с \`getByText('Failed')\` без реда, в по-голяма таблица ще имаш strict mode violation. Веригата е обхватът.`,
      `A table row and the badge inside it are two questions. Narrow to the row by its accessible name first, then search inside it.

\`page.getByRole('row', { name: 'checkout.spec.ts' }).getByText('Failed', { exact: true })\` does not hit the other Passed badge.

If you start with \`getByText('Failed')\` and skip the row, a larger table gives you a strict mode violation. The chain is the scope.`,
    ),
    hints: [
      text('Започни с `getByRole(\'row\', { name: \'checkout.spec.ts\' })`.', "Start with `getByRole('row', { name: 'checkout.spec.ts' })`."),
      text('После `.getByText(\'Failed\', { exact: true })`.', "Then `.getByText('Failed', { exact: true })`."),
    ],
    html: SUT_HTML,
    tasks: [
      {
        id: 'failed-in-row',
        prompt: text('Баджът Failed вътре в реда на checkout.spec.ts.', 'The Failed badge inside the checkout.spec.ts row.'),
        target: '#run-checkout span.fail',
        allowed: ['role'],
      },
    ],
    solution: {
      'failed-in-row': "page.getByRole('row', { name: 'checkout.spec.ts' }).getByText('Failed', { exact: true })",
    },
  },
  {
    id: 'pw-dialog',
    trackId: 'playwright',
    order: 14,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('Диалог преди клика', 'The dialog before the click'),
    lesson: text(
      `\`window.confirm\` спира страницата. Ако слушателят е закачен след \`click\`, диалогът вече е минал и тестът виси.

\`page.on('dialog', dialog => dialog.accept())\` се слага преди действието. \`page.once\` е по-тясно, ако чакаш точно един диалог.

В слушателя провери \`dialog.message()\`, не само \`accept()\`. Иначе приемаш \`confirm('Delete all?')\` и \`confirm('Save?')\` еднакво.`,
      `\`window.confirm\` pauses the page. If the listener is attached after \`click\`, the dialog has already happened and the test hangs.

\`page.on('dialog', dialog => dialog.accept())\` belongs before the action. \`page.once\` is tighter when you expect exactly one dialog.

Inside the listener, check \`dialog.message()\`, not only \`accept()\`. Otherwise you accept \`confirm('Delete all?')\` and \`confirm('Save?')\` the same way.`,
    ),
    hints: [
      text('Слушателят е преди click.', 'The listener comes before the click.'),
      text('Провери текста на диалога.', 'Check the dialog text.'),
    ],
    questions: [
      {
        prompt: text('Къде се закача `page.once(\'dialog\')`?', 'Where do you attach `page.once(\'dialog\')`?'),
        choices: [
          text('Преди click-а, който отваря диалога.', 'Before the click that opens the dialog.'),
          text('След като тестът вече е timeout-нал.', 'After the test has already timed out.'),
          text('В `afterEach`, за следващия тест.', 'In `afterEach`, for the next test.'),
          text('Вътре в `expect`.', 'Inside `expect`.'),
        ],
        correctIndex: 0,
        explain: text('Диалогът е синхронен спрямо click-а. Закъснял слушател не го хваща.', 'The dialog is synchronous with the click. A late listener misses it.'),
      },
      {
        prompt: text('Защо да гледаш `dialog.message()`?', 'Why look at `dialog.message()`?'),
        choices: [
          text('За да не приемеш друг confirm със същия бутон.', 'So you do not accept a different confirm from the same button.'),
          text('Защото message() затваря диалога.', 'Because message() dismisses the dialog.'),
          text('За да запишеш trace.', 'To record a trace.'),
          text('Защото Playwright иначе хвърля.', 'Because Playwright throws otherwise.'),
        ],
        correctIndex: 0,
        explain: text('Текстът е договорът. `accept()` сам по себе си е сляп.', 'The text is the contract. `accept()` alone is blind.'),
      },
      {
        prompt: text('`page.on` срещу `page.once` за един confirm?', '`page.on` versus `page.once` for a single confirm?'),
        choices: [
          text('`once` хваща един диалог и се маха. `on` остава за следващите.', '`once` catches one dialog and leaves. `on` stays for the next ones.'),
          text('Те са еднакви.', 'They are the same.'),
          text('`on` работи само в unit тестове.', '`on` works only in unit tests.'),
          text('`once` игнорира текста.', '`once` ignores the text.'),
        ],
        correctIndex: 0,
        explain: text('Останал `on` може да приеме диалог в следващия тест на същата страница.', 'A leftover `on` can accept a dialog in the next test on the same page.'),
      },
    ],
  },
  {
    id: 'pw-frames',
    trackId: 'playwright',
    order: 15,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('Frame, не страницата', 'The frame, not the page'),
    lesson: text(
      `Локатор върху \`page\` не вижда DOM вътре в \`iframe\`. \`page.frameLocator('#payments').getByRole('button', { name: 'Pay' })\` влиза в кадъра и после ползва същите локатори.

\`contentFrame()\` върху \`locator('iframe')\` е същото, когато кадърът няма стабилен селектор предварително.

Ако тестът чака бутон, който е в iframe, и ползва \`page.getByRole\`, auto-wait-ът просто изтича. Това не е бавен сайт. Търсиш в грешния документ.`,
      `A locator on \`page\` does not see the DOM inside an \`iframe\`. \`page.frameLocator('#payments').getByRole('button', { name: 'Pay' })\` enters the frame and then uses the same locators.

\`contentFrame()\` on \`locator('iframe')\` is the same idea when the frame has no stable selector up front.

If a test waits for a button that lives in an iframe and uses \`page.getByRole\`, auto-wait simply times out. The site is not slow. You are searching the wrong document.`,
    ),
    hints: [
      text('`frameLocator` после `getByRole`.', '`frameLocator`, then `getByRole`.'),
      text('Timeout върху page локатор често значи грешен документ.', 'A timeout on a page locator often means the wrong document.'),
    ],
    questions: [
      {
        prompt: text('Бутонът Pay е в `iframe#payments`. Кой локатор го вижда?', 'The Pay button is inside `iframe#payments`. Which locator sees it?'),
        choices: [
          text("`page.frameLocator('#payments').getByRole('button', { name: 'Pay' })`", "`page.frameLocator('#payments').getByRole('button', { name: 'Pay' })`"),
          text("`page.getByRole('button', { name: 'Pay' })`", "`page.getByRole('button', { name: 'Pay' })`"),
          text("`page.locator('#payments').click()`", "`page.locator('#payments').click()`"),
          text("`page.waitForTimeout(5000)`", "`page.waitForTimeout(5000)`"),
        ],
        correctIndex: 0,
        explain: text('Кадърът е отделен документ. `frameLocator` минава границата.', 'The frame is a separate document. `frameLocator` crosses the boundary.'),
      },
      {
        prompt: text('Тестът timeout-ва върху бутон, който виждаш в trace вътре в iframe. Първа хипотеза?', 'The test times out on a button you can see in the trace inside an iframe. First hypothesis?'),
        choices: [
          text('Локаторът е върху page, не върху frame.', 'The locator is on the page, not on the frame.'),
          text('Трябва `force: true`.', 'You need `force: true`.'),
          text('Trace viewer маха бутоните.', 'The trace viewer removes buttons.'),
          text('TypeScript strict mode.', 'TypeScript strict mode.'),
        ],
        correctIndex: 0,
        explain: text('Trace-ът показва кадъра. Локаторът трябва да влезе в него.', 'The trace shows the frame. The locator has to enter it.'),
      },
      {
        prompt: text('Кога `locator(\'iframe\').contentFrame()` е уместен?', 'When is `locator(\'iframe\').contentFrame()` a good fit?'),
        choices: [
          text('Когато iframe-ът се намира с локатор, а не с предварителен CSS id.', 'When the iframe is found with a locator, not with a CSS id you already know.'),
          text('За да изтриеш кадъра.', 'To delete the frame.'),
          text('Вместо getByRole за всичко.', 'Instead of getByRole for everything.'),
          text('Само в unit тестове.', 'Only in unit tests.'),
        ],
        correctIndex: 0,
        explain: text('После върху върнатия frame ползваш същите getByRole локатори.', 'On the frame you get back, you use the same getByRole locators.'),
      },
    ],
  },
];
