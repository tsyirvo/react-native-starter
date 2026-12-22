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
});
