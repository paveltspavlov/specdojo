import { errorMessage } from './results';

export class AssertionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AssertionError';
  }
}

export interface ExpectApi {
  toBe(expected: unknown): void;
  toEqual(expected: unknown): void;
  toBeTruthy(): void;
  toBeFalsy(): void;
  toBeNull(): void;
  toBeUndefined(): void;
  toBeDefined(): void;
  toBeGreaterThan(expected: number): void;
  toBeGreaterThanOrEqual(expected: number): void;
  toBeLessThan(expected: number): void;
  toBeLessThanOrEqual(expected: number): void;
  toContain(expected: unknown): void;
  toHaveLength(expected: number): void;
  toMatch(expected: string | RegExp): void;
  toThrow(expected?: unknown): void;
  toBeCloseTo(expected: number, digits?: number): void;
  toMatchObject(expected: object): void;
  toBeInstanceOf(expected: new (...args: never[]) => unknown): void;
  toHaveBeenCalled(): void;
  toHaveBeenCalledTimes(expected: number): void;
  toHaveBeenCalledWith(...args: unknown[]): void;
  not: ExpectApi;
  resolves: ExpectApi;
  rejects: ExpectApi;
}

type MatcherFns = Record<string, (...args: unknown[]) => void>;

export function formatValue(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'bigint') return `${value}n`;
  if (typeof value === 'function') {
    const named = value as { name?: string };
    return `[Function ${named.name || 'anonymous'}]`;
  }
  if (typeof value === 'symbol') return value.toString();
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date || b instanceof Date) {
    return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
  }
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every((key) =>
    deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
  );
}

function matchObject(actual: unknown, expected: unknown): boolean {
  if (expected === null || typeof expected !== 'object') return deepEqual(actual, expected);
  if (actual === null || typeof actual !== 'object') return false;
  return Object.entries(expected as Record<string, unknown>).every(([key, value]) =>
    matchObject((actual as Record<string, unknown>)[key], value),
  );
}

function assertPass(pass: boolean, inverted: boolean, message: string): void {
  const ok = inverted ? !pass : pass;
  if (!ok) {
    throw new AssertionError(inverted ? `Expected the opposite. ${message}` : message);
  }
}

function mockCalls(actual: unknown): unknown[][] {
  if (typeof actual === 'function' && 'mock' in actual) {
    const mock = (actual as { mock?: { calls?: unknown[][] } }).mock;
    if (mock && Array.isArray(mock.calls)) return mock.calls;
  }
  throw new AssertionError('Expected a spy created with vi.fn()');
}

