import { Logger } from '@/infra/logger';
import { productTrackingClient } from '@/infra/productTracking';

const FEATURE_FLAGS_REFRESH_TIMEOUT = 2000;

// Without the limit, an offline or slow launch stays on the splash screen.
export const refreshFeatureFlags = async (): Promise<void> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<void>((resolve) => {
    timeoutId = setTimeout(resolve, FEATURE_FLAGS_REFRESH_TIMEOUT);
  });

  try {
    await Promise.race([productTrackingClient.reloadFeatureFlagsAsync(), timeout]);
  } catch (error) {
    Logger.error({ error, level: 'warning', message: 'Failed to refresh feature flags' });
  } finally {
    clearTimeout(timeoutId);
  }
};
