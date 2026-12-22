import type { ReactNode } from 'react';

import type { BooleanFeatureFlags } from '../featureFlags.types';
import { useIsFeatureFlagEnabled } from '../hooks/useIsFeatureFlagEnabled';

export const FeatureFlagSplitter = ({
  children = null,
  ifOn = null,
  ifOff = null,
  flagKey,
}: {
  children?: ReactNode;
  ifOn?: ReactNode;
  ifOff?: ReactNode;
  flagKey: BooleanFeatureFlags;
}): ReactNode => {
  const isEnabled = useIsFeatureFlagEnabled(flagKey);

  if (isEnabled) {
    return children ?? ifOn;
  }

  return ifOff;
};
