export type AvailableFeatureFlags = 'is-maintenance-mode';

export type BooleanFeatureFlags = Extract<AvailableFeatureFlags, 'is-maintenance-mode'>;
