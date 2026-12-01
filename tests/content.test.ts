import { describe, expect, it } from 'vitest';
import { challenges, challengesInTrack, tracks } from '../src/content';
import { gradePom } from '../src/lib/gradePom';
import { gradeLocators } from '../src/lib/locatorEngine';
import { usesExplicitAny } from '../src/lib/module';
import { runAuthor, runHidden } from '../src/lib/runChecks';
import { transpileTs } from '../src/lib/transpile';

const minimums: Record<string, number> = {
  typescript: 12,
  vitest: 8,
  web: 8,
  playwright: 12,
  beyond: 5,
};

describe('curriculum shape', () => {
  it('has unique ids and enough challenges in each track', () => {
    const ids = new Set<string>();
    for (const challenge of challenges) {
      expect(ids.has(challenge.id), challenge.id).toBe(false);
      ids.add(challenge.id);
      expect(challenge.title.bg.length).toBeGreaterThan(0);
      expect(challenge.title.en.length).toBeGreaterThan(0);
      expect(challenge.lesson.bg.length).toBeGreaterThan(40);
      expect(challenge.lesson.en.length).toBeGreaterThan(40);
      expect(challenge.hints.length).toBeGreaterThan(0);
    }
    for (const track of tracks) {
      const items = challengesInTrack(track.id);
      expect(items.length).toBeGreaterThanOrEqual(minimums[track.id] ?? 1);
      items.forEach((challenge, index) => expect(challenge.order).toBe(index + 1));
    }
  });

  it('keeps quiz answers and order keys inside the challenge', () => {
    for (const challenge of challenges) {
      if (challenge.kind === 'quiz') {
        for (const question of challenge.questions) {
          expect(question.correctIndex).toBeGreaterThanOrEqual(0);
          expect(question.correctIndex).toBeLessThan(question.choices.length);
        }
      }
      if (challenge.kind === 'order') {
        expect([...challenge.correctOrder].sort()).toEqual(challenge.steps.map((step) => step.id).sort());
      }
    }
  });
});

describe('hidden solutions', () => {
  const coded = challenges.filter((challenge) => challenge.kind === 'code');
  for (const challenge of coded) {
    if (challenge.kind !== 'code') continue;
    it(`${challenge.id} solution passes and the starter does not`, async () => {
      if (challenge.forbidAny) expect(usesExplicitAny(challenge.solution)).toBe(false);
      const solved = await runHidden(transpileTs(challenge.solution), challenge.tests);
      expect(solved.ok, JSON.stringify(solved, null, 2)).toBe(true);
      const starter = await runHidden(transpileTs(challenge.starter), challenge.tests);
      expect(starter.ok, 'starter should fail').toBe(false);
    });
  }
});

describe('authored solutions', () => {
  const authored = challenges.filter((challenge) => challenge.kind === 'author');
  for (const challenge of authored) {
    if (challenge.kind !== 'author') continue;
    it(`${challenge.id} kills every mutant and the starter does not`, async () => {
      const solved = await runAuthor({
        userJs: transpileTs(challenge.solution),
        sut: challenge.sut,
        mutants: challenge.mutants,
        minTests: challenge.minTests,
        requireSpy: challenge.requireSpy,
        requireFakeTimers: challenge.requireFakeTimers,
        minEachCases: challenge.minEachCases,
      });
      expect(solved.ok, JSON.stringify(solved, null, 2)).toBe(true);
      const starter = await runAuthor({
        userJs: transpileTs(challenge.starter),
        sut: challenge.sut,
        mutants: challenge.mutants,
        minTests: challenge.minTests,
        requireSpy: challenge.requireSpy,
        requireFakeTimers: challenge.requireFakeTimers,
        minEachCases: challenge.minEachCases,
      });
      expect(starter.ok).toBe(false);
    });
  }
});

describe('locator and pom solutions', () => {
  for (const challenge of challenges) {
    if (challenge.kind === 'locator') {
      it(`${challenge.id} locators hit the intended elements`, () => {
        const result = gradeLocators(challenge.html, challenge.tasks, challenge.solution);
        expect(result.ok, JSON.stringify(result.cases)).toBe(true);
      });
    }
    if (challenge.kind === 'pom') {
      it(`${challenge.id} page object returns working locators`, () => {
        const result = gradePom(transpileTs(challenge.solution), challenge.html, challenge.methods);
        expect(result.ok, JSON.stringify(result.cases, null, 2)).toBe(true);
        expect(gradePom(transpileTs(challenge.starter), challenge.html, challenge.methods).ok).toBe(false);
      });
    }
  }
});
