import { useFeatureFlag } from 'posthog-react-native';

import type { BooleanFeatureFlags } from '../featureFlags.types';

export function useIsFeatureFlagEnabled(flagKey: BooleanFeatureFlags) {
  const flag = useFeatureFlag(flagKey);

  return flag === true;
}
