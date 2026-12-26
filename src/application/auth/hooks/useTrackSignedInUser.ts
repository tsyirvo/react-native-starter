import { useCallback, useEffect, useRef, useState } from 'react';

import type { User } from '@/domain/entities';
import { Analytics } from '@/infra/analytics';
import { Logger } from '@/infra/logger';
import { ErrorMonitoring } from '@/infra/monitoring';
import { Purchase } from '@/infra/purchase';

interface TrackedUser {
  hasFailed: boolean;
  user: User;
}

// RevenueCat is one instance for the whole app, so all mounts share this queue. Without it, a slow
// logout of the previous user can end after the next login, and the next user is logged out.
let lastPurchaseCall: Promise<void> = Promise.resolve();

type PurchaseFailureMessage =
  | 'Failed to identify the purchase user'
  | 'Failed to clear the purchase user';

const runAfterLastPurchaseCall = (
  task: () => Promise<void>,
  failureMessage: PurchaseFailureMessage,
) => {
  lastPurchaseCall = lastPurchaseCall.then(task).catch((error: unknown) => {
    Logger.error({ error, level: 'warning', message: failureMessage });
  });
};

export const useTrackSignedInUser = (user: User | null) => {
  const trackedUserRef = useRef<TrackedUser | null>(null);

  const [purchaseUserId, setPurchaseUserId] = useState<string | null>(null);

  const startTrackingUser = useCallback((nextUser: User) => {
    const tracked: TrackedUser = { hasFailed: false, user: nextUser };
    trackedUserRef.current = tracked;

    Analytics.setUser(nextUser);
    ErrorMonitoring.setUser(nextUser);

    runAfterLastPurchaseCall(async () => {
      try {
        await Purchase.setUser(nextUser);
      } catch (error) {
        tracked.hasFailed = true;
        throw error;
      }

      if (trackedUserRef.current === tracked) {
        setPurchaseUserId(nextUser.id);
      }
    }, 'Failed to identify the purchase user');
  }, []);

  const stopTrackingUser = useCallback(() => {
    Analytics.reset();
    ErrorMonitoring.clearUser();
    setPurchaseUserId(null);

    runAfterLastPurchaseCall(() => Purchase.clearUser(), 'Failed to clear the purchase user');
  }, []);

  useEffect(() => {
    const tracked = trackedUserRef.current;

    if (tracked && tracked.user.id !== user?.id) {
      trackedUserRef.current = null;
      stopTrackingUser();
    }

    if (!user) {
      return;
    }

    const isAlreadyTracked =
      tracked?.user.id === user.id && tracked.user.email === user.email && !tracked.hasFailed;

    if (!isAlreadyTracked) {
      startTrackingUser(user);
    }
  }, [user, startTrackingUser, stopTrackingUser]);

  useEffect(
    () => () => {
      if (trackedUserRef.current) {
        trackedUserRef.current = null;
        stopTrackingUser();
      }
    },
    [stopTrackingUser],
  );

  return { isPurchaseUserReady: user !== null && purchaseUserId === user.id };
};
