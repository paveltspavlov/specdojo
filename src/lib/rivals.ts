import type { Localized } from '../content/types';

export type Rival = {
  id: string;
  name: string;
  city: Localized;
  xp: number;
  streak: number;
};

export const RIVALS: Rival[] = [
  { id: 'frank', name: 'Flaky Frank', city: { bg: 'Бот · нестабилен', en: 'Bot · flaky' }, xp: 180, streak: 1 },
  { id: 'ghost', name: 'CI Ghost', city: { bg: 'Бот · нощен pipeline', en: 'Bot · night pipeline' }, xp: 860, streak: 21 },
  { id: 'maria', name: 'Мария Колева', city: { bg: 'София · бот', en: 'Sofia · bot' }, xp: 1680, streak: 9 },
  { id: 'georgi', name: 'Георги Петров', city: { bg: 'Пловдив · бот', en: 'Plovdiv · bot' }, xp: 2460, streak: 4 },
  { id: 'nia', name: 'Nia Okonkwo', city: { bg: 'Бот · axe', en: 'Bot · axe' }, xp: 3600, streak: 14 },
];
