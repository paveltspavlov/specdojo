import { describe, expect, it } from 'vitest';
import { pendingAchievements, type ChallengeMeta } from '../src/lib/achievements';
import { applyCompletion, freshProgress, parseProgress, revealHint } from '../src/lib/progress';
import { resolveSkillCheck } from '../src/lib/dice';
import { dailySprintId, hintPenalty, nextStreak, rankFor, xpForCompletion } from '../src/lib/scoring';

const meta: ChallengeMeta[] = [
  { id: 'a', trackId: 'typescript', kind: 'quiz', tags: [] },
  { id: 'b', trackId: 'typescript', kind: 'code', tags: ['bug'] },
  { id: 'c', trackId: 'vitest', kind: 'author', tags: [] },
];

describe('scoring', () => {
  it('charges hints on a curve and floors the reward', () => {
    expect(hintPenalty(0)).toBe(0);
    expect(hintPenalty(1)).toBe(15);
    expect(hintPenalty(2)).toBe(45);
    expect(xpForCompletion(80, 0, false, 10_000)).toEqual({ xp: 80, sprintBonus: false });
    expect(xpForCompletion(80, 2, false, 10_000).xp).toBe(35);
    expect(xpForCompletion(30, 3, false, 1).xp).toBe(20);
  });

  it('awards a sprint bonus only inside the limit', () => {
    const inside = xpForCompletion(100, 0, true, 90_000, 120);
    const outside = xpForCompletion(100, 0, true, 130_000, 120);
    expect(inside).toEqual({ xp: 125, sprintBonus: true });
    expect(outside).toEqual({ xp: 100, sprintBonus: false });
    expect(xpForCompletion(100, 0, false, 1_000, 120).sprintBonus).toBe(false);
  });

  it('maps xp onto ranks', () => {
    expect(rankFor(0).current.id).toBe('explorer');
    expect(rankFor(800).current.id).toBe('engineer');
    expect(rankFor(5100).next).toBeNull();
    expect(rankFor(250).ratio).toBe(0);
  });

  it('advances, keeps, and resets a streak', () => {
    expect(nextStreak({ count: 0, lastDate: null }, '2026-04-01')).toEqual({ count: 1, lastDate: '2026-04-01' });
    expect(nextStreak({ count: 2, lastDate: '2026-04-01' }, '2026-04-01')).toEqual({ count: 2, lastDate: '2026-04-01' });
    expect(nextStreak({ count: 2, lastDate: '2026-04-01' }, '2026-04-02')).toEqual({ count: 3, lastDate: '2026-04-02' });
    expect(nextStreak({ count: 4, lastDate: '2026-04-01' }, '2026-04-03')).toEqual({ count: 1, lastDate: '2026-04-03' });
  });

  it('picks a stable daily sprint', () => {
    const ids = ['one', 'two', 'three'];
    expect(dailySprintId('2026-04-02', ids)).toBe(dailySprintId('2026-04-02', ids));
    expect(ids).toContain(dailySprintId('2026-04-02', ids));
  });
});

