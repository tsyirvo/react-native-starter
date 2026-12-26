import * as Sentry from '@sentry/react-native';
import { useFeatureFlagResult } from 'posthog-react-native';
import type { ReactNode } from 'react';

import { useAuthContext } from '@/application/auth';
import { Logger } from '@/infra/logger';
import type { CustomerInfo, PurchasesOfferings } from '@/infra/purchase';
import { Purchase } from '@/infra/purchase';
import { act, renderHook, waitFor } from '@/testing';

import { useSubscriptionContext } from '../../../hooks/useSubscriptionContext';
import { SubscriptionContextProvider } from '../SubscriptionContextProvider';

jest.mock('@/application/auth', () => ({
  useAuthContext: jest.fn(),
}));
jest.mock('@/infra/logger', () => ({ Logger: { error: jest.fn() } }));
jest.mock('@/infra/purchase', () => ({
  Purchase: {
    customerListener: jest.fn(),
    getOfferings: jest.fn(),
    isPayingUser: jest.fn(),
    setUser: jest.fn(),
  },
}));

const user = { email: 'demo@example.com', id: '1' };
const currentOffering = { identifier: 'current' };
const selectedOffering = { identifier: 'selected' };
const offerings = {
  all: { current: currentOffering, selected: selectedOffering },
  current: currentOffering,
} as unknown as PurchasesOfferings;
const wrapper = ({ children }: { children: ReactNode }) => (
  <SubscriptionContextProvider>{children}</SubscriptionContextProvider>
);

const setOfferingPayload = (payload: Record<string, string>) => {
  jest.mocked(useFeatureFlagResult).mockReturnValue({
    enabled: true,
    key: 'offering-to-display',
    payload,
    variant: undefined,
  });
};

const setSelectedOfferingId = (offeringId: string) => {
  setOfferingPayload({ offering: offeringId, type: 'offering' });
};

const setAuthUser = (authUser: typeof user | null, isPurchaseUserReady = authUser !== null) => {
  jest.mocked(useAuthContext).mockReturnValue({
    isPurchaseUserReady,
    signIn: jest.fn(),
    signOut: jest.fn(),
    user: authUser,
  });
};

