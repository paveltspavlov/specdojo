export const HINT_STEP = 15;
export const ACHIEVEMENT_XP = 30;

export type Rank = {
  id: string;
  min: number;
  title: { bg: string; en: string };
};

export const RANKS: Rank[] = [
  { id: 'explorer', min: 0, title: { bg: 'Изследовател', en: 'Explorer' } },
  { id: 'apprentice', min: 250, title: { bg: 'Чирак в автоматизацията', en: 'Automation Apprentice' } },
  { id: 'engineer', min: 800, title: { bg: 'Инженер по тестове', en: 'Test Engineer' } },
  { id: 'sdet', min: 1500, title: { bg: 'SDET', en: 'SDET' } },
  { id: 'senior', min: 2300, title: { bg: 'Старши SDET', en: 'Senior SDET' } },
  { id: 'staff', min: 3200, title: { bg: 'Staff SDET', en: 'Staff SDET' } },
  { id: 'architect', min: 4200, title: { bg: 'Архитект на качеството', en: 'Quality Architect' } },
  { id: 'distinguished', min: 5100, title: { bg: 'Distinguished', en: 'Distinguished' } },
];

export function hintPenalty(hintsUsed: number): number {
  let total = 0;
  for (let index = 1; index <= hintsUsed; index += 1) total += HINT_STEP * index;
  return total;
}

export function nextHintCost(hintsUsed: number): number {
  return HINT_STEP * (hintsUsed + 1);
}

export function xpForCompletion(
  base: number,
  hintsUsed: number,
  sprint: boolean,
  elapsedMs: number,
  sprintSeconds?: number,
): { xp: number; sprintBonus: boolean } {
  const sprintBonus = Boolean(sprint && sprintSeconds && elapsedMs <= sprintSeconds * 1000);
  const xp = Math.max(20, base - hintPenalty(hintsUsed)) + (sprintBonus ? Math.round(base * 0.25) : 0);
  return { xp, sprintBonus };
}

export function rankFor(xp: number): { current: Rank; next: Rank | null; ratio: number } {
  let current = RANKS[0] as Rank;
  for (const rank of RANKS) {
    if (xp >= rank.min) current = rank;
  }
  const next = RANKS.find((rank) => rank.min > xp) ?? null;
  const ratio = next ? (xp - current.min) / (next.min - current.min) : 1;
  return { current, next, ratio: Math.max(0, Math.min(1, ratio)) };
}

export function todayISO(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDate(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
  date.setDate(date.getDate() + days);
  return todayISO(date);
}

export function nextStreak(
  streak: { count: number; lastDate: string | null },
  today: string,
): { count: number; lastDate: string } {
  if (streak.lastDate === today) return { count: Math.max(streak.count, 1), lastDate: today };
  if (streak.lastDate && shiftDate(streak.lastDate, 1) === today) {
    return { count: streak.count + 1, lastDate: today };
  }
  return { count: 1, lastDate: today };
}

export function dailySprintId(isoDate: string, ids: string[]): string {
  if (!ids.length) return '';
  let hash = 2166136261;
  for (const char of isoDate) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return ids[Math.abs(hash) % ids.length] ?? ids[0] ?? '';
}

export function shuffleWithSeed<T>(items: readonly T[], seed: string): T[] {
  const copy = [...items];
  let state = 2166136261;
  for (const char of seed) {
    state ^= char.charCodeAt(0);
    state = Math.imul(state, 16777619);
  }
  for (let index = copy.length - 1; index > 0; index -= 1) {
    state = Math.imul(state, 1664525) + 1013904223;
    const swap = Math.abs(state) % (index + 1);
    const current = copy[index]!;
    copy[index] = copy[swap]!;
    copy[swap] = current;
  }
  return copy;
}

export function formatClock(ms: number): string {
  const safe = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
