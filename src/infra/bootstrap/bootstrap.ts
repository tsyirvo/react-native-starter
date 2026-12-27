import { loadFlags } from '@/infra/analytics/flags';
import { ErrorMonitoring } from '@/infra/monitoring';

import { resolveAppLocale } from '../i18n';
import { Purchase } from '../purchase';

export const bootstrapApp = async (): Promise<void> => {
  // The fresh flags decide whether the app can mount.
  const flagsLoad = loadFlags();

  ErrorMonitoring.setAppState({ locale: resolveAppLocale() });

  // Used SDKs
  Purchase.init();

  await flagsLoad;
};
