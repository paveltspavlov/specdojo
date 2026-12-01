import type { ChallengeMeta } from '../lib/achievements';
import { campaignPlaywright, campaignTypescript } from './campaignExtra';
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
    title: { bg: 'Криптата на типовете', en: 'The Type Crypt' },
    summary: {
      bg: 'Главна кампания. Типове, narrowing, generics, async и договори за фикстури.',
      en: 'Main campaign. Types, narrowing, generics, async, and fixture contracts.',
    },
  },
  {
    id: 'vitest',
    order: 2,
    title: { bg: 'Катакомбите Vitest', en: 'The Vitest Catacombs' },
    summary: {
      bg: 'Страничен квест. Matchers, spies, таймери и мутанти.',
      en: 'Side quest. Matchers, spies, timers, and mutants.',
    },
  },
  {
    id: 'web',
    order: 3,
    title: { bg: 'Руините на мрежата', en: 'The Web Ruins' },
    summary: {
      bg: 'Страничен квест. DOM, HTTP, storage и достъпни имена.',
      en: 'Side quest. DOM, HTTP, storage, and accessible names.',
    },
  },
  {
    id: 'playwright',
    order: 4,
    title: { bg: 'Крепостта Playwright', en: 'The Playwright Keep' },
    summary: {
      bg: 'Главна кампания. Локатори, действия, assertions, fixtures, route и trace.',
      en: 'Main campaign. Locators, actions, assertions, fixtures, route, and trace.',
    },
  },
  {
    id: 'beyond',
    order: 5,
    title: { bg: 'Отвъд воала', en: 'Beyond the Veil' },
    summary: {
      bg: 'Страничен квест. Контракти, visual, axe, CI и rubric за LLM.',
      en: 'Side quest. Contracts, visual checks, axe, CI, and an LLM rubric.',
    },
  },
];

export const challenges: Challenge[] = [
  ...typescriptChallenges,
  ...campaignTypescript,
  ...vitestChallenges,
  ...webChallenges,
  ...playwrightChallenges,
  ...campaignPlaywright,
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
