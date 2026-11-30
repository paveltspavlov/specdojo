export type MockFn = ((...args: unknown[]) => unknown) & { mock: { calls: unknown[][] } };

export function createMock(): MockFn {
  const mockFn = ((...args: unknown[]) => {
    mockFn.mock.calls.push(args);
    return undefined;
  }) as MockFn;
  mockFn.mock = { calls: [] };
  return mockFn;
}
