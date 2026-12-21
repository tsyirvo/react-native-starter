import { useState } from 'react';

import { isVersionBelow } from '@/domain/version';
import { config } from '@/infra/config';
import type { VersionFlagType } from '@/infra/featureFlags';
import { useGetRemoteConfigSync } from '@/infra/featureFlags';
import { useRunOnMount } from '@/shared/hooks';

export const useIsNewStoreVersionAvailable = () => {
  const [shouldShowBanner, setShouldShowBanner] = useState(false);

  const { getFlagPayloadSync } = useGetRemoteConfigSync();

  useRunOnMount(() => {
    const payload = getFlagPayloadSync<VersionFlagType>('latest-released-app-version');

    if (!(payload && 'version' in payload)) {
      return;
    }

    const latestReleasedVersion = payload.version;

    const isCurrentAppBelowStoreVersion = isVersionBelow(config.version, latestReleasedVersion);

    setShouldShowBanner(isCurrentAppBelowStoreVersion);
  });

  return { shouldShowBanner };
};
