import { pendingAchievements, type ChallengeMeta, type CompletionRecord } from './achievements';
import {
  CRIT_TREASURE,
  levelFor,
  maxHpFor,
  nextHp,
  treasureForAchievement,
  type SkillCheck,
  type TesterClass,
} from './dice';
import { ACHIEVEMENT_XP, nextStreak, xpForCompletion } from './scoring';

export const STORAGE_KEY = 'specdojo.progress.v1';
export const HISTORY_LIMIT = 200;

export type Locale = 'bg' | 'en';

export type HistoryEntry = {
  challengeId: string;
  xp: number;
  durationMs: number;
  at: string;
  sprint: boolean;
};

export type RollRecord = {
  challengeId: string;
  roll: number;
  total: number;
  crit: boolean;
  fumble: boolean;
  at: string;
};

export type Progress = {
  version: 2;
  name: string;
  locale: Locale;
  xp: number;
  klass: TesterClass;
  klassChosen: boolean;
  hp: number;
  loot: string[];
  lastRoll: RollRecord | null;
  streak: { count: number; lastDate: string | null };
  completions: Record<string, CompletionRecord>;
  hintsRevealed: Record<string, number>;
  achievements: Record<string, string>;
  history: HistoryEntry[];
  personalBests: Record<string, number>;
};

