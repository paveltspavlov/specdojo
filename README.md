# SpecDojo

Live: [https://paveltspavlov.github.io/specdojo/](https://paveltspavlov.github.io/specdojo/)

A bilingual dojo for a senior QA engineer who already ships tests and wants sharper TypeScript, Vitest, Playwright, and web-testing judgment.

Lessons stay short. Each challenge is checked in the browser: quizzes, ordering, locators against a live DOM frame, and TypeScript you write in Monaco. Hidden checks run in a web worker. Progress, streaks, ranks, and badges stay in `localStorage`. There is no account and no paid service.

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

| Track | What it trains |
| --- | --- |
| TypeScript for testers | Contracts, fixtures, narrowing, generics, async, modules, utility types, strict nulls, discriminated unions |
| Vitest | Structure, matchers, spies, fake timers, snapshots, `test.each`, coverage, async bugs, error paths |
| Web fundamentals | DOM, locator strategy, brittle CSS, HTTP, status codes, storage, accessible names |
| Playwright | Locators, auto-wait, fixtures, a thin page object, API assertions, `page.route`, traces, parallelism, flakes |
| Beyond | Payload contracts, visual checks, axe, GitHub Actions order, boundary cases, an LLM rubric |

Content lives in `src/content/track*.ts`. Counts are asserted by `tests/content.test.ts`.

## How a challenge is graded

- **quiz** — every question must match `correctIndex`.
- **order** — the ids must match `correctOrder`.
- **locator** — your `page.getByRole(...)` string is parsed and run against the fixture DOM. It must hit the same elements as the hidden target, and it must use an allowed strategy.
- **code** — Monaco typechecks when `requireTypecheck` is set. TypeScript is transpiled to CommonJS and the hidden tests call `exports.yourFunction` with a small `expect`.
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

The save key is `specdojo.progress.v1`. Profile → export writes `specdojo-progress.json`. Import replaces the current save. Hints lower the first-completion reward (15 XP, then 30, and so on) and never drop XP you already earned. Replays do not grant the reward again. A sprint bonus is +25% if you finish inside `sprintSeconds`.

Ranks, the streak, and badges are pure functions in `src/lib/scoring.ts`, `src/lib/progress.ts`, and `src/lib/achievements.ts`. The leaderboard mixes your local score with seeded rivals in `src/lib/rivals.ts`, so a later multi-user API only has to replace that list.

## License

MIT.
