import { describe, expect, it } from 'vitest';
import { createExpect } from '../src/lib/expect';
import { createMock } from '../src/lib/mocks';

function check(_actual: unknown) {
  const holder = { pending: [] as Promise<unknown>[] };
  return { expect: createExpect(holder), holder };
}

describe('expect', () => {
  it('compares with toBe and toEqual', () => {
    const { expect: assert } = check(0);
    assert(1).toBe(1);
    assert({ a: 1 }).toEqual({ a: 1 });
    expect(() => assert(1).toBe(2)).toThrow(/Expected 2/);
    expect(() => assert({ a: 1 }).toEqual({ a: 2 })).toThrow(/Received/);
  });

  it('inverts with not and catches throws', () => {
    const { expect: assert } = check(0);
    assert(1).not.toBe(2);
    assert(() => {
      throw new Error('disk full');
    }).toThrow('disk');
    expect(() => assert(() => undefined).toThrow()).toThrow(/throw/);
    assert(() => undefined).not.toThrow();
  });

  it('reads spy calls', () => {
    const spy = createMock();
    spy('Welcome qa@example.com');
    const { expect: assert } = check(0);
    assert(spy).toHaveBeenCalledTimes(1);
    assert(spy).toHaveBeenCalledWith('Welcome qa@example.com');
    assert(spy).not.toHaveBeenCalledWith('Hi');
    expect(() => assert(() => undefined).toHaveBeenCalled()).toThrow(/vi\.fn/);
  });

  it('awaits resolves and rejects', async () => {
    const holder = { pending: [] as Promise<unknown>[] };
    const assert = createExpect(holder);
    await assert(Promise.resolve(7)).resolves.toBe(7);
    await assert(Promise.reject(new Error('boom'))).rejects.toThrow('boom');
    await expect(assert(Promise.resolve(1)).rejects.toThrow('x')).rejects.toThrow(/resolved/);
  });
});
