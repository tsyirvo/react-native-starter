import { useFeatureFlagVariantKey } from 'posthog-react-native';

import type { AvailableFeatureFlags } from '../featureFlags.types';

export function useGetFeatureFlag(flagKey: AvailableFeatureFlags) {
  const flag = useFeatureFlagVariantKey(flagKey);

  return flag;
}
