import { renderHook } from '@/testing';

import { useDebouncedFunction } from '../useDebouncedFunction';

describe('useDebouncedFunction', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('should return a stable debounced function', async () => {
    const callback = jest.fn();
    const { result, rerender } = await renderHook(() =>
      useDebouncedFunction(callback, { wait: 500 }),
    );

    const firstResult = result.current;

    await rerender({});

    expect(result.current).toBe(firstResult);
  });

  it('should call the latest version of the callback', async () => {
    const callback1 = jest.fn();
    const callback2 = jest.fn();

    const { result, rerender } = await renderHook(
      (props: { cb: () => void }) => useDebouncedFunction(props.cb, { wait: 100 }),
      { initialProps: { cb: callback1 } },
    );

    result.current();

    jest.advanceTimersByTime(100);

    expect(callback1).toHaveBeenCalledTimes(1);
    expect(callback2).not.toHaveBeenCalled();

    await rerender({ cb: callback2 });

    result.current();

    jest.advanceTimersByTime(100);

    expect(callback1).toHaveBeenCalledTimes(1);
    expect(callback2).toHaveBeenCalledTimes(1);
  });

  it('should debounce function calls', async () => {
    const callback = jest.fn();
    const { result } = await renderHook(() =>
      useDebouncedFunction(callback, { leading: false, trailing: true, wait: 500 }),
    );

    result.current();
    result.current();
    result.current();

    expect(callback).not.toHaveBeenCalled();

    jest.advanceTimersByTime(500);

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should pass arguments correctly', async () => {
    const callback = jest.fn();
    const { result } = await renderHook(() => useDebouncedFunction(callback, { wait: 100 }));

    result.current('arg1', 'arg2', 123);

    jest.advanceTimersByTime(100);

    expect(callback).toHaveBeenCalledWith('arg1', 'arg2', 123);
  });

  it('should support leading edge option', async () => {
    const callback = jest.fn();
    const { result } = await renderHook(() =>
      useDebouncedFunction(callback, { leading: true, trailing: false, wait: 500 }),
    );

    result.current();
    result.current();
    result.current();

    expect(callback).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(500);

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should drop a pending trailing call on cancel', async () => {
    const callback = jest.fn();
    const { result } = await renderHook(() =>
      useDebouncedFunction(callback, { leading: false, trailing: true, wait: 500 }),
    );

    result.current();
    result.current.cancel();

    jest.advanceTimersByTime(500);

    expect(callback).not.toHaveBeenCalled();
  });

  it('should drop a pending trailing call on unmount', async () => {
    const callback = jest.fn();
    const { result, unmount } = await renderHook(() =>
      useDebouncedFunction(callback, { leading: false, trailing: true, wait: 500 }),
    );

    result.current();
    await unmount();

    jest.advanceTimersByTime(500);

    expect(callback).not.toHaveBeenCalled();
  });
});
