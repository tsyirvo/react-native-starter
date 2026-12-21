import { z } from 'zod';

import { versionSchema } from '@/domain/version';

const versionFlagSchema = z.object({ version: versionSchema });

const offeringFlagSchema = z.object({ offering: z.string(), type: z.literal('offering') });

type VersionFlagType = z.infer<typeof versionFlagSchema>;

type OfferingFlagType = z.infer<typeof offeringFlagSchema>;

export interface RemoteConfig {
  'last-supported-app-version': VersionFlagType;
  'latest-released-app-version': VersionFlagType;
  'offering-to-display': OfferingFlagType;
}

export type AvailableRemoteConfig = keyof RemoteConfig;

export const remoteConfigSchemas: {
  [Key in AvailableRemoteConfig]: z.ZodType<RemoteConfig[Key]>;
} = {
  'last-supported-app-version': versionFlagSchema,
  'latest-released-app-version': versionFlagSchema,
  'offering-to-display': offeringFlagSchema,
};
