import { isVersionAtLeast, isVersionBelow } from '@/domain/version';
import { useFlag } from '@/infra/analytics/flags';
import { config } from '@/infra/config';

type AppAvailability = 'maintenance' | 'supported' | 'updateAvailable' | 'updateRequired';

export const useAppAvailability = (): AppAvailability => {
  const isMaintenanceMode = useFlag('is-maintenance-mode');
  const { version: lastSupportedVersion } = useFlag('last-supported-app-version');
  const { version: latestReleasedVersion } = useFlag('latest-released-app-version');

  if (isMaintenanceMode) {
    return 'maintenance';
  }

  if (!isVersionAtLeast(config.version, lastSupportedVersion)) {
    return 'updateRequired';
  }

  return isVersionBelow(config.version, latestReleasedVersion) ? 'updateAvailable' : 'supported';
};
