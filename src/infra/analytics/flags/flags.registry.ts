import { z } from 'zod';

import { versionSchema } from '@/domain/version';

import { onOffFlag, payloadFlag } from './flag';

export const flagRegistry = {
  'is-maintenance-mode': onOffFlag({ default: false, kind: 'operations' }),
  'last-supported-app-version': payloadFlag({
    default: { version: '2.0.0' },
    kind: 'operations',
    schema: z.object({ version: versionSchema }),
  }),
  'latest-released-app-version': payloadFlag({
    default: { version: '2.1.0' },
    kind: 'operations',
    schema: z.object({ version: versionSchema }),
  }),
  'offering-to-display': payloadFlag({
    default: { offering: 'default' },
    kind: 'operations',
    schema: z.object({ offering: z.string() }),
  }),
};