describe('progress', () => {
  it('awards xp once, then keeps history without farming', () => {
    const start = freshProgress();
    const first = applyCompletion(start, { id: 'a', xp: 80 }, { hintsUsed: 0, durationMs: 1000, sprint: false, today: '2026-04-02', now: '2026-04-02T10:00:00.000Z' }, meta);
    expect(first.xpGained).toBe(80 + 30);
    expect(first.unlocked).toContain('first-green');
    expect(start.xp).toBe(0);
    const second = applyCompletion(first.progress, { id: 'a', xp: 80 }, { hintsUsed: 0, durationMs: 500, sprint: false, today: '2026-04-02', now: '2026-04-02T11:00:00.000Z' }, meta);
    expect(second.xpGained).toBe(0);
    expect(second.progress.xp).toBe(first.progress.xp);
    expect(second.progress.history).toHaveLength(2);
  });

  it('stores a sprint personal best and a speedrunner badge', () => {
    const start = freshProgress();
    const result = applyCompletion(
      start,
      { id: 'a', xp: 100, sprintSeconds: 60 },
      { hintsUsed: 0, durationMs: 10_000, sprint: true, today: '2026-04-02', now: '2026-04-02T10:00:00.000Z' },
      meta,
    );
    expect(result.progress.personalBests.a).toBe(10_000);
    expect(result.progress.completions.a?.sprintBonus).toBe(true);
    expect(result.unlocked).toContain('speedrunner');
    const slower = applyCompletion(result.progress, { id: 'a', xp: 100, sprintSeconds: 60 }, { hintsUsed: 0, durationMs: 20_000, sprint: true, today: '2026-04-03', now: '2026-04-03T10:00:00.000Z' }, meta);
    expect(slower.progress.personalBests.a).toBe(10_000);
    const faster = applyCompletion(slower.progress, { id: 'a', xp: 100, sprintSeconds: 60 }, { hintsUsed: 0, durationMs: 4_000, sprint: true, today: '2026-04-03', now: '2026-04-03T12:00:00.000Z' }, meta);
    expect(faster.progress.personalBests.a).toBe(4_000);
  });

  it('reveals hints without dropping already earned xp', () => {
    const revealed = revealHint(freshProgress(), 'a', 2);
    expect(revealed.hintsRevealed.a).toBe(1);
    const twice = revealHint(revealed, 'a', 2);
    expect(twice.hintsRevealed.a).toBe(2);
    expect(revealHint(twice, 'a', 2)).toBe(twice);
  });

  it('round-trips a saved file and rejects garbage', () => {
    const saved = applyCompletion(freshProgress(), { id: 'b', xp: 50 }, { hintsUsed: 1, durationMs: 20, sprint: false, today: '2026-04-02' }, meta).progress;
    const parsed = parseProgress(JSON.parse(JSON.stringify(saved)));
    expect(parsed?.completions.b?.hintsUsed).toBe(1);
    expect(parseProgress({ version: 2 })).toBeNull();
    expect(parseProgress(null)).toBeNull();
  });

  it('migrates a version 1 save without dropping completions', () => {
    const legacy = {
      version: 1,
      name: 'Pavel',
      locale: 'bg',
      xp: 110,
      streak: { count: 1, lastDate: '2026-04-02' },
      completions: {
        'ts-contracts': { xpAwarded: 80, hintsUsed: 0, durationMs: 1000, completedAt: '2026-04-02T10:00:00.000Z', sprintBonus: false },
      },
      hintsRevealed: {},
      achievements: { 'first-green': '2026-04-02T10:00:00.000Z' },
      history: [],
      personalBests: {},
    };
    const parsed = parseProgress(legacy);
    expect(parsed?.version).toBe(2);
    expect(parsed?.completions['ts-contracts']?.xpAwarded).toBe(80);
    expect(parsed?.xp).toBe(110);
    expect(parsed?.klass).toBe('scout');
    expect(parsed?.klassChosen).toBe(false);
    expect(parsed?.loot).toContain('green-sigil');
    expect(parsed?.hp).toBeGreaterThan(0);
  });

  it('adds crit bonus xp without farming a replay', () => {
    const check = resolveSkillCheck({ roll: 20, modifier: 3, dc: 14 });
    expect(check.crit).toBe(true);
    expect(check.bonusXp).toBe(40);
    const first = applyCompletion(
      freshProgress(),
      { id: 'a', xp: 80, trackId: 'typescript' },
      { hintsUsed: 0, durationMs: 1000, sprint: false, today: '2026-04-02', check },
      meta,
    );
    expect(first.xpGained).toBe(80 + 40 + 30);
    expect(first.progress.loot).toContain('lucky-d20');
    const again = applyCompletion(
      first.progress,
      { id: 'a', xp: 80 },
      { hintsUsed: 0, durationMs: 500, sprint: false, today: '2026-04-02', check },
      meta,
    );
    expect(again.xpGained).toBe(0);
  });

  it('unlocks a streak badge only from the streak count', () => {
    const progress = freshProgress();
    progress.streak = { count: 3, lastDate: '2026-04-02' };
    progress.xp = 10;
    expect(pendingAchievements(progress, meta)).toContain('streak-3');
    expect(pendingAchievements(progress, meta)).not.toContain('streak-7');
  });
});
