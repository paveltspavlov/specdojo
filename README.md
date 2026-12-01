# SpecDojo

Live: [https://paveltspavlov.github.io/specdojo/](https://paveltspavlov.github.io/specdojo/)

A bilingual campaign for a senior QA engineer who already ships tests and wants sharper TypeScript and Playwright, with Vitest and web fundamentals as side quests.

The home screen is a character sheet: tester class (Scout, Arcanist, or Warden), level, HP, XP, and rank. Tracks are rooms in a dungeon. Passing a challenge is a d20 skill check. A natural 20 is a critical hit (bonus XP and the `lucky-d20` treasure). A natural 1 is a fumble (HP drops, the challenge still counts). Achievements also drop named treasures. The dice never gate the lesson.

Lessons stay short and the checks stay strict: quizzes, ordering, locators against a live DOM frame, and TypeScript you write in an editor. On a phone the editor is a 16px text field so the keyboard does not fight Monaco; typecheck runs on desktop, and the hidden behavior checks run either way. Progress, streaks, ranks, and treasures stay in `localStorage`. There is no account and no paid service.

The interface defaults to Bulgarian. Code, locators, and technical terms stay in English. Use the БГ / EN toggle in the header.

## Run locally

Requires Node.js 22+.

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4731](http://127.0.0.1:4731).

```bash
npm test           # Vitest: scoring, achievements, expect, locators, every challenge solution
npm run test:e2e   # Playwright against the app
npm run build      # typecheck + static build
```

The first e2e run needs browsers: `npx playwright install chromium`.

CI is `.github/workflows/ci.yml`: unit tests, a production build, then Playwright with `npx playwright install --with-deps`. A push to `main` deploys that build to GitHub Pages at [https://paveltspavlov.github.io/specdojo/](https://paveltspavlov.github.io/specdojo/). The production `base` is `/specdojo/`; `npm run dev` still serves `/`.

Pages has to be switched on once: repository **Settings → Pages → Build and deployment → Source: GitHub Actions**. The workflow cannot change that setting. After it is on, re-run the failed `deploy` job.

## Tracks

| Track | Role | What it trains |
| --- | --- | --- |
| The Type Crypt | Main campaign | Contracts, fixtures, narrowing, generics, async, modules, utility types, strict nulls, discriminated unions, type predicates, branded ids, sealed copies, `await` plus narrowing, `satisfies` |
| The Vitest Catacombs | Side quest | Structure, matchers, spies, fake timers, snapshots, `test.each`, coverage, async bugs, error paths |
| The Web Ruins | Side quest | DOM, locator strategy, brittle CSS, HTTP, status codes, storage, accessible names |
| The Playwright Keep | Main campaign | Locators, auto-wait, actions, web-first assertions, chained locators, dialogs, frames, fixtures, a thin page object, API assertions, `page.route`, traces, parallelism, flakes |
| Beyond the Veil | Side quest | Payload contracts, visual checks, axe, GitHub Actions order, boundary cases, an LLM rubric |

The extra TypeScript and Playwright rooms live in `src/content/campaignExtra.ts`. Quest flavor is in `src/content/quests.ts`. Counts are asserted by `tests/content.test.ts` (at least 12 TypeScript and 12 Playwright challenges).

## How a challenge is graded

- **quiz** — every question must match `correctIndex`.
- **order** — the ids must match `correctOrder`.
- **locator** — your `page.getByRole(...)` string is parsed and run against the fixture DOM. It must hit the same elements as the hidden target, and it must use an allowed strategy.
- **code** — When `requireTypecheck` is set, the in-browser TypeScript worker checks the source before the hidden tests run. A type error stops the run and lists the diagnostics. On a wide screen that source lives in Monaco. Below 760px it is a 16px text field, checked with the same worker, extra libs, and compiler options, so the phone keyboard can edit it. TypeScript is then transpiled to CommonJS and the hidden tests call `exports.yourFunction` with a small `expect`.
- **author** — you write `test` / `expect` / `vi` (already in scope, do not import them). The suite must pass the real code and fail every mutant.
- **pom** — each function returns a locator string. The same locator engine grades it.

`test`, `expect`, and `vi` in author challenges mirror the Vitest surface used in the lessons (`test.each`, `toThrow`, `vi.fn`, `vi.useFakeTimers`, `vi.advanceTimersByTime`). They are not the full Vitest runtime.

Playwright itself does not launch inside the editor. Locator, ordering, and code-review challenges stand in for the parts that need a browser, and the practice target at `/#/practice` is a real login + todos + table you can click.

## Add a challenge

1. Add an object to the track file in `src/content/` (`trackTypescript.ts`, `trackVitest.ts`, `trackWeb.ts`, `trackPlaywright.ts`, or `trackBeyond.ts`).
2. Give it a unique `id`, the next `order`, `xp`, Bulgarian and English `title`, `lesson`, and `hints`.
3. Include a `solution` the automatic check can prove, and a `starter` that does **not** pass.
4. Run `npm test`. `tests/content.test.ts` fails if the solution is wrong or the starter is already green.

Minimal quiz shape:

```ts
{
  id: 'web-example',
  trackId: 'web',
  order: 10,
  xp: 80,
  kind: 'quiz',
  tags: [],
  title: text('Заглавие', 'Title'),
  lesson: text('Урок.', 'Lesson.'),
  hints: [text('Подсказка.', 'Hint.')],
  questions: [
    {
      prompt: text('Въпрос?', 'Question?'),
      choices: [text('А', 'A'), text('Б', 'B')],
      correctIndex: 1,
      explain: text('Защо.', 'Why.'),
    },
  ],
}
```

`text(bg, en)` is exported from `src/content/types.ts`. Tracks are registered by importing the array in `src/content/index.ts`.

## Progress

The save key is still `specdojo.progress.v1`. The object inside is version 2 (class, HP, loot, last roll). A version 1 save loads in place: XP, completions, hints, achievements, and history stay, the class starts as Scout until you pick one, HP fills to the level maximum, and each existing achievement adds its treasure. Profile → export writes `specdojo-progress.json`. Import replaces the current save. Hints lower the first-completion reward (15 XP, then 30, and so on) and never drop XP you already earned. Replays do not grant the reward again. A sprint bonus is +25% if you finish inside `sprintSeconds`. A skill-check bonus is added only on the first completion.

Ranks, the streak, dice, and badges are pure functions in `src/lib/scoring.ts`, `src/lib/dice.ts`, `src/lib/progress.ts`, and `src/lib/achievements.ts`. The leaderboard mixes your local score with seeded rivals in `src/lib/rivals.ts`, so a later multi-user API only has to replace that list.

## License

MIT.