export function freshProgress(): Progress {
  return {
    version: 2,
    name: 'Pavel',
    locale: 'bg',
    xp: 0,
    klass: 'scout',
    klassChosen: false,
    hp: maxHpFor(1),
    loot: [],
    lastRoll: null,
    streak: { count: 0, lastDate: null },
    completions: {},
    hintsRevealed: {},
    achievements: {},
    history: [],
    personalBests: {},
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function parseProgress(value: unknown): Progress | null {
  if (!isRecord(value) || (value.version !== 1 && value.version !== 2)) return null;
  if (typeof value.name !== 'string' || typeof value.xp !== 'number') return null;
  if (value.locale !== 'bg' && value.locale !== 'en') return null;
  const streak = isRecord(value.streak) ? value.streak : {};
  const lastDate = typeof streak.lastDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(streak.lastDate) ? streak.lastDate : null;
  const completions: Progress['completions'] = {};
  if (isRecord(value.completions)) {
    for (const [key, raw] of Object.entries(value.completions)) {
      if (!isRecord(raw) || typeof raw.xpAwarded !== 'number' || typeof raw.completedAt !== 'string') continue;
      completions[key] = {
        xpAwarded: raw.xpAwarded,
        hintsUsed: typeof raw.hintsUsed === 'number' ? raw.hintsUsed : 0,
        durationMs: typeof raw.durationMs === 'number' ? raw.durationMs : 0,
        completedAt: raw.completedAt,
        sprintBonus: Boolean(raw.sprintBonus),
      };
    }
  }
  const hintsRevealed: Record<string, number> = {};
  if (isRecord(value.hintsRevealed)) {
    for (const [key, raw] of Object.entries(value.hintsRevealed)) {
      if (typeof raw === 'number' && raw > 0) hintsRevealed[key] = Math.floor(raw);
    }
  }
  const achievements: Record<string, string> = {};
  if (isRecord(value.achievements)) {
    for (const [key, raw] of Object.entries(value.achievements)) {
      if (typeof raw === 'string') achievements[key] = raw;
    }
  }
  const history: HistoryEntry[] = [];
  if (Array.isArray(value.history)) {
    for (const raw of value.history) {
      if (!isRecord(raw) || typeof raw.challengeId !== 'string' || typeof raw.at !== 'string') continue;
      history.push({
        challengeId: raw.challengeId,
        xp: typeof raw.xp === 'number' ? raw.xp : 0,
        durationMs: typeof raw.durationMs === 'number' ? raw.durationMs : 0,
        at: raw.at,
        sprint: Boolean(raw.sprint),
      });
    }
  }
  const personalBests: Record<string, number> = {};
  if (isRecord(value.personalBests)) {
    for (const [key, raw] of Object.entries(value.personalBests)) {
      if (typeof raw === 'number') personalBests[key] = raw;
    }
  }
  const xp = Math.max(0, Math.floor(value.xp));
  const klass: TesterClass =
    value.klass === 'arcanist' || value.klass === 'warden' || value.klass === 'scout' ? value.klass : 'scout';
  const loot = new Set<string>();
  if (Array.isArray(value.loot)) {
    for (const item of value.loot) if (typeof item === 'string') loot.add(item);
  }
  for (const id of Object.keys(achievements)) {
    const treasure = treasureForAchievement(id);
    if (treasure) loot.add(treasure);
  }
  const maxHp = maxHpFor(levelFor(xp));
  const hp = typeof value.hp === 'number' ? Math.max(1, Math.min(maxHp, Math.floor(value.hp))) : maxHp;
  let lastRoll: RollRecord | null = null;
  if (isRecord(value.lastRoll) && typeof value.lastRoll.challengeId === 'string' && typeof value.lastRoll.at === 'string') {
    lastRoll = {
      challengeId: value.lastRoll.challengeId,
      roll: typeof value.lastRoll.roll === 'number' ? value.lastRoll.roll : 1,
      total: typeof value.lastRoll.total === 'number' ? value.lastRoll.total : 1,
      crit: Boolean(value.lastRoll.crit),
      fumble: Boolean(value.lastRoll.fumble),
      at: value.lastRoll.at,
    };
  }
  return {
    version: 2,
    name: value.name.trim().slice(0, 40) || 'Pavel',
    locale: value.locale,
    xp,
    klass,
    klassChosen: value.version === 2 ? Boolean(value.klassChosen) : false,
    hp,
    loot: [...loot],
    lastRoll,
    streak: {
      count: Math.max(0, Math.floor(typeof streak.count === 'number' ? streak.count : 0)),
      lastDate,
    },
    completions,
    hintsRevealed,
    achievements,
    history: history.slice(-HISTORY_LIMIT),
    personalBests,
  };
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshProgress();
    return parseProgress(JSON.parse(raw)) ?? freshProgress();
  } catch {
    return freshProgress();
  }
}

export function saveProgress(progress: Progress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function applyCompletion(
  progress: Progress,
  challenge: { id: string; xp: number; sprintSeconds?: number; trackId?: string },
  input: { hintsUsed: number; durationMs: number; sprint: boolean; today: string; now?: string; check?: SkillCheck },
  catalog: ChallengeMeta[],
): { progress: Progress; xpGained: number; unlocked: string[]; check: SkillCheck | null } {
  const already = progress.completions[challenge.id];
  const award = xpForCompletion(
    challenge.xp,
    input.hintsUsed,
    input.sprint,
    input.durationMs,
    challenge.sprintSeconds,
  );
  const now = input.now ?? new Date().toISOString();
  const check = input.check ?? null;
  const next: Progress = {
    ...progress,
    loot: [...progress.loot],
    streak: nextStreak(progress.streak, input.today),
    completions: { ...progress.completions },
    history: [...progress.history],
    personalBests: { ...progress.personalBests },
    achievements: { ...progress.achievements },
    hintsRevealed: { ...progress.hintsRevealed },
    lastRoll: check
      ? { challengeId: challenge.id, roll: check.roll, total: check.total, crit: check.crit, fumble: check.fumble, at: now }
      : progress.lastRoll,
  };
  let xpGained = 0;
  if (!already) {
    const bonus = check?.bonusXp ?? 0;
    xpGained = award.xp + bonus;
    next.xp += award.xp + bonus;
    next.completions[challenge.id] = {
      xpAwarded: award.xp,
      hintsUsed: input.hintsUsed,
      durationMs: input.durationMs,
      completedAt: now,
      sprintBonus: award.sprintBonus,
    };
  }
  if (input.sprint && award.sprintBonus) {
    const previous = next.personalBests[challenge.id];
    if (previous == null || input.durationMs < previous) next.personalBests[challenge.id] = input.durationMs;
  }
  next.history.push({
    challengeId: challenge.id,
    xp: already ? 0 : award.xp + (check?.bonusXp ?? 0),
    durationMs: input.durationMs,
    at: now,
    sprint: Boolean(input.sprint && award.sprintBonus),
  });
  if (next.history.length > HISTORY_LIMIT) next.history = next.history.slice(-HISTORY_LIMIT);

  const unlocked: string[] = [];
  for (let pass = 0; pass < 4; pass += 1) {
    const fresh = pendingAchievements(next, catalog);
    if (!fresh.length) break;
    for (const id of fresh) next.achievements[id] = now;
    const bonus = fresh.length * ACHIEVEMENT_XP;
    next.xp += bonus;
    xpGained += bonus;
    unlocked.push(...fresh);
    for (const id of fresh) {
      const treasure = treasureForAchievement(id);
      if (treasure && !next.loot.includes(treasure)) next.loot.push(treasure);
    }
  }
  if (check?.crit && !next.loot.includes(CRIT_TREASURE)) next.loot.push(CRIT_TREASURE);
  const maxHp = maxHpFor(levelFor(next.xp));
  next.hp = check ? nextHp(progress.hp, maxHp, check) : Math.min(maxHp, Math.max(1, next.hp));
  return { progress: next, xpGained, unlocked, check };
}

export function revealHint(progress: Progress, challengeId: string, available: number): Progress {
  const used = progress.hintsRevealed[challengeId] ?? 0;
  if (used >= available) return progress;
  return {
    ...progress,
    hintsRevealed: { ...progress.hintsRevealed, [challengeId]: used + 1 },
  };
}
