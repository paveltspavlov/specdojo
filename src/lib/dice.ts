export type TesterClass = 'scout' | 'arcanist' | 'warden';

export const TESTER_CLASSES: TesterClass[] = ['scout', 'arcanist', 'warden'];

export type SkillCheck = {
  roll: number;
  modifier: number;
  total: number;
  dc: number;
  crit: boolean;
  fumble: boolean;
  success: boolean;
  bonusXp: number;
};

export function levelFor(xp: number): number {
  return Math.min(20, 1 + Math.floor(Math.max(0, xp) / 350));
}

export function maxHpFor(level: number): number {
  return 12 + (Math.max(1, level) - 1) * 5;
}

export function classModifier(klass: TesterClass, trackId: string): number {
  if (klass === 'arcanist' && trackId === 'typescript') return 3;
  if (klass === 'scout' && (trackId === 'playwright' || trackId === 'web')) return 3;
  if (klass === 'warden' && (trackId === 'vitest' || trackId === 'beyond')) return 3;
  return 1;
}

export function dcForKind(kind: string): number {
  if (kind === 'author' || kind === 'code') return 14;
  if (kind === 'pom' || kind === 'locator') return 12;
  return 11;
}

export function resolveSkillCheck(input: { roll: number; modifier: number; dc: number }): SkillCheck {
  const roll = Math.max(1, Math.min(20, Math.floor(input.roll)));
  const crit = roll === 20;
  const fumble = roll === 1;
  const total = roll + input.modifier;
  const success = crit || (!fumble && total >= input.dc);
  const bonusXp = crit ? 40 : success && roll >= 15 ? 15 : 0;
  return { roll, modifier: input.modifier, total, dc: input.dc, crit, fumble, success, bonusXp };
}

export function rollD20(): number {
  return 1 + Math.floor(Math.random() * 20);
}

export function nextHp(current: number, maxHp: number, check: SkillCheck): number {
  if (check.crit) return maxHp;
  if (check.fumble) return Math.max(1, current - 2);
  if (check.success) return Math.min(maxHp, current + 3);
  return current;
}

export function treasureForAchievement(id: string): string | null {
  const table: Record<string, string> = {
    'first-green': 'green-sigil',
    'locator-ninja': 'shadow-compass',
    'flake-hunter': 'calm-bell',
    'track-typescript': 'arcane-folio',
    'track-playwright': 'glass-dagger',
    'full-suite': 'crown-of-the-suite',
    'speedrunner': 'swift-boots',
    'streak-7': 'seven-candles',
  };
  return table[id] ?? null;
}

export const CRIT_TREASURE = 'lucky-d20';
