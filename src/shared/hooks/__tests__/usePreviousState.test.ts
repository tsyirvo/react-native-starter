import { renderHook } from '@/testing';

import { usePreviousState } from '../usePreviousState';

describe('usePreviousState', () => {
  it('returns the value before the last change, also after a render with no change', async () => {
    const { result, rerender } = await renderHook(
      ({ value }: { value: string }) => usePreviousState(value),
      { initialProps: { value: 'first' } },
    );
    expect(result.current).toBe('first');

    await rerender({ value: 'second' });
    expect(result.current).toBe('first');

    await rerender({ value: 'second' });
    expect(result.current).toBe('first');

    await rerender({ value: 'third' });
    expect(result.current).toBe('second');
  });

  it('accepts an object created on each render', async () => {
    const { result, rerender } = await renderHook(
      ({ id }: { id: number }) => usePreviousState({ id }),
      { initialProps: { id: 1 } },
    );

    await rerender({ id: 2 });

    expect(result.current).toEqual({ id: 1 });
  });
});
