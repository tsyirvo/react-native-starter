import type { User } from '@/domain/entities';
import { Analytics } from '@/infra/analytics';
import { Logger } from '@/infra/logger';
import { ErrorMonitoring } from '@/infra/monitoring';
import { Purchase } from '@/infra/purchase';
import { act, renderHook, waitFor } from '@/testing';

import { useTrackSignedInUser } from '../useTrackSignedInUser';

const ada: User = { email: 'ada@example.com', id: 'ada' };
const grace: User = { email: 'grace@example.com', id: 'grace' };

const startAda = ['analytics set ada', 'monitoring set ada', 'purchase set ada'];
const startGrace = ['analytics set grace', 'monitoring set grace', 'purchase set grace'];
const stop = ['analytics reset', 'monitoring clear', 'purchase clear'];

let calls: string[] = [];

const renderTracking = async (initialUser: User | null) => {
  const view = await renderHook(({ user }: { user: User | null }) => useTrackSignedInUser(user), {
    initialProps: { user: initialUser },
  });

  return {
    isReady: () => view.result.current.isPurchaseUserReady,
    setUser: (user: User | null) => view.rerender({ user }),
    unmount: view.unmount,
  };
};

describe('useTrackSignedInUser', () => {
  beforeEach(() => {
    calls = [];
    jest.spyOn(Analytics, 'setUser').mockImplementation(({ id }) => {
      calls.push(`analytics set ${id}`);
    });
    jest.spyOn(Analytics, 'reset').mockImplementation(() => {
      calls.push('analytics reset');
    });
    jest.spyOn(ErrorMonitoring, 'setUser').mockImplementation(({ id }) => {
      calls.push(`monitoring set ${id}`);
    });
    jest.spyOn(ErrorMonitoring, 'clearUser').mockImplementation(() => {
      calls.push('monitoring clear');
    });
    jest.spyOn(Purchase, 'setUser').mockImplementation(({ id }) => {
      calls.push(`purchase set ${id}`);
      return Promise.resolve();
    });
    jest.spyOn(Purchase, 'clearUser').mockImplementation(() => {
      calls.push('purchase clear');
      return Promise.resolve();
    });
  });

  it('makes no call without a user', async () => {
    const { isReady } = await renderTracking(null);

    expect(calls).toEqual([]);
    expect(isReady()).toBe(false);
  });

  it('clears each SDK once when the user goes away', async () => {
    const { isReady, setUser } = await renderTracking(ada);
    await waitFor(() => expect(isReady()).toBe(true));

    await setUser(null);

    expect(calls).toEqual([...startAda, ...stop]);
    expect(isReady()).toBe(false);
  });

  it('makes no new call for a new object of the same user', async () => {
    const { isReady, setUser } = await renderTracking(ada);
    await setUser({ ...ada });

    expect(calls).toEqual(startAda);
    expect(isReady()).toBe(true);
  });

  it('updates the user without a reset when only the email changes', async () => {
    const { setUser } = await renderTracking(ada);
    const updated = { ...ada, email: 'ada@new.example.com' };
    await setUser(updated);

    expect(calls).toEqual([...startAda, ...startAda]);
    expect(Purchase.setUser).toHaveBeenLastCalledWith(updated);
  });

  it('clears the previous user before it identifies the next one', async () => {
    const { isReady, setUser } = await renderTracking(ada);
    await setUser(grace);

    expect(calls.filter((call) => call.startsWith('analytics'))).toEqual([
      'analytics set ada',
      'analytics reset',
      'analytics set grace',
    ]);
    expect(calls.filter((call) => call.startsWith('monitoring'))).toEqual([
      'monitoring set ada',
      'monitoring clear',
      'monitoring set grace',
    ]);
    expect(calls.filter((call) => call.startsWith('purchase'))).toEqual([
      'purchase set ada',
      'purchase clear',
      'purchase set grace',
    ]);
    expect(isReady()).toBe(true);
  });

  it('identifies the same user again after a session ended', async () => {
    const { isReady, setUser } = await renderTracking(ada);
    await setUser(null);
    await setUser({ ...ada });

    expect(calls).toEqual([...startAda, ...stop, ...startAda]);
    expect(isReady()).toBe(true);
  });

  it('is not ready from a login that a logout follows', async () => {
    const firstLogin = Promise.withResolvers<void>();
    const logout = Promise.withResolvers<void>();
    jest.mocked(Purchase.setUser).mockReturnValueOnce(firstLogin.promise);
    jest.mocked(Purchase.clearUser).mockReturnValueOnce(logout.promise);
    const { isReady, setUser } = await renderTracking(ada);
    await setUser(null);
    await setUser({ ...ada });

    await act(async () => {
      firstLogin.resolve();
      await firstLogin.promise;
    });
    expect(isReady()).toBe(false);

    await act(async () => {
      logout.resolve();
      await logout.promise;
    });
    await waitFor(() => expect(isReady()).toBe(true));
  });

  it('identifies the next user after a login and a logout that fail', async () => {
    jest.mocked(Purchase.setUser).mockRejectedValueOnce(new Error('login failed'));
    jest.mocked(Purchase.clearUser).mockRejectedValueOnce(new Error('logout failed'));
    const { isReady, setUser } = await renderTracking(ada);
    expect(isReady()).toBe(false);

    await setUser(null);
    await setUser(grace);

    await waitFor(() => expect(isReady()).toBe(true));
    expect(Logger.error).toHaveBeenCalledTimes(2);
    expect(calls.slice(-startGrace.length)).toEqual(startGrace);
  });

  it('tries again for the same user after a login that fails', async () => {
    jest.mocked(Purchase.setUser).mockRejectedValueOnce(new Error('login failed'));
    const { isReady, setUser } = await renderTracking(ada);
    expect(isReady()).toBe(false);

    await setUser({ ...ada });

    await waitFor(() => expect(isReady()).toBe(true));
    expect(Analytics.reset).not.toHaveBeenCalled();
  });

  it('clears the user on unmount, after a login that is still pending', async () => {
    const login = Promise.withResolvers<void>();
    jest.mocked(Purchase.setUser).mockReturnValueOnce(login.promise);
    const { unmount } = await renderTracking(ada);

    await unmount();

    expect(Analytics.reset).toHaveBeenCalledTimes(1);
    expect(ErrorMonitoring.clearUser).toHaveBeenCalledTimes(1);
    expect(Purchase.clearUser).not.toHaveBeenCalled();

    await act(async () => {
      login.resolve();
      await login.promise;
    });

    await waitFor(() => expect(Purchase.clearUser).toHaveBeenCalledTimes(1));
  });

  it('makes no call on unmount after the user went away', async () => {
    const { setUser, unmount } = await renderTracking(ada);
    await setUser(null);

    await unmount();

    expect(calls).toEqual([...startAda, ...stop]);
  });

  it('waits for the logout of an earlier mount before it identifies the next user', async () => {
    const logout = Promise.withResolvers<void>();
    jest.mocked(Purchase.clearUser).mockReturnValueOnce(logout.promise);
    const first = await renderTracking(ada);
    await first.unmount();

    const second = await renderTracking(grace);
    expect(Purchase.setUser).not.toHaveBeenCalledWith(grace);
    expect(second.isReady()).toBe(false);

    await act(async () => {
      logout.resolve();
      await logout.promise;
    });

    await waitFor(() => expect(second.isReady()).toBe(true));
    expect(Purchase.setUser).toHaveBeenLastCalledWith(grace);
  });
});
