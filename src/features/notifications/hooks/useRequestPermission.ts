import { t } from 'i18next';

import { Logger } from '@/infra/logger';
import type { Permission } from '@/infra/permissions';
import { Permissions } from '@/infra/permissions';
import { Toaster } from '@/infra/toaster';

type PermissionOutcome = 'unavailable' | 'granted' | 'alreadyGranted' | 'refused';

interface PermissionSteps {
  check: typeof Permissions.checkNotificationsStatus;
  request: typeof Permissions.requestNotifications;
}

const OUTCOME_TOASTS = {
  alreadyGranted: {
    textKey: 'featuresScreen.notificationsPermission.alreadyGranted',
    type: 'success',
  },
  granted: { textKey: 'featuresScreen.notificationsPermission.success', type: 'success' },
  refused: { textKey: 'appConfig.permissions.notGranted', type: 'error' },
  unavailable: { textKey: 'appConfig.permissions.notAvailable', type: 'error' },
} as const satisfies Record<PermissionOutcome, { textKey: string; type: 'success' | 'error' }>;

const checkThenRequest = async ({
  check,
  request,
}: PermissionSteps): Promise<PermissionOutcome> => {
  const { isAvailable, isGranted: isAlreadyGranted, isRequestable } = await check();

  if (!isAvailable) {
    return 'unavailable';
  }

  if (isRequestable) {
    const { isGranted } = await request();

    return isGranted ? 'granted' : 'refused';
  }

  return isAlreadyGranted ? 'alreadyGranted' : 'refused';
};

const showOutcome = (outcome: PermissionOutcome) => {
  const { textKey, type } = OUTCOME_TOASTS[outcome];

  Logger.dev('Permission outcome:', outcome);
  Toaster.show({ text1: t(textKey), type });
};

export const useRequestPermission = () => {
  const requestPermission = async (permission: Permission) => {
    const outcome = await checkThenRequest({
      check: () => Permissions.checkStatus(permission),
      request: () => Permissions.request(permission),
    });

    showOutcome(outcome);
  };

  const requestNotificationPermission = async () => {
    const outcome = await checkThenRequest({
      check: Permissions.checkNotificationsStatus,
      request: Permissions.requestNotifications,
    });

    showOutcome(outcome);
  };

  return { requestNotificationPermission, requestPermission };
};