function thrownText(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

function matchesThrow(error: unknown, expected: unknown): boolean {
  if (expected === undefined) return true;
  const text = thrownText(error);
  if (typeof expected === 'string') return text.includes(expected);
  if (expected instanceof RegExp) return expected.test(text);
  return false;
}

function bindMatchers(actual: unknown, inverted: boolean): MatcherFns {
  return {
    toBe(expected: unknown) {
      assertPass(
        Object.is(actual, expected),
        inverted,
        `Expected ${formatValue(expected)}\nReceived ${formatValue(actual)}`,
      );
    },
    toEqual(expected: unknown) {
      assertPass(
        deepEqual(actual, expected),
        inverted,
        `Expected ${formatValue(expected)}\nReceived ${formatValue(actual)}`,
      );
    },
    toBeTruthy() {
      assertPass(Boolean(actual), inverted, `Expected a truthy value, received ${formatValue(actual)}`);
    },
    toBeFalsy() {
      assertPass(!actual, inverted, `Expected a falsy value, received ${formatValue(actual)}`);
    },
    toBeNull() {
      assertPass(actual === null, inverted, `Expected null, received ${formatValue(actual)}`);
    },
    toBeUndefined() {
      assertPass(actual === undefined, inverted, `Expected undefined, received ${formatValue(actual)}`);
    },
    toBeDefined() {
      assertPass(actual !== undefined, inverted, `Expected a defined value, received undefined`);
    },
    toBeGreaterThan(n: unknown) {
      assertPass(
        typeof actual === 'number' && typeof n === 'number' && actual > n,
        inverted,
        `Expected ${formatValue(actual)} > ${formatValue(n)}`,
      );
    },
    toBeGreaterThanOrEqual(n: unknown) {
      assertPass(
        typeof actual === 'number' && typeof n === 'number' && actual >= n,
        inverted,
        `Expected ${formatValue(actual)} >= ${formatValue(n)}`,
      );
    },
    toBeLessThan(n: unknown) {
      assertPass(
        typeof actual === 'number' && typeof n === 'number' && actual < n,
        inverted,
        `Expected ${formatValue(actual)} < ${formatValue(n)}`,
      );
    },
    toBeLessThanOrEqual(n: unknown) {
      assertPass(
        typeof actual === 'number' && typeof n === 'number' && actual <= n,
        inverted,
        `Expected ${formatValue(actual)} <= ${formatValue(n)}`,
      );
    },
    toContain(expected: unknown) {
      const pass =
        typeof actual === 'string' && typeof expected === 'string'
          ? actual.includes(expected)
          : Array.isArray(actual) && actual.some((item) => deepEqual(item, expected));
      assertPass(pass, inverted, `Expected ${formatValue(actual)} to contain ${formatValue(expected)}`);
    },
    toHaveLength(n: unknown) {
      const length = (actual as { length?: unknown } | null)?.length;
      assertPass(length === n, inverted, `Expected length ${formatValue(n)}, received ${formatValue(length)}`);
    },
    toMatch(expected: unknown) {
      const text = String(actual);
      const pass =
        expected instanceof RegExp ? expected.test(text) : typeof expected === 'string' && text.includes(expected);
      assertPass(pass, inverted, `Expected ${formatValue(actual)} to match ${formatValue(expected)}`);
    },
    toThrow(expected?: unknown) {
      if (typeof actual !== 'function') {
        throw new AssertionError('toThrow expects a function. Wrap the call: expect(() => fn()).toThrow()');
      }
      let threw = false;
      let error: unknown;
      try {
        actual();
      } catch (caught) {
        threw = true;
        error = caught;
      }
      const pass = threw && matchesThrow(error, expected);
      assertPass(
        pass,
        inverted,
        threw
          ? `Expected throw matching ${formatValue(expected)}, received ${formatValue(thrownText(error))}`
          : `Expected the function to throw${expected === undefined ? '' : ` ${formatValue(expected)}`}`,
      );
    },
    toBeCloseTo(expected: unknown, digits: unknown = 2) {
      const precision = typeof digits === 'number' ? digits : 2;
      const tolerance = 10 ** -precision / 2;
      const pass =
        typeof actual === 'number' &&
        typeof expected === 'number' &&
        Math.abs(actual - expected) < tolerance;
      assertPass(pass, inverted, `Expected ${formatValue(actual)} to be close to ${formatValue(expected)}`);
    },
    toMatchObject(expected: unknown) {
      assertPass(
        matchObject(actual, expected),
        inverted,
        `Expected ${formatValue(actual)} to match object ${formatValue(expected)}`,
      );
    },
    toBeInstanceOf(ctor: unknown) {
      const pass = typeof ctor === 'function' && actual instanceof ctor;
      assertPass(pass, inverted, `Expected instance of ${formatValue(ctor)}, received ${formatValue(actual)}`);
    },
    toHaveBeenCalled() {
      const calls = mockCalls(actual);
      assertPass(calls.length > 0, inverted, 'Expected the spy to have been called');
    },
    toHaveBeenCalledTimes(n: unknown) {
      const calls = mockCalls(actual);
      assertPass(
        calls.length === n,
        inverted,
        `Expected ${formatValue(n)} calls, received ${calls.length}`,
      );
    },
    toHaveBeenCalledWith(...expected: unknown[]) {
      const calls = mockCalls(actual);
      const pass = calls.some((call) => deepEqual(call, expected));
      assertPass(
        pass,
        inverted,
        `Expected a call with ${formatValue(expected)}\nReceived calls ${formatValue(calls)}`,
      );
    },
  };
}

function isPromise(value: unknown): value is Promise<unknown> {
  return typeof (value as { then?: unknown } | null)?.then === 'function';
}

export function createExpect(holder: { pending: Promise<unknown>[] }) {
  function promiseMatchers(mode: 'resolve' | 'reject', actual: unknown) {
    const build = (inverted: boolean): Record<string, unknown> =>
      new Proxy(
        {},
        {
          get(_target, prop) {
            if (prop === 'not') return build(!inverted);
            if (typeof prop !== 'string') return undefined;
            return (...args: unknown[]) => {
              const promise = (async () => {
                if (mode === 'resolve') {
                  let value: unknown;
                  try {
                    value = await actual;
                  } catch (error) {
                    throw new AssertionError(
                      `Expected promise to resolve, but it rejected with ${errorMessage(error)}`,
                    );
                  }
                  const matchers = bindMatchers(value, inverted);
                  const fn = matchers[prop];
                  if (!fn) throw new AssertionError(`Unknown matcher ${prop}`);
                  fn(...args);
                  return;
                }
                try {
                  const value = await actual;
                  throw new AssertionError(
                    `Expected promise to reject, but it resolved with ${formatValue(value)}`,
                  );
                } catch (error) {
                  if (error instanceof AssertionError) throw error;
                  if (prop === 'toThrow') {
                    bindMatchers(() => {
                      throw error;
                    }, inverted).toThrow?.(...args);
                    return;
                  }
                  const matchers = bindMatchers(error, inverted);
                  const fn = matchers[prop];
                  if (!fn) throw new AssertionError(`Unknown matcher ${prop}`);
                  fn(...args);
                }
              })();
              holder.pending.push(promise);
              return promise;
            };
          },
        },
      );
    return build(false);
  }

  return function expect(actual: unknown): ExpectApi {
    const matchers = bindMatchers(actual, false);
    return {
      ...matchers,
      not: bindMatchers(actual, true),
      resolves: promiseMatchers('resolve', actual),
      rejects: promiseMatchers('reject', actual),
    } as unknown as ExpectApi;
  };
}

export function isThenable(value: unknown): value is Promise<unknown> {
  return isPromise(value);
}
