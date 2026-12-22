import { useState } from 'react';

import { renderHook } from '@/testing';

const useLabel = (text: string) => {
  const [size] = useState(16);

  return { size, text };
};

describe('React Compiler in Jest', () => {
  it('memoizes a hook that has no manual memoization', async () => {
    const { result, rerender } = await renderHook(({ text }: { text: string }) => useLabel(text), {
      initialProps: { text: 'first' },
    });
    const firstLabel = result.current;

    await rerender({ text: 'first' });
    expect(result.current).toBe(firstLabel);

    await rerender({ text: 'second' });
    expect(result.current).toEqual({ size: 16, text: 'second' });
  });
});
