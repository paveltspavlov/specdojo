export const TEST_GLOBALS = `
interface SpecDojoMock {
  mock: { calls: unknown[][] };
  (...args: any[]): unknown;
}
interface SpecDojoMatchers {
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
  toThrow(expected?: string | RegExp): void;
  toBeCloseTo(expected: number, digits?: number): void;
  toMatchObject(expected: object): void;
  toBeInstanceOf(expected: new (...args: any[]) => unknown): void;
  toHaveBeenCalled(): void;
  toHaveBeenCalledTimes(expected: number): void;
  toHaveBeenCalledWith(...args: any[]): void;
  not: SpecDojoMatchers;
}
interface SpecDojoExpect extends SpecDojoMatchers {
  resolves: SpecDojoMatchers;
  rejects: SpecDojoMatchers;
}
declare function expect(actual: any): SpecDojoExpect;
declare function test(name: string, fn: () => void | Promise<void>): void;
declare namespace test {
  function each(
    rows: readonly (readonly any[])[],
  ): (name: string, fn: (...args: any[]) => void | Promise<void>) => void;
}
declare const vi: {
  fn(): SpecDojoMock;
  useFakeTimers(): void;
  useRealTimers(): void;
  advanceTimersByTime(ms: number): void;
};
`;
