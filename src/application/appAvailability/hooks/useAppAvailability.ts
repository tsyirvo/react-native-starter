import { isVersionAtLeast, isVersionBelow } from '@/domain/version';
import { config } from '@/infra/config';
import { useGetRemoteConfig } from '@/infra/featureFlags';

export const useAppAvailability = (): 'supported' | 'updateAvailable' | 'updateRequired' => {
  const { version: lastSupportedVersion } = useGetRemoteConfig('last-supported-app-version');
  const { version: latestReleasedVersion } = useGetRemoteConfig('latest-released-app-version');

  if (!isVersionAtLeast(config.version, lastSupportedVersion)) {
    return 'updateRequired';
  }

  return isVersionBelow(config.version, latestReleasedVersion) ? 'updateAvailable' : 'supported';
};
