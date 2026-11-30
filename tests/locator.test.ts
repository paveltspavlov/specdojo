import { describe, expect, it } from 'vitest';
import { gradeLocators } from '../src/lib/locatorEngine';
import { gradePom } from '../src/lib/gradePom';
import { playwrightChallenges } from '../src/content/trackPlaywright';
import { webChallenges } from '../src/content/trackWeb';

describe('locator engine', () => {
  it('accepts a role locator and rejects a css shortcut when role is required', () => {
    const task = webChallenges.find((challenge) => challenge.id === 'web-locator-login');
    if (!task || task.kind !== 'locator') throw new Error('missing fixture');
    const pass = gradeLocators(task.html, task.tasks, task.solution);
    expect(pass.ok, JSON.stringify(pass.cases)).toBe(true);
    const fail = gradeLocators(task.html, task.tasks, {
      ...task.solution,
      'sign-in': "page.locator('[data-testid=login-submit]')",
    });
    expect(fail.ok).toBe(false);
    expect(fail.cases.find((item) => item.name === 'sign-in')?.message).toContain('strategy:css');
  });

  it('grades the table, the accessible names, and the page object', () => {
    for (const id of ['web-locator-table', 'web-a11y-locator', 'pw-locators']) {
      const challenge = [...webChallenges, ...playwrightChallenges].find((item) => item.id === id);
      if (!challenge || challenge.kind !== 'locator') throw new Error(id);
      const result = gradeLocators(challenge.html, challenge.tasks, challenge.solution);
      expect(result.ok, `${id} ${JSON.stringify(result.cases)}`).toBe(true);
    }
    const pom = playwrightChallenges.find((challenge) => challenge.id === 'pw-pom');
    if (!pom || pom.kind !== 'pom') throw new Error('pom');
    const empty = gradePom(pom.starter, pom.html, pom.methods);
    expect(empty.ok).toBe(false);
  });

  it('parses a regex name and nth', () => {
    const challenge = webChallenges.find((item) => item.id === 'web-locator-login');
    if (!challenge || challenge.kind !== 'locator') throw new Error('login');
    const result = gradeLocators(challenge.html, [challenge.tasks[2]!], {
      'sign-in': "page.getByRole('button', { name: /sign in/i })",
    });
    expect(result.ok, JSON.stringify(result)).toBe(true);
  });
});
