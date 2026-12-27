import { config } from '@/infra/config';
import { resolveAppLocale } from '@/infra/i18n/utils/languageDetector';
import { Logger } from '@/infra/logger';
import { CustomProductTrackingStorage } from '@/infra/storage';

import { isTestDevice } from '../../../modules/test-lab';
import type { AnalyticsSetup } from './analytics.types';

export const analyticsSetup: AnalyticsSetup = {
  apiKey: config.posthogApiKey,
  clientOptions: {
    customStorage: CustomProductTrackingStorage,
    enableSessionReplay: !config.isDebug,
    sessionReplayConfig: {
      maskAllImages: false,
      maskAllTextInputs: false,
      throttleDelayMs: 1000,
    },
  },
  environment: config.env,
  flagOverrides: config.flagOverrides,
  getLanguage: resolveAppLocale,
  isDisabled: config.isDebug,
  isTestDevice: isTestDevice(),
  reportUnreadableFlag: ({ error, flag }) => {
    Logger.error({
      context: { flag },
      error,
      message: 'A feature flag has a payload that the app cannot read',
    });
  },
};