describe('SubscriptionContextProvider', () => {
  const unsubscribe = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    setAuthUser(null);
    jest.mocked(useFeatureFlagResult).mockReturnValue(undefined);
    jest.mocked(Purchase.customerListener).mockReturnValue(unsubscribe);
    jest.mocked(Purchase.getOfferings).mockResolvedValue(offerings);
    jest.mocked(Purchase.setUser).mockResolvedValue(undefined);
    jest.mocked(Purchase.isPayingUser).mockResolvedValue(false);
  });

  it('treats a missing user as non-paying without querying their status', async () => {
    const { result } = await renderHook(useSubscriptionContext, { wrapper });

    await waitFor(() => expect(result.current.isPayingUser).toBe(false));
    expect(Purchase.setUser).not.toHaveBeenCalled();
    expect(Purchase.isPayingUser).not.toHaveBeenCalled();
  });

  it('fetches paying status when authenticated', async () => {
    setAuthUser(user);
    jest.mocked(Purchase.isPayingUser).mockResolvedValue(true);

    const { result } = await renderHook(useSubscriptionContext, { wrapper });

    await waitFor(() => expect(result.current.isPayingUser).toBe(true));
    expect(Purchase.setUser).not.toHaveBeenCalled();
    expect(Sentry.setTag).toHaveBeenCalledWith('entitlement', 'pro');
  });

  it('falls back to non-paying when fetching status fails', async () => {
    const error = new Error('subscription unavailable');
    setAuthUser(user);
    jest.mocked(Purchase.isPayingUser).mockRejectedValue(error);

    const { result } = await renderHook(useSubscriptionContext, { wrapper });

    await waitFor(() => expect(result.current.isPayingUser).toBe(false));
    expect(Logger.error).toHaveBeenCalledWith({
      error,
      level: 'warning',
      message: 'Failed to fetch user subscription status',
    });
  });

  it('applies customer updates and removes the listener on unmount', async () => {
    setAuthUser(user);
    const { result, unmount } = await renderHook(useSubscriptionContext, {
      wrapper,
    });
    await waitFor(() => expect(result.current.isPayingUser).toBe(false));

    const listener = jest.mocked(Purchase.customerListener).mock.calls[0]?.[0];
    expect(listener).toBeDefined();
    await act(() => {
      listener?.({
        entitlements: { active: { premium: {} } },
      } as unknown as CustomerInfo);
    });

    expect(result.current.isPayingUser).toBe(true);
    await unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('waits for purchase identity before fetching status or subscribing', async () => {
    setAuthUser(user, false);
    const { result, rerender } = await renderHook(useSubscriptionContext, {
      wrapper,
    });

    expect(result.current.isPayingUser).toBeNull();
    expect(Purchase.isPayingUser).not.toHaveBeenCalled();
    expect(Purchase.customerListener).not.toHaveBeenCalled();

    setAuthUser(user);
    await rerender({});

    await waitFor(() => expect(Purchase.isPayingUser).toHaveBeenCalledTimes(1));
    expect(Purchase.customerListener).toHaveBeenCalledTimes(1);
  });

  it('tags errors with an unknown entitlement until the status of a new user resolves', async () => {
    const { rerender } = await renderHook(useSubscriptionContext, { wrapper });
    expect(Sentry.setTag).toHaveBeenLastCalledWith('entitlement', 'free');

    setAuthUser(user, false);
    await rerender({});

    expect(Sentry.setTag).toHaveBeenLastCalledWith('entitlement', 'unknown');
  });

  it('ignores a pending status response and listener callback after sign-out', async () => {
    const pendingStatus = Promise.withResolvers<boolean>();
    setAuthUser(user);
    jest.mocked(Purchase.isPayingUser).mockReturnValueOnce(pendingStatus.promise);
    const { result, rerender } = await renderHook(useSubscriptionContext, {
      wrapper,
    });
    const listener = jest.mocked(Purchase.customerListener).mock.calls[0]?.[0];

    setAuthUser(null);
    await rerender({});

    await act(async () => {
      pendingStatus.resolve(true);
      listener?.({
        entitlements: { active: { premium: {} } },
      } as unknown as CustomerInfo);
      await pendingStatus.promise;
    });

    expect(result.current.isPayingUser).toBe(false);
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('does not reuse the previous user status or accept their late response', async () => {
    const pendingStatus = Promise.withResolvers<boolean>();
    setAuthUser(user);
    jest.mocked(Purchase.isPayingUser).mockReturnValueOnce(pendingStatus.promise);
    const { result, rerender } = await renderHook(useSubscriptionContext, {
      wrapper,
    });

    setAuthUser({ email: 'other@example.com', id: '2' });
    await rerender({});
    await waitFor(() => expect(result.current.isPayingUser).toBe(false));

    await act(async () => {
      pendingStatus.resolve(true);
      await pendingStatus.promise;
    });

    expect(result.current.isPayingUser).toBe(false);
  });

  it('uses the remotely selected offering when available', async () => {
    setSelectedOfferingId('selected');
    const { result } = await renderHook(useSubscriptionContext, { wrapper });

    await waitFor(() => expect(result.current.offeringToDisplay).toBe(selectedOffering));
  });

  it('changes the offering when the remote selection arrives after the offerings', async () => {
    const { rerender, result } = await renderHook(useSubscriptionContext, { wrapper });
    await waitFor(() => expect(result.current.offeringToDisplay).toBe(currentOffering));

    setSelectedOfferingId('selected');
    await rerender({});

    expect(result.current.offeringToDisplay).toBe(selectedOffering);
  });

  it('falls back to the current offering when the selected one is missing', async () => {
    setSelectedOfferingId('missing');
    const { result } = await renderHook(useSubscriptionContext, { wrapper });

    await waitFor(() => expect(result.current.offeringToDisplay).toBe(currentOffering));
  });

  it('uses the default offering when the remote selection is invalid', async () => {
    const defaultOffering = { identifier: 'default' };
    jest.mocked(Purchase.getOfferings).mockResolvedValue({
      ...offerings,
      all: { ...offerings.all, default: defaultOffering },
    } as unknown as PurchasesOfferings);
    setOfferingPayload({ type: 'offering' });
    const { result } = await renderHook(useSubscriptionContext, { wrapper });

    await waitFor(() => expect(result.current.offeringToDisplay).toBe(defaultOffering));
  });

  it('logs a failed offering fetch and leaves the offering empty', async () => {
    const error = new Error('offerings unavailable');
    jest.mocked(Purchase.getOfferings).mockRejectedValue(error);
    const { result } = await renderHook(useSubscriptionContext, { wrapper });

    await waitFor(() =>
      expect(Logger.error).toHaveBeenCalledWith({
        error,
        level: 'warning',
        message: 'Failed to fetch offering to display',
      }),
    );
    expect(result.current.offeringToDisplay).toBeNull();
  });
});
