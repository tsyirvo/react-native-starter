import { productTrackingClient } from '@/infra/productTracking';

export const FeatureFlags = {
  reloadFlags: () => {
    productTrackingClient.reloadFeatureFlags();
  },
};
