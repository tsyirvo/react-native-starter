import { renderHook } from '@/testing';

import { useWhyDidYouUpdate } from '../useWhyDidYouUpdate';

describe('useWhyDidYouUpdate', () => {
  it('reports each prop that differs from the previous render', async () => {
    const onChangeFound = jest.fn();
    const onNoChangeFound = jest.fn();
    const { rerender } = await renderHook(
      (props: Record<string, unknown>) =>
        useWhyDidYouUpdate({ name: 'Profile', onChangeFound, onNoChangeFound, props }),
      { initialProps: { count: 1, name: 'Ada' } },
    );

    await rerender({ count: 2, name: 'Ada' });
    await rerender({ count: 3, name: 'Ada' });
    await rerender({ count: 3, name: 'Ada' });

    expect(onChangeFound.mock.calls).toEqual([
      [{ changesObj: { count: { from: 1, isDeepEqual: false, to: 2 } } }],
      [{ changesObj: { count: { from: 2, isDeepEqual: false, to: 3 } } }],
    ]);
    expect(onNoChangeFound).toHaveBeenCalledTimes(2);
  });
});
