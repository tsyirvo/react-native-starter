export type AvailableFeatureFlags = 'is-maintenance-mode';

export type BooleanFeatureFlags = Extract<AvailableFeatureFlags, 'is-maintenance-mode'>;

export interface OfferingFlagType {
  offering: string;
  type: 'offering';
}

export interface VersionFlagType {
  type: 'version';
  version: string;
}

export interface RemoteConfig {
  'last-supported-app-version': VersionFlagType;
  'latest-released-app-version': VersionFlagType;
  'offering-to-display': OfferingFlagType;
}

export type AvailableRemoteConfig = keyof RemoteConfig;
