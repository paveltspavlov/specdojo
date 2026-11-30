import { createMock, type MockFn } from './mocks';

type Queued = { id: number; at: number; fn: () => void; interval?: number };

export type Vi = {
  fn: () => MockFn;
  useFakeTimers: () => void;
  useRealTimers: () => void;
  advanceTimersByTime: (ms: number) => void;
};

export type TimerController = {
  vi: Vi;
  usedFakeTimers: boolean;
  spyCount: number;
  reset: () => void;
  resetQueue: () => void;
  restore: () => void;
};

export function createTimerController(): TimerController {
  let fake = false;
  let usedFakeTimers = false;
  let spyCount = 0;
  let now = 0;
  let nextId = 1;
  let queue: Queued[] = [];
  let installed = false;

  const real = {
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    setInterval: globalThis.setInterval.bind(globalThis),
    clearInterval: globalThis.clearInterval.bind(globalThis),
    dateNow: Date.now,
  };

  function install() {
    if (installed) return;
    installed = true;
    globalThis.setTimeout = ((fn: TimerHandler, ms?: number) => {
      if (!fake) return real.setTimeout(fn, ms);
      const id = nextId++;
      queue.push({ id, at: now + (ms ?? 0), fn: fn as () => void });
      return id as unknown as ReturnType<typeof setTimeout>;
    }) as typeof setTimeout;
    globalThis.clearTimeout = ((id: number) => {
      if (!fake) return real.clearTimeout(id);
      queue = queue.filter((item) => item.id !== id);
    }) as typeof clearTimeout;
    globalThis.setInterval = ((fn: TimerHandler, ms?: number) => {
      if (!fake) return real.setInterval(fn, ms);
      const id = nextId++;
      const gap = ms ?? 0;
      queue.push({ id, at: now + gap, fn: fn as () => void, interval: gap });
      return id as unknown as ReturnType<typeof setInterval>;
    }) as typeof setInterval;
    globalThis.clearInterval = ((id: number) => {
      if (!fake) return real.clearInterval(id);
      queue = queue.filter((item) => item.id !== id);
    }) as typeof clearInterval;
    Date.now = () => (fake ? now : real.dateNow());
  }

  function advance(ms: number) {
    if (!fake) throw new Error('Call vi.useFakeTimers() before vi.advanceTimersByTime()');
    const target = now + ms;
    let steps = 0;
    while (steps < 10_000) {
      steps += 1;
      queue.sort((a, b) => a.at - b.at || a.id - b.id);
      const next = queue[0];
      if (!next || next.at > target) break;
      now = next.at;
      queue.shift();
      if (next.interval != null) {
        queue.push({
          id: next.id,
          at: now + Math.max(next.interval, 1),
          fn: next.fn,
          interval: next.interval,
        });
      }
      next.fn();
    }
    if (steps >= 10_000) {
      throw new Error('Too many timers fired. Check for a zero-delay interval loop.');
    }
    now = target;
  }

  install();

  const vi: Vi = {
    fn() {
      spyCount += 1;
      return createMock();
    },
    useFakeTimers() {
      fake = true;
      usedFakeTimers = true;
      queue = [];
      now = 0;
    },
    useRealTimers() {
      fake = false;
    },
    advanceTimersByTime: advance,
  };

  return {
    vi,
    get usedFakeTimers() {
      return usedFakeTimers;
    },
    get spyCount() {
      return spyCount;
    },
    reset() {
      fake = false;
      usedFakeTimers = false;
      spyCount = 0;
      queue = [];
      now = 0;
    },
    resetQueue() {
      queue = [];
      now = 0;
    },
    restore() {
      globalThis.setTimeout = real.setTimeout;
      globalThis.clearTimeout = real.clearTimeout;
      globalThis.setInterval = real.setInterval;
      globalThis.clearInterval = real.clearInterval;
      Date.now = real.dateNow;
      installed = false;
    },
  };
}
