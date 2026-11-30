import { pendingAchievements, type ChallengeMeta, type CompletionRecord } from './achievements';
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

export type Progress = {
  version: 1;
  name: string;
  locale: Locale;
  xp: number;
  streak: { count: number; lastDate: string | null };
  completions: Record<string, CompletionRecord>;
  hintsRevealed: Record<string, number>;
  achievements: Record<string, string>;
  history: HistoryEntry[];
  personalBests: Record<string, number>;
};

export function freshProgress(): Progress {
  return {
    version: 1,
    name: 'Pavel',
    locale: 'bg',
    xp: 0,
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
  if (!isRecord(value) || value.version !== 1) return null;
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
  return {
    version: 1,
    name: value.name.trim().slice(0, 40) || 'Pavel',
    locale: value.locale,
    xp: Math.max(0, Math.floor(value.xp)),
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
  challenge: { id: string; xp: number; sprintSeconds?: number },
  input: { hintsUsed: number; durationMs: number; sprint: boolean; today: string; now?: string },
  catalog: ChallengeMeta[],
): { progress: Progress; xpGained: number; unlocked: string[] } {
  const already = progress.completions[challenge.id];
  const award = xpForCompletion(
    challenge.xp,
    input.hintsUsed,
    input.sprint,
    input.durationMs,
    challenge.sprintSeconds,
  );
  const now = input.now ?? new Date().toISOString();
  const next: Progress = {
    ...progress,
    streak: nextStreak(progress.streak, input.today),
    completions: { ...progress.completions },
    history: [...progress.history],
    personalBests: { ...progress.personalBests },
    achievements: { ...progress.achievements },
    hintsRevealed: { ...progress.hintsRevealed },
  };
  let xpGained = 0;
  if (!already) {
    xpGained = award.xp;
    next.xp += award.xp;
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
    xp: already ? 0 : award.xp,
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
  }
  return { progress: next, xpGained, unlocked };
}

export function revealHint(progress: Progress, challengeId: string, available: number): Progress {
  const used = progress.hintsRevealed[challengeId] ?? 0;
  if (used >= available) return progress;
  return {
    ...progress,
    hintsRevealed: { ...progress.hintsRevealed, [challengeId]: used + 1 },
  };
}
