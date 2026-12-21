import { useFeatureFlagWithPayload } from 'posthog-react-native';

import { defaultRemoteConfig } from '../defaultFlags';
import type { AvailableRemoteConfig, RemoteConfig } from '../remoteConfig.schema';
import { remoteConfigSchemas } from '../remoteConfig.schema';

export const useGetRemoteConfig = <Key extends AvailableRemoteConfig>(
  flagKey: Key,
): RemoteConfig[Key] => {
  const [, payload] = useFeatureFlagWithPayload(flagKey);
  const { data } = remoteConfigSchemas[flagKey].safeParse(payload);

  return data ?? defaultRemoteConfig[flagKey];
};
