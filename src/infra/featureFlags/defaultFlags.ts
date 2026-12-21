import type { AvailableFeatureFlags } from './featureFlags.types';
import type { RemoteConfig } from './remoteConfig.schema';

export const defaultFeatureFlags: Record<AvailableFeatureFlags, boolean | string> = {
  'is-maintenance-mode': false,
};

export const defaultRemoteConfig: RemoteConfig = {
  'last-supported-app-version': { version: '2.0.0' },
  'latest-released-app-version': { version: '2.1.0' },
  'offering-to-display': { offering: 'default', type: 'offering' },
};
