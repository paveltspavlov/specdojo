import type { Challenge } from './types';
import { text } from './types';

export const typescriptChallenges: Challenge[] = [
  {
    id: 'ts-contracts',
    trackId: 'typescript',
    order: 1,
    xp: 80,
    sprintSeconds: 120,
    kind: 'quiz',
    tags: [],
    title: text('Типове като договор', 'Types as a contract'),
    lesson: text(
      `В тестовия код типът не е украса. Той е договорът на фикстурата и на отговора от API-то.

Ако \`closedAt\` може да липсва от сървъра, \`string\` лъже. \`string | null\` (или \`string | undefined\`) кара компилатора да спре \`closedAt.trim()\` преди този ред да стане flaky падение в CI.

\`any\` изключва проверката точно на границата, където интеграционните бъгове влизат: JSON, \`page.evaluate\`, \`response.json()\`. \`unknown\` е честният тип там — после стесняваш.`,
      `In test code a type is the contract of a fixture and of an API response, not decoration.

If the server may omit \`closedAt\`, \`string\` is a lie. \`string | null\` (or \`string | undefined\`) stops \`closedAt.trim()\` at compile time, before that line becomes a flaky CI failure.

\`any\` turns checking off exactly where integration bugs enter: JSON, \`page.evaluate\`, \`response.json()\`. \`unknown\` is the honest type there — then you narrow.`,
    ),
    hints: [
      text('Помисли какво прави strictNullChecks с извикване върху стойност, която може да е null.', 'Think about what strictNullChecks does to a call on a value that might be null.'),
      text('Верният избор за nullable поле е union, не any и не гол string.', 'The honest choice for a nullable field is a union, not any and not a bare string.'),
    ],
    questions: [
      {
        prompt: text(
          'Полето `closedAt` в отговора или е ISO низ, или е `null`. Кой тип го документира честно?',
          'The `closedAt` field is either an ISO string or `null`. Which type documents that honestly?',
        ),
        choices: [
          text('`any`', '`any`'),
          text('`string`', '`string`'),
          text('`string | null`', '`string | null`'),
          text('`object`', '`object`'),
        ],
        correctIndex: 2,
        explain: text(
          '`string | null` принуждава всяко ползване да мине през проверка. `string` ще компилира `.trim()` и ще гръмне runtime.',
          '`string | null` forces every use through a check. `string` compiles `.trim()` and then throws at runtime.',
        ),
      },
      {
        prompt: text('Защо `any` е лош тип за тестова фикстура?', 'Why is `any` a poor type for a test fixture?'),
        choices: [
          text('Забавя Playwright.', 'It slows Playwright down.'),
          text('Изключва проверката на границата, където тестовете трябва да хващат разминаване с API-то.', 'It disables checking at the boundary where tests should catch an API mismatch.'),
          text('Vitest го забранява синтаксично.', 'Vitest rejects it as a syntax error.'),
          text('Прави snapshot-ите по-малки.', 'It makes snapshots smaller.'),
        ],
        correctIndex: 1,
        explain: text(
          'Фикстура с `any` приема грешно поле без червена вълна. Бъгът излиза чак в браузъра, често като неясен timeout.',
          'A fixture typed as `any` accepts a wrong field with no red squiggle. The bug shows up in the browser, often as a vague timeout.',
        ),
      },
      {
        prompt: text(
          'Какво хваща `strictNullChecks` в този фрагмент?\n\n```ts\nfunction label(user: { name: string | null }) {\n  return user.name.toUpperCase();\n}\n```',
          'What does `strictNullChecks` catch here?\n\n```ts\nfunction label(user: { name: string | null }) {\n  return user.name.toUpperCase();\n}\n```',
        ),
        choices: [
          text('Липсваща точка и запетая.', 'A missing semicolon.'),
          text('Извикване на `toUpperCase` върху име, което може да е `null`.', 'Calling `toUpperCase` on a name that may be `null`.'),
          text('`name` трябва да е `any`.', '`name` should be `any`.'),
          text('Функция не може да връща string.', 'A function cannot return a string.'),
        ],
        correctIndex: 1,
        explain: text(
          'Това е класическият null dereference. Поправката е стесняване: `if (user.name === null) return ...` или `user.name?.toUpperCase()`.',
          'This is the classic null dereference. Narrow first: `if (user.name === null) return ...` or `user.name?.toUpperCase()`.',
        ),
      },
    ],
  },
  {
    id: 'ts-fixtures',
    trackId: 'typescript',
    order: 2,
    xp: 120,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Фабрика за фикстури', 'A fixture factory'),
    lesson: text(
      `Добрата фикстура има скучни default-и и тънък \`overrides\` параметър. \`Partial<User>\` казва: подай само полетата, които този тест иска да са различни.

Не пази един споделен обект и не го мутирай с \`Object.assign\`. Два теста тогава си замърсяват ролите. Връщай нов обект на всяко извикване: \`{ ...defaults, ...overrides }\`.

Интерфейсът на \`User\` е част от решението — не го махай. Ролята е union, не \`string\`, за да не мине \`role: 'superuser'\` покрай компилатора.`,
      `A good fixture has boring defaults and a thin \`overrides\` argument. \`Partial<User>\` means: pass only the fields this test needs to change.

Do not keep one shared object and mutate it with \`Object.assign\`. Two tests will then leak roles into each other. Return a new object on every call: \`{ ...defaults, ...overrides }\`.

The \`User\` interface is part of the solution — keep it. The role is a union, not \`string\`, so \`role: 'superuser'\` cannot slip past the compiler.`,
    ),
    hints: [
      text('Сигнатурата е `buildUser(overrides: Partial<User> = {})`.', 'The signature is `buildUser(overrides: Partial<User> = {})`.'),
      text('Spread-ни defaults и после overrides. Не мутирай обект, който живее извън функцията.', 'Spread defaults and then overrides. Do not mutate an object that lives outside the function.'),
    ],
    starter: `export interface User {
  id: string;
  email: string;
  role: 'admin' | 'tester' | 'viewer';
  active: boolean;
}

export function buildUser(overrides: Partial<User> = {}): User {
  return {
    id: 'u-1',
    email: 'qa@example.com',
    role: 'tester',
    active: true,
  };
}
`,
    solution: `export interface User {
  id: string;
  email: string;
  role: 'admin' | 'tester' | 'viewer';
  active: boolean;
}

export function buildUser(overrides: Partial<User> = {}): User {
  return {
    id: 'u-1',
    email: 'qa@example.com',
    role: 'tester',
    active: true,
    ...overrides,
  };
}
`,
    tests: [
      {
        name: 'defaults describe a tester',
        code: `expect(exports.buildUser()).toEqual({ id: 'u-1', email: 'qa@example.com', role: 'tester', active: true });`,
      },
      {
        name: 'overrides replace only the given fields',
        code: `
const user = exports.buildUser({ email: 'a@ex.com', active: false });
expect(user.email).toBe('a@ex.com');
expect(user.active).toBe(false);
expect(user.role).toBe('tester');
expect(user.id).toBe('u-1');
`,
      },
      {
        name: 'calls do not share mutable state',
        code: `
const first = exports.buildUser({ email: 'a@ex.com' });
const second = exports.buildUser({ role: 'admin' });
expect(first.email).toBe('a@ex.com');
expect(first.role).toBe('tester');
expect(second.role).toBe('admin');
expect(second.email).toBe('qa@example.com');
`,
      },
    ],
  },
  {
    id: 'ts-narrowing',
    trackId: 'typescript',
    order: 3,
    xp: 140,
    sprintSeconds: 180,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Стесняване на unknown', 'Narrowing unknown'),
    lesson: text(
      `\`catch (error)\` и \`response.json()\` ти дават \`unknown\`, ако си честен. \`unknown\` не позволява \`error.message\`, докато не стесниш.

Редът, който ползвам в тестови helper-и:

1. \`instanceof Error\` — истински exceptions.
2. \`typeof error === 'string'\` — някои библиотеки reject-ват с низ.
3. Обект с низово \`message\` — Playwright и fetch често увиват така.
4. Иначе стабилен fallback \`'Unknown error'\`, за да не върнеш \`undefined\` в assertion съобщението.

Cast \`as Error\` не е стесняване. Той само казва на компилатора да млъкне.`,
      `\`catch (error)\` and \`response.json()\` give you \`unknown\` if you are being honest. \`unknown\` does not allow \`error.message\` until you narrow.

The order I use in test helpers:

1. \`instanceof Error\` — real exceptions.
2. \`typeof error === 'string'\` — some libraries reject with a string.
3. An object with a string \`message\` — Playwright and fetch often wrap errors this way.
4. Otherwise a stable fallback \`'Unknown error'\`, so an assertion message never becomes \`undefined\`.

A cast \`as Error\` is not narrowing. It only tells the compiler to be quiet.`,
    ),
    hints: [
      text('Провери `instanceof Error` преди да четеш `.message`.', 'Check `instanceof Error` before reading `.message`.'),
      text('За обект без клас провери `typeof message === "string"`. `null` също е object в JS, отсей го.', 'For a classless object, check `typeof message === "string"`. `null` is an object in JS too, so exclude it.'),
    ],
    starter: `export function getErrorMessage(err: unknown): string {
  return (err as Error).message;
}
`,
    solution: `export function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const message = (err as { message: unknown }).message;
    if (typeof message === 'string') return message;
  }
  return 'Unknown error';
}
`,
    tests: [
      { name: 'Error instance', code: `expect(exports.getErrorMessage(new Error('disk full'))).toBe('disk full');` },
      { name: 'string rejection', code: `expect(exports.getErrorMessage('disk full')).toBe('disk full');` },
      { name: 'object with message', code: `expect(exports.getErrorMessage({ message: 'nope' })).toBe('nope');` },
      { name: 'null', code: `expect(exports.getErrorMessage(null)).toBe('Unknown error');` },
      { name: 'number', code: `expect(exports.getErrorMessage(404)).toBe('Unknown error');` },
      { name: 'object without a string message', code: `expect(exports.getErrorMessage({ message: 12 })).toBe('Unknown error');` },
    ],
  },
  {
    id: 'ts-generics',
    trackId: 'typescript',
    order: 4,
    xp: 140,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Generic за подбор на полета', 'A generic that picks fields'),
    lesson: text(
      `Page object-ите и builder-ите се повтарят: вземи няколко ключа от по-голям обект и запази типовете им.

\`K extends keyof T\` ограничава ключовете до реалните полета. Връщаният тип е \`Pick<T, K>\`, не \`any\` и не \`Record<string, unknown>\`.

Runtime частта е обикновен цикъл. Типовете се трият при компилация, затова тестът проверява поведението: върнатият обект има точно поисканите ключове и оригиналният не е мутиран.

Ако напишеш \`as any\`, проверката в това доджо ще откаже решението. Cast-ът крие грешен ключ, който после става \`undefined\` в assertion.`,
      `Page objects and builders repeat one job: take a few keys from a larger object and keep their types.

\`K extends keyof T\` limits the keys to real fields. The return type is \`Pick<T, K>\`, not \`any\` and not \`Record<string, unknown>\`.

The runtime part is an ordinary loop. Types are erased at compile time, so the tests check behavior: the result has exactly the requested keys and the source is not mutated.

If you write \`as any\`, this dojo rejects the solution. The cast hides a wrong key that later shows up as \`undefined\` in an assertion.`,
    ),
    hints: [
      text('Създай нов обект. Копирай `obj[key]` за всеки ключ от масива.', 'Create a new object. Copy `obj[key]` for each key in the array.'),
      text('Върнатият тип е `Pick<T, K>`. Не мутирай `obj`.', 'The return type is `Pick<T, K>`. Do not mutate `obj`.'),
    ],
    starter: `export function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
  void obj;
  void keys;
  return {} as Pick<T, K>;
}
`,
    solution: `export function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) result[key] = obj[key];
  return result;
}
`,
    tests: [
      {
        name: 'copies only the requested keys',
        code: `
const source = { a: 1, b: 'x', c: true };
expect(exports.pick(source, ['a', 'c'])).toEqual({ a: 1, c: true });
`,
      },
      {
        name: 'does not mutate the source',
        code: `
const source = { a: 1, b: 'x', c: true };
exports.pick(source, ['a']);
expect(source).toEqual({ a: 1, b: 'x', c: true });
`,
      },
      {
        name: 'key order follows the requested list',
        code: `expect(Object.keys(exports.pick({ a: 1, b: 2, c: 3 }, ['c', 'a']))).toEqual(['c', 'a']);`,
      },
    ],
  },
  {
    id: 'ts-async',
    trackId: 'typescript',
    order: 5,
    xp: 140,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('retry без изгубен await', 'retry without a lost await'),
    lesson: text(
      `Флаки API тест често не е „мрежата“, а helper, който не await-ва. \`retry\` трябва да върне първия успешен резултат и да хвърли последната грешка, ако всички опити паднат.

\`return fn()\` без цикъл минава зелено за щастливия път и лъже за преходния 503. Тестът с брояч на извикванията е по-силен от тест, който само гледа крайната стойност: той доказва, че не пробваш отново след успех и че пробваш повече от веднъж след грешка.

\`attempts\` е броят опити, не броят повторения след първия. При \`attempts === 1\` има точно едно извикване.

Не поглъщай грешката в празен \`catch\`. Ако я изгубиш, assertion-ът става \`undefined\` вместо \`boom\`.`,
      `A flaky API test is often a helper that forgot to await, not "the network". \`retry\` must return the first success and throw the last error if every attempt fails.

\`return fn()\` with no loop stays green on the happy path and lies about a transient 503. A test that counts calls is stronger than one that only looks at the final value: it proves you do not retry after success, and that you do try more than once after a failure.

\`attempts\` is the number of tries, not the number of retries after the first one. \`attempts === 1\` means exactly one call.

Do not swallow the error in an empty \`catch\`. If you drop it, the assertion becomes \`undefined\` instead of \`boom\`.`,
    ),
    hints: [
      text('Цикъл до `attempts`. Вътре: `try { return await fn(); } catch` запазва грешката.', 'Loop up to `attempts`. Inside: `try { return await fn(); } catch` and keep the error.'),
      text('След цикла `throw` на последната грешка. При първи успех върни веднага.', 'After the loop, `throw` the last error. On the first success, return immediately.'),
    ],
    starter: `export async function retry<T>(fn: () => Promise<T>, attempts: number): Promise<T> {
  return fn();
}
`,
    solution: `export async function retry<T>(fn: () => Promise<T>, attempts: number): Promise<T> {
  let last: unknown;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      last = error;
    }
  }
  throw last;
}
`,
    tests: [
      {
        name: 'returns the first success without extra calls',
        code: `
let calls = 0;
const value = await exports.retry(async () => {
  calls += 1;
  return 7;
}, 4);
expect(value).toBe(7);
expect(calls).toBe(1);
`,
      },
      {
        name: 'retries until a later success',
        code: `
let calls = 0;
const value = await exports.retry(async () => {
  calls += 1;
  if (calls < 3) throw new Error('not yet');
  return 'ok';
}, 5);
expect(value).toBe('ok');
expect(calls).toBe(3);
`,
      },
      {
        name: 'throws the last error when every attempt fails',
        code: `
let calls = 0;
await expect(exports.retry(async () => {
  calls += 1;
  throw new Error('boom');
}, 2)).rejects.toThrow('boom');
expect(calls).toBe(2);
`,
      },
    ],
  },
  {
    id: 'ts-modules',
    trackId: 'typescript',
    order: 6,
    xp: 80,
    kind: 'quiz',
    tags: [],
    title: text('Модули и import type', 'Modules and import type'),
    lesson: text(
      `Тестовият пакет гние, когато helper-ите и spec-овете се оплетат. Типът \`User\` трябва да идва с \`import type\`. Той се трие при компилация и не създава runtime цикъл.

Barrel файл \`export * from './user'\` е удобен, докато не стане публичен договор, който не си искал да замразиш, или цикъл между \`pages/index.ts\` и \`fixtures/index.ts\`.

В spec файла остават assertion-ите за историята. В helper-а остават builder-ът, локаторите и \`retry\`. Така един променен текст на бутона не те кара да оправяш 40 копия на един и същ locator.`,
      `A test package rots when helpers and specs tangle. The \`User\` type should arrive through \`import type\`. It is erased at compile time and does not create a runtime cycle.

A barrel file \`export * from './user'\` is convenient until it becomes a public contract you did not mean to freeze, or a cycle between \`pages/index.ts\` and \`fixtures/index.ts\`.

Assertions about the story stay in the spec. The builder, the locators, and \`retry\` stay in the helper. Then a changed button label does not make you patch 40 copies of the same locator.`,
    ),
    hints: [
      text('`import type` не оставя `require` в JavaScript-а.', '`import type` leaves no `require` in the JavaScript.'),
      text('Assertion-ът за конкретното поведение стои в spec-а, не в споделения helper.', 'The assertion for a specific behavior stays in the spec, not in the shared helper.'),
    ],
    questions: [
      {
        prompt: text('Какво прави `import type { User } from "./types"`?', 'What does `import type { User } from "./types"` do?'),
        choices: [
          text('Зарежда runtime стойност `User`.', 'It loads a runtime value `User`.'),
          text('Внася само типа и се изтрива при компилация.', 'It imports only the type and is erased at compile time.'),
          text('Пуска Playwright браузър.', 'It launches a Playwright browser.'),
          text('Превръща файла в JSON модул.', 'It turns the file into a JSON module.'),
        ],
        correctIndex: 1,
        explain: text(
          'Ако типът случайно се ползва като стойност, `isolatedModules` и `verbatimModuleSyntax` ще спрат компилацията. Това е полезно, не досадно.',
          'If you accidentally use the type as a value, `isolatedModules` and `verbatimModuleSyntax` fail the build. That is useful, not fussy.',
        ),
      },
      {
        prompt: text('Кой е реалният риск на barrel файл с `export *`?', 'What is the real risk of a barrel file that uses `export *`?'),
        choices: [
          text('Може да създаде цикъл и публична повърхност, която не си искал да замразиш.', 'It can create a cycle and a public surface you did not mean to freeze.'),
          text('Изключва TypeScript.', 'It disables TypeScript.'),
          text('Mock-ва `fetch` глобално.', 'It mocks `fetch` globally.'),
          text('Забранено е от спецификацията.', 'The specification forbids it.'),
        ],
        correctIndex: 0,
        explain: text(
          'Цикълът се вижда като `undefined` в момента на извикване — тестът пада с „is not a function“, не с ясна грешка за импорт.',
          'The cycle shows up as `undefined` at the call. The test fails with "is not a function", not with a clear import error.',
        ),
      },
      {
        prompt: text('Какво стои в helper модул и какво в spec?', 'What belongs in a helper module, and what belongs in the spec?'),
        choices: [
          text('Builder-и и page object-и в helper-а; assertion-ите за историята остават в spec-а.', 'Builders and page objects live in the helper; assertions about the story stay in the spec.'),
          text('Всичко винаги в един файл.', 'Everything always lives in one file.'),
          text('Пароли и токени в helper-а, commit-нати в git.', 'Passwords and tokens live in the helper and are committed.'),
          text('Locator-ите се пазят само в snapshot.', 'Locators are stored only inside a snapshot.'),
        ],
        correctIndex: 0,
        explain: text(
          'Spec-ът трябва да се чете като сценарий. Детайлът „кой CSS клас“ не е сценарият.',
          'The spec should read as a scenario. The detail "which CSS class" is not the scenario.',
        ),
      },
    ],
  },
  {
    id: 'ts-utility',
    trackId: 'typescript',
    order: 7,
    xp: 130,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Utility types за тестови данни', 'Utility types for test data'),
    lesson: text(
      `\`Partial<T>\` е patch: всяко поле е по избор. \`T & { id: string }\` е обектът плюс задължителен id, без да пренаписваш целия тип.

\`applyPatch\` връща нов обект. Базата не се променя — иначе следващият тест наследява чужд email. В това упражнение \`undefined\` в patch-а **презаписва** полето (така работи object spread). Не го прескачай със специален \`if\`.

\`withId\` прави същото за идентичност: копие плюс \`id\`. Ако entity вече има \`id\`, новият печели. Не мутирай входа.`,
      `\`Partial<T>\` is a patch: every field is optional. \`T & { id: string }\` is the object plus a required id, without rewriting the whole type.

\`applyPatch\` returns a new object. The base does not change — otherwise the next test inherits someone else's email. In this exercise an \`undefined\` field in the patch **overwrites** the property (that is how object spread works). Do not skip it with a special \`if\`.

\`withId\` does the same job for identity: a copy plus \`id\`. If the entity already has an \`id\`, the new one wins. Do not mutate the input.`,
    ),
    hints: [
      text('`{ ...base, ...patch }` е цялото тяло на applyPatch.', '`{ ...base, ...patch }` is the whole body of applyPatch.'),
      text('`withId` е `{ ...entity, id }`. Върни нов обект.', '`withId` is `{ ...entity, id }`. Return a new object.'),
    ],
    starter: `export function applyPatch<T extends object>(base: T, patch: Partial<T>): T {
  void patch;
  return base;
}

export function withId<T extends object>(entity: T, id: string): T & { id: string } {
  void id;
  return entity as T & { id: string };
}
`,
    solution: `export function applyPatch<T extends object>(base: T, patch: Partial<T>): T {
  return { ...base, ...patch };
}

export function withId<T extends object>(entity: T, id: string): T & { id: string } {
  return { ...entity, id };
}
`,
    tests: [
      {
        name: 'patch overrides fields and keeps the rest',
        code: `
const base = { a: 1, b: 2 };
const next = exports.applyPatch(base, { b: 3 });
expect(next).toEqual({ a: 1, b: 3 });
expect(base).toEqual({ a: 1, b: 2 });
`,
      },
      {
        name: 'explicit undefined overwrites',
        code: `
const next = exports.applyPatch({ a: 1, b: 2 }, { b: undefined });
expect(Object.prototype.hasOwnProperty.call(next, 'b')).toBe(true);
expect(next.b).toBeUndefined();
expect(next.a).toBe(1);
`,
      },
      {
        name: 'withId copies and does not mutate',
        code: `
const entity = { email: 'qa@example.com', id: 'old' };
const next = exports.withId(entity, 'new');
expect(next).toEqual({ email: 'qa@example.com', id: 'new' });
expect(entity.id).toBe('old');
`,
      },
    ],
  },
  {
    id: 'ts-strict-bug',
    trackId: 'typescript',
    order: 8,
    xp: 130,
    kind: 'code',
    tags: ['bug'],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Бъг, който strict mode хваща', 'A bug strict mode catches'),
    lesson: text(
      `Стартерът компилира само ако изключиш \`strictNullChecks\`. \`user.first\` е \`string | undefined\`, а \`.trim()\` иска \`string\`. В JavaScript същото хвърля \`TypeError\` върху \`{}\`.

Спецификация за тестовия helper:

- съедини наличните части с един интервал
- изрежи празни и липсващи части
- не хвърляй грешка
- \`{ first: 'Ana', last: 'Ivanova' }\` → \`'Ana Ivanova'\`
- \`{ first: 'Ana' }\` → \`'Ana'\`
- \`{}\` → \`''\`

\`?.\` и \`filter\` са достатъчни. Не слагай \`any\`, за да заглушиш компилатора — това връща бъга в suite-а.`,
      `The starter compiles only if you turn \`strictNullChecks\` off. \`user.first\` is \`string | undefined\`, and \`.trim()\` wants a \`string\`. In JavaScript the same code throws a \`TypeError\` on \`{}\`.

Spec for the test helper:

- join the present parts with a single space
- drop missing and blank parts
- do not throw
- \`{ first: 'Ana', last: 'Ivanova' }\` → \`'Ana Ivanova'\`
- \`{ first: 'Ana' }\` → \`'Ana'\`
- \`{}\` → \`''\`

\`?.\` and \`filter\` are enough. Do not silence the compiler with \`any\` — that puts the bug back into the suite.`,
    ),
    hints: [
      text('Опционалното поле иска `?.` преди `.trim()`.', 'An optional field needs `?.` before `.trim()`.'),
      text('Събери частите в масив, изрежи празните след trim и ги съедини с един интервал.', 'Collect the parts in an array, drop the blank ones after trim, and join with a single space.'),
    ],
    starter: `export function fullName(user: { first?: string; last?: string }): string {
  return user.first.trim() + ' ' + user.last.trim();
}
`,
    solution: `export function fullName(user: { first?: string; last?: string }): string {
  return [user.first, user.last]
    .map((part) => part?.trim() ?? '')
    .filter((part) => part.length > 0)
    .join(' ');
}
`,
    tests: [
      { name: 'both names', code: `expect(exports.fullName({ first: 'Ana', last: 'Ivanova' })).toBe('Ana Ivanova');` },
      { name: 'first only', code: `expect(exports.fullName({ first: 'Ana' })).toBe('Ana');` },
      { name: 'last only', code: `expect(exports.fullName({ last: 'Ivanova' })).toBe('Ivanova');` },
      { name: 'neither', code: `expect(exports.fullName({})).toBe('');` },
      { name: 'blank first is ignored', code: `expect(exports.fullName({ first: '  ', last: 'Lee' })).toBe('Lee');` },
      { name: 'trims both sides', code: `expect(exports.fullName({ first: '  Ana ', last: ' Lee ' })).toBe('Ana Lee');` },
    ],
  },
  {
    id: 'ts-result',
    trackId: 'typescript',
    order: 9,
    xp: 150,
    kind: 'code',
    tags: [],
    requireTypecheck: true,
    forbidAny: true,
    title: text('Discriminated union за резултат', 'A discriminated union for results'),
    lesson: text(
      `API тестът често има два изхода: payload или грешка. Два отделни \`throw\` и \`return\` се четат трудно, когато искаш да провериш и двата пътя без \`try/catch\` навсякъде.

Discriminated union с литерал \`ok: true | false\` дава стесняване:

\`\`\`ts
if (result.ok) result.value
else result.error
\`\`\`

В \`else\` клонът \`value\` не съществува. Това е целият смисъл. \`unwrap\` хвърля \`Error\` с текста на грешката. \`mapResult\` вика функцията само при успех и прокарва грешката без да я докосва.

Не ползвай \`any\`, за да „мине“ \`mapResult\` върху грешка. Ако функцията се викне при \`ok: false\`, скритият брояч в теста ще те хване.`,
      `An API test often has two outcomes: a payload or an error. Separate \`throw\` and \`return\` paths are hard to read when you want both checked without a \`try/catch\` everywhere.

A discriminated union with the literal \`ok: true | false\` narrows:

\`\`\`ts
if (result.ok) result.value
else result.error
\`\`\`

On the \`else\` branch \`value\` does not exist. That is the point. \`unwrap\` throws an \`Error\` with the error text. \`mapResult\` calls the function only on success and passes the error through untouched.

Do not use \`any\` to make \`mapResult\` "work" on an error. If the function runs when \`ok\` is false, a hidden counter in the tests will catch it.`,
    ),
    hints: [
      text('`ok` връща `{ ok: true, value }`. `err` връща `{ ok: false, error }` без value.', '`ok` returns `{ ok: true, value }`. `err` returns `{ ok: false, error }` and no value.'),
      text('`mapResult` при грешка връща същия `{ ok: false, error }` и не вика `fn`.', 'On an error, `mapResult` returns the same `{ ok: false, error }` and does not call `fn`.'),
    ],
    starter: `export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function err(error: string): Result<never> {
  return { ok: false, error };
}

export function unwrap<T>(result: Result<T>): T {
  if (result.ok) return result.value;
  return undefined as T;
}

export function mapResult<T, U>(result: Result<T>, fn: (value: T) => U): Result<U> {
  if (result.ok) return { ok: true, value: fn(result.value) };
  return { ok: true, value: fn(undefined as T) };
}
`,
    solution: `export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function err(error: string): Result<never> {
  return { ok: false, error };
}

export function unwrap<T>(result: Result<T>): T {
  if (result.ok) return result.value;
  throw new Error(result.error);
}

export function mapResult<T, U>(result: Result<T>, fn: (value: T) => U): Result<U> {
  if (!result.ok) return result;
  return { ok: true, value: fn(result.value) };
}
`,
    tests: [
      { name: 'unwraps a success', code: `expect(exports.unwrap(exports.ok('x'))).toBe('x');` },
      {
        name: 'unwrap throws the error text',
        code: `expect(() => exports.unwrap(exports.err('boom'))).toThrow('boom');`,
      },
      {
        name: 'mapResult transforms a success',
        code: `expect(exports.mapResult(exports.ok(2), (n) => n * 3)).toEqual({ ok: true, value: 6 });`,
      },
      {
        name: 'mapResult does not call fn on an error',
        code: `
let calls = 0;
const mapped = exports.mapResult(exports.err('nope'), () => {
  calls += 1;
  return 1;
});
expect(mapped).toEqual({ ok: false, error: 'nope' });
expect(calls).toBe(0);
`,
      },
    ],
  },
];
