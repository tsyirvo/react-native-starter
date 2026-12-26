import { Analytics } from '@/infra/analytics';
import { refreshFeatureFlags } from '@/infra/featureFlags';
import { ErrorMonitoring } from '@/infra/monitoring';

import { resolveAppLocale } from '../i18n';
import { Purchase } from '../purchase';

const initAnalytics = (locale: string) => {
  Analytics.setUserProperty('language', locale);
};

export const bootstrapApp = async (): Promise<void> => {
  // The fresh flags decide whether the app can mount.
  const featureFlagsRefresh = refreshFeatureFlags();

  // Misc
  const localeToUse = resolveAppLocale();

  // All other core services
  initAnalytics(localeToUse);
  ErrorMonitoring.setAppState({ locale: localeToUse });

  // Used SDKs
  Purchase.init();

  await featureFlagsRefresh;
};
