import { z } from 'zod';

import { versionSchema } from '@/domain/version';

import type { AvailableRemoteConfig, RemoteConfig } from './featureFlags.types';

const versionFlagSchema = z.object({ type: z.literal('version'), version: versionSchema });

const offeringFlagSchema = z.object({ offering: z.string(), type: z.literal('offering') });

export const remoteConfigSchemas: {
  [Key in AvailableRemoteConfig]: z.ZodType<RemoteConfig[Key]>;
} = {
  'last-supported-app-version': versionFlagSchema,
  'latest-released-app-version': versionFlagSchema,
  'offering-to-display': offeringFlagSchema,
};
