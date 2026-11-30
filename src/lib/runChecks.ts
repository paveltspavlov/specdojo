import { createExpect, isThenable } from './expect';
import { loadModule } from './module';
import { errorMessage, type CaseResult, type GradeResult, type MutantResult } from './results';
import { createTimerController, type TimerController } from './timers';

export type HiddenTest = { name: string; code: string };

export type Mutant = { id: string; label: string; code: string };

export type AuthorOptions = {
  userJs: string;
  sut: string;
  mutants: Mutant[];
  minTests: number;
  requireSpy?: boolean;
  requireFakeTimers?: boolean;
  minEachCases?: number;
};

type RecordedTest = { name: string; fn: () => unknown };

function formatEachName(template: string, row: unknown[], index: number): string {
  let cursor = 0;
  const formatted = template.replace(/%[jsdf]/g, () => {
    const value = row[cursor];
    cursor += 1;
    return typeof value === 'string' ? value : JSON.stringify(value);
  });
  return `${formatted} #${index + 1}`;
}

async function settle(pending: Promise<unknown>[]): Promise<void> {
  const batch = pending.splice(0);
  const settled = await Promise.allSettled(batch);
  const rejected = settled.find((item) => item.status === 'rejected');
  if (rejected && rejected.status === 'rejected') {
    throw rejected.reason;
  }
}

async function runRecorded(fn: () => unknown, holder: { pending: Promise<unknown>[] }, timers: TimerController) {
  timers.resetQueue();
  holder.pending = [];
  try {
    const returned = fn();
    if (isThenable(returned)) await returned;
    await settle(holder.pending);
  } finally {
    await Promise.allSettled(holder.pending.splice(0));
  }
}

function createTestCollector() {
  const tests: RecordedTest[] = [];
  const eachRows: unknown[][] = [];
  function test(name: string, fn: () => unknown) {
    if (tests.length >= 40) throw new Error('Too many tests (max 40).');
    tests.push({ name, fn });
  }
  test.each = (rows: unknown) => {
    if (!Array.isArray(rows)) throw new Error('test.each expects an array of rows.');
    return (name: string, fn: (...args: unknown[]) => unknown) => {
      rows.forEach((row, index) => {
        if (!Array.isArray(row)) {
          throw new Error('Each test.each row must be an array, for example [weight, zone, expected].');
        }
        eachRows.push(row);
        test(formatEachName(name, row, index), () => fn(...row));
      });
    };
  };
  return { test, tests, eachRows };
}

async function executeSuite(sut: string, userJs: string, timers: TimerController) {
  timers.reset();
  const { test, tests, eachRows } = createTestCollector();
  const holder = { pending: [] as Promise<unknown>[] };
  const expect = createExpect(holder);
  let loadError: string | undefined;
  try {
    const fn = new Function('test', 'expect', 'vi', `"use strict";\n${sut}\n${userJs}`);
    fn(test, expect, timers.vi);
    await settle(holder.pending);
  } catch (error) {
    loadError = errorMessage(error);
  }
  const cases: CaseResult[] = [];
  if (!loadError) {
    for (const recorded of tests) {
      try {
        await runRecorded(recorded.fn, holder, timers);
        cases.push({ name: recorded.name, pass: true });
      } catch (error) {
        cases.push({ name: recorded.name, pass: false, message: errorMessage(error) });
      }
    }
  }
  return {
    loadError,
    cases,
    testCount: tests.length,
    eachCaseCount: eachRows.length,
    usedSpy: timers.spyCount > 0,
    usedFakeTimers: timers.usedFakeTimers,
  };
}

export async function runHidden(userJs: string, tests: HiddenTest[]): Promise<GradeResult> {
  const timers = createTimerController();
  try {
    let exportsObject: Record<string, unknown>;
    try {
      exportsObject = loadModule(userJs);
    } catch (error) {
      const message = errorMessage(error);
      return {
        ok: false,
        reasons: ['load'],
        loadError: message,
        cases: tests.map((test) => ({ name: test.name, pass: false, message })),
      };
    }
    const cases: CaseResult[] = [];
    for (const test of tests) {
      const holder = { pending: [] as Promise<unknown>[] };
      const expect = createExpect(holder);
      try {
        const fn = new Function(
          'exports',
          'expect',
          'vi',
          `return (async () => {\n${test.code}\n})();`,
        );
        timers.reset();
        const returned = fn(exportsObject, expect, timers.vi);
        if (isThenable(returned)) await returned;
        await settle(holder.pending);
        cases.push({ name: test.name, pass: true });
      } catch (error) {
        cases.push({ name: test.name, pass: false, message: errorMessage(error) });
      }
    }
    const ok = cases.every((item) => item.pass);
    return { ok, reasons: ok ? [] : ['cases'], cases };
  } finally {
    timers.restore();
  }
}

export async function runAuthor(options: AuthorOptions): Promise<GradeResult> {
  const timers = createTimerController();
  try {
    const correct = await executeSuite(options.sut, options.userJs, timers);
    const mutants: MutantResult[] = [];
    if (!correct.loadError) {
      for (const mutant of options.mutants) {
        const outcome = await executeSuite(mutant.code, options.userJs, timers);
        const killed = Boolean(outcome.loadError) || outcome.cases.some((item) => !item.pass);
        mutants.push({ id: mutant.id, label: mutant.label, killed });
      }
    }
    const reasons: GradeResult['reasons'] = [];
    if (correct.loadError) reasons.push('load');
    if (correct.cases.some((item) => !item.pass)) reasons.push('cases');
    if (correct.testCount < options.minTests) reasons.push('min-tests');
    if (options.requireSpy && !correct.usedSpy) reasons.push('spy');
    if (options.requireFakeTimers && !correct.usedFakeTimers) reasons.push('timers');
    if ((options.minEachCases ?? 0) > correct.eachCaseCount) reasons.push('each');
    if (mutants.some((mutant) => !mutant.killed)) reasons.push('mutants');
    return {
      ok: reasons.length === 0,
      reasons,
      cases: correct.cases,
      mutants,
      loadError: correct.loadError,
      testCount: correct.testCount,
    };
  } finally {
    timers.restore();
  }
}
