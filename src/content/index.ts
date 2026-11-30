import type { ChallengeMeta } from '../lib/achievements';
import { beyondChallenges } from './trackBeyond';
import { playwrightChallenges } from './trackPlaywright';
import { typescriptChallenges } from './trackTypescript';
import { vitestChallenges } from './trackVitest';
import { webChallenges } from './trackWeb';
import type { Challenge, Track } from './types';

export const tracks: Track[] = [
  {
    id: 'typescript',
    order: 1,
    title: { bg: 'TypeScript за тестери', en: 'TypeScript for testers' },
    summary: {
      bg: 'Типове, union-и, generics и strict mode върху фикстури и договори.',
      en: 'Types, unions, generics, and strict mode on fixtures and contracts.',
    },
  },
  {
    id: 'vitest',
    order: 2,
    title: { bg: 'Vitest', en: 'Vitest' },
    summary: {
      bg: 'Структура, matchers, spies, таймери, coverage и тестове, които убиват мутанти.',
      en: 'Structure, matchers, spies, timers, coverage, and tests that kill mutants.',
    },
  },
  {
    id: 'web',
    order: 3,
    title: { bg: 'Уеб основи за тестове', en: 'Web fundamentals for testing' },
    summary: {
      bg: 'DOM, локатори, HTTP, статус кодове, storage и достъпни имена.',
      en: 'DOM, locators, HTTP, status codes, storage, and accessible names.',
    },
  },
  {
    id: 'playwright',
    order: 4,
    title: { bg: 'Playwright', en: 'Playwright' },
    summary: {
      bg: 'Локатори, auto-wait, fixtures, POM, route, trace и flaky модели.',
      en: 'Locators, auto-wait, fixtures, POM, route, trace, and flaky patterns.',
    },
  },
  {
    id: 'beyond',
    order: 5,
    title: { bg: 'Отвъд пирамидата', en: 'Beyond the pyramid' },
    summary: {
      bg: 'Контракти, visual, axe, CI, граници и rubric за LLM.',
      en: 'Contracts, visual checks, axe, CI, boundaries, and an LLM rubric.',
    },
  },
];

export const challenges: Challenge[] = [
  ...typescriptChallenges,
  ...vitestChallenges,
  ...webChallenges,
  ...playwrightChallenges,
  ...beyondChallenges,
];

export function challengeById(id: string): Challenge | undefined {
  return challenges.find((challenge) => challenge.id === id);
}

export function challengesInTrack(trackId: string): Challenge[] {
  return challenges.filter((challenge) => challenge.trackId === trackId).sort((a, b) => a.order - b.order);
}

export function toMeta(challenge: Challenge): ChallengeMeta {
  return { id: challenge.id, trackId: challenge.trackId, kind: challenge.kind, tags: challenge.tags };
}

export const catalog: ChallengeMeta[] = challenges.map(toMeta);

export function nextChallengeId(completed: Record<string, unknown>): string | undefined {
  return challenges.find((challenge) => !completed[challenge.id])?.id;
}

export function sprintPool(): Challenge[] {
  return challenges.filter((challenge) => challenge.sprintSeconds);
}
