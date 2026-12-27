import { useFeatureFlagVariantKey } from 'posthog-react-native';

import type { BooleanFeatureFlags } from '../featureFlags.types';

export function useIsFeatureFlagEnabled(flagKey: BooleanFeatureFlags) {
  const flag = useFeatureFlagVariantKey(flagKey);

  return flag === true;
}
