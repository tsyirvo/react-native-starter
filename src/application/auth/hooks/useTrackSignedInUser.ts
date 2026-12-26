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

export const useTrackSignedInUser = (user: User | null) => {
  const trackedUserRef = useRef<TrackedUser | null>(null);
  const purchaseQueueRef = useRef<Promise<void>>(Promise.resolve());

  const [purchaseUserId, setPurchaseUserId] = useState<string | null>(null);

  // Without this queue, a slow login of the previous user can end after the logout, and that user
  // stays logged in.
  const runAfterPreviousPurchaseCalls = useCallback(
    (task: () => Promise<void>, failureMessage: string) => {
      purchaseQueueRef.current = purchaseQueueRef.current.then(task).catch((error: unknown) => {
        Logger.error({ error, level: 'warning', message: failureMessage });
      });
    },
    [],
  );

  const startTrackingUser = useCallback(
    (nextUser: User) => {
      const tracked: TrackedUser = { hasFailed: false, user: nextUser };
      trackedUserRef.current = tracked;

      Analytics.setUser(nextUser);
      ErrorMonitoring.setUser(nextUser);

      runAfterPreviousPurchaseCalls(async () => {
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
    },
    [runAfterPreviousPurchaseCalls],
  );

  const stopTrackingUser = useCallback(() => {
    Analytics.reset();
    ErrorMonitoring.clearUser();
    setPurchaseUserId(null);

    runAfterPreviousPurchaseCalls(() => Purchase.clearUser(), 'Failed to clear the purchase user');
  }, [runAfterPreviousPurchaseCalls]);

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
