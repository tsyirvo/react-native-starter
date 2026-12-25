import { isVersionAtLeast, isVersionBelow } from '@/domain/version';
import { config } from '@/infra/config';
import { useGetRemoteConfig, useIsFeatureFlagEnabled } from '@/infra/featureFlags';

type AppAvailability = 'maintenance' | 'supported' | 'updateAvailable' | 'updateRequired';

export const useAppAvailability = (): AppAvailability => {
  const isMaintenanceMode = useIsFeatureFlagEnabled('is-maintenance-mode');
  const { version: lastSupportedVersion } = useGetRemoteConfig('last-supported-app-version');
  const { version: latestReleasedVersion } = useGetRemoteConfig('latest-released-app-version');

  if (isMaintenanceMode) {
    return 'maintenance';
  }

  if (!isVersionAtLeast(config.version, lastSupportedVersion)) {
    return 'updateRequired';
  }

  return isVersionBelow(config.version, latestReleasedVersion) ? 'updateAvailable' : 'supported';
};
