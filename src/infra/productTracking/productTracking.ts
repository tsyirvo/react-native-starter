import type { PostHogOptions } from 'posthog-react-native';
import PostHog from 'posthog-react-native';

import { config } from '@/infra/config';
import { defaultFeatureFlags } from '@/infra/featureFlags/defaultFlags';
import { CustomProductTrackingStorage } from '@/infra/storage';

import { isTestDevice } from '../../../modules/test-lab';

const apiKey = config.posthogApiKey;
const options: PostHogOptions = {
  bootstrap: {
    featureFlags: defaultFeatureFlags,
  },
  customStorage: CustomProductTrackingStorage,
  disabled: config.isDebug,
  enableSessionReplay: !config.isDebug,
  host: 'https://us.i.posthog.com',
  sessionReplayConfig: {
    maskAllImages: false,
    maskAllTextInputs: false,
    throttleDelayMs: 1000,
  },
};

export const productTrackingClient = new PostHog(apiKey, options);

// reset() clears registered properties, so call this again after each reset.
export const registerDeviceProperties = () => {
  void productTrackingClient.register({ isTestDevice: isTestDevice() });
};

registerDeviceProperties();
