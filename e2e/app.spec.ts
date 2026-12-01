import { expect, test } from '@playwright/test';
import { challenges } from '../src/content';

const quiz = challenges.find((challenge) => challenge.id === 'ts-contracts');
if (!quiz || quiz.kind !== 'quiz') throw new Error('Missing ts-contracts quiz');

test('switches language, passes a quiz, and keeps xp', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Доджо');
  await page.getByTestId('lang-en').click();
  await expect(page.getByTestId('nav-leaderboard')).toHaveText('Leaderboard');
  await page.getByTestId('lang-bg').click();
  await page.goto('/#/challenge/ts-contracts');
  for (let index = 0; index < quiz.questions.length; index += 1) {
    await page.getByTestId(`choice-${index}-${quiz.questions[index]!.correctIndex}`).click();
  }
  await page.getByTestId('quiz-submit').click();
  await expect(page.getByTestId('result-banner')).toHaveAttribute('data-status', 'pass');
  await expect(page.getByTestId('xp-value')).not.toHaveText('0 XP');
  await page.reload();
  await expect(page.getByTestId('xp-value')).not.toHaveText('0 XP');
  const stored = await page.evaluate(() => localStorage.getItem('specdojo.progress.v1'));
  expect(stored).toContain('ts-contracts');
  await page.goto('/#/track/typescript');
  await expect(page.getByTestId('challenge-link-ts-contracts')).toHaveAttribute('data-status', 'done');
});

test('practice target accepts a todo and the leaderboard lists a rival', async ({ page }) => {
  await page.goto('/#/practice');
  await page.getByTestId('todo-input').fill('Write a locator');
  await page.getByTestId('todo-add').click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Write a locator' })).toBeVisible();
  await page.goto('/#/leaderboard');
  await expect(page.getByText('Мария Колева')).toBeVisible();
  await expect(page.getByTestId('leader-you')).toBeVisible();
});

test('a TypeScript solution and a locator both go green', async ({ page }) => {
  const fixture = challenges.find((challenge) => challenge.id === 'ts-fixtures');
  const locator = challenges.find((challenge) => challenge.id === 'web-locator-login');
  if (!fixture || fixture.kind !== 'code' || !locator || locator.kind !== 'locator') {
    throw new Error('Missing challenge fixtures');
  }

  await page.goto('/#/challenge/ts-fixtures');
  await page.waitForFunction(() => {
    const monaco = (window as unknown as { monaco?: { editor: { getModels: () => { uri: { path: string }; setValue: (value: string) => void }[] } } }).monaco;
    return Boolean(monaco?.editor.getModels().some((model) => !model.uri.path.includes('globals')));
  });
  await page.evaluate((source) => {
    const monaco = (window as unknown as { monaco: { editor: { getModels: () => { uri: { path: string }; setValue: (value: string) => void }[] } } }).monaco;
    const model = monaco.editor.getModels().find((item) => !item.uri.path.includes('globals'));
    model?.setValue(source);
  }, fixture.solution);
  await page.getByTestId('run-tests').click();
  await expect(page.getByTestId('result-banner')).toHaveAttribute('data-status', 'pass', { timeout: 30_000 });

  await page.goto('/#/challenge/web-locator-login');
  for (const [id, expression] of Object.entries(locator.solution)) {
    await page.getByTestId(`locator-${id}`).fill(expression);
  }
  await page.getByTestId('run-tests').click();
  await expect(page.getByTestId('result-banner')).toHaveAttribute('data-status', 'pass');
});

test('a phone can answer a quiz and type a locator', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/challenge/ts-contracts');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  for (let index = 0; index < quiz.questions.length; index += 1) {
    await page.getByTestId(`choice-${index}-${quiz.questions[index]!.correctIndex}`).click();
  }
  await page.getByTestId('quiz-submit').click();
  await expect(page.getByTestId('result-banner')).toHaveAttribute('data-status', 'pass');
  await expect(page.getByTestId('skill-check')).toBeVisible();

  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/challenge/web-locator-login');
  const locator = challenges.find((challenge) => challenge.id === 'web-locator-login');
  if (!locator || locator.kind !== 'locator') throw new Error('missing locator');
  for (const [id, expression] of Object.entries(locator.solution)) {
    await page.getByTestId(`locator-${id}`).fill(expression);
  }
  await page.getByTestId('run-tests').click();
  await expect(page.getByTestId('result-banner')).toHaveAttribute('data-status', 'pass');
});

test('a phone typechecks the text editor before the hidden tests', async ({ page }) => {
  test.setTimeout(60_000);
  const challenge = challenges.find((item) => item.id === 'ts-strict-bug');
  if (!challenge || challenge.kind !== 'code' || !challenge.requireTypecheck) {
    throw new Error('missing ts-strict-bug');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/challenge/ts-strict-bug');
  const editor = page.getByTestId('mobile-editor');
  await expect(editor).toBeVisible();
  await expect(page.getByText('TypeScript проверката е същата')).toBeVisible();
  await editor.fill(challenge.starter);
  await page.getByTestId('run-tests').click();
  await expect(page.getByTestId('result-banner')).toHaveAttribute('data-status', 'fail', { timeout: 30_000 });
  await expect(page.getByTestId('type-errors')).toBeVisible();
  await expect(page.getByTestId('result-banner')).not.toContainText('both names');

  await editor.fill(challenge.solution);
  await page.getByTestId('run-tests').click();
  await expect(page.getByTestId('result-banner')).toHaveAttribute('data-status', 'pass', { timeout: 30_000 });
  await expect(page.getByText('both names')).toBeVisible();
});

test('profile exports a progress file', async ({ page }) => {
  await page.goto('/#/profile');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('export-progress').click(),
  ]);
  expect(download.suggestedFilename()).toContain('specdojo-progress');
});
