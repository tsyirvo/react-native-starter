import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAuthContext } from '@/application/auth';
import type { User } from '@/domain/entities';
import { hasActiveEntitlements } from '@/domain/subscription';
import { useGetRemoteConfig } from '@/infra/featureFlags';
import { Logger } from '@/infra/logger';
import { ErrorMonitoring } from '@/infra/monitoring';
import type { PurchasesOfferings } from '@/infra/purchase';
import { Purchase } from '@/infra/purchase';
import { useRunOnMount } from '@/shared/hooks';

import SubscriptionContext from './SubscriptionContext';

interface SubscriptionStatus {
  isPayingUser: boolean;
  user: User;
}

interface SubscriptionContextProviderProps {
  children: React.ReactNode;
}

const getEntitlement = (isPayingUser: boolean | null) => {
  if (isPayingUser === null) {
    return 'unknown';
  }

  return isPayingUser ? 'pro' : 'free';
};

export const SubscriptionContextProvider = ({ children }: SubscriptionContextProviderProps) => {
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null);

  const { user, isPurchaseUserReady } = useAuthContext();

  const { offering: selectedOfferingId } = useGetRemoteConfig('offering-to-display');
  const offeringToDisplay = offerings?.all[selectedOfferingId] ?? offerings?.current ?? null;

  useEffect(() => {
    if (!(user && isPurchaseUserReady)) {
      return;
    }

    let isActive = true;
    const unsubscribe = Purchase.customerListener((customerInfo) => {
      if (isActive) {
        setSubscriptionStatus({
          isPayingUser: hasActiveEntitlements(customerInfo.entitlements.active),
          user,
        });
      }
    });

    const fetchIsPayingUser = async () => {
      try {
        const userIsPaying = await Purchase.isPayingUser();

        if (isActive) {
          setSubscriptionStatus({ isPayingUser: userIsPaying, user });
        }
      } catch (error) {
        Logger.error({
          error,
          level: 'warning',
          message: 'Failed to fetch user subscription status',
        });

        if (isActive) {
          setSubscriptionStatus({ isPayingUser: false, user });
        }
      }
    };

    void fetchIsPayingUser();

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [user, isPurchaseUserReady]);

  useRunOnMount(() => {
    const fetchOfferings = async () => {
      try {
        setOfferings(await Purchase.getOfferings());
      } catch (error) {
        Logger.error({
          error,
          level: 'warning',
          message: 'Failed to fetch offering to display',
        });
      }
    };

    void fetchOfferings();
  });

  const handleSetIsPayingUser = useCallback(
    (isPaying: boolean) => {
      if (user && isPurchaseUserReady) {
        setSubscriptionStatus({ isPayingUser: isPaying, user });
      }
    },
    [user, isPurchaseUserReady],
  );

  let isPayingUser: boolean | null = null;

  if (!user) {
    isPayingUser = false;
  } else if (isPurchaseUserReady && subscriptionStatus?.user === user) {
    ({ isPayingUser } = subscriptionStatus);
  }

  useEffect(() => {
    ErrorMonitoring.setAppState({ entitlement: getEntitlement(isPayingUser) });
  }, [isPayingUser]);

  const value = useMemo(
    () => ({
      handleSetIsPayingUser,
      isPayingUser,
      offeringToDisplay,
    }),
    [isPayingUser, offeringToDisplay, handleSetIsPayingUser],
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
};
