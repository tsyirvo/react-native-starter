import PostHog from 'posthog-react-native';

import { analyticsSetup } from './analytics.setup';

const { apiKey, clientOptions, environment, getLanguage, isDisabled, isTestDevice } =
  analyticsSetup;

const isStoreRobot = environment === 'production' && isTestDevice;

export const client = new PostHog(apiKey, {
  ...clientOptions,
  host: 'https://us.i.posthog.com',
  disabled: isDisabled,
  // register() would miss the first lifecycle event, and reset() clears what it stored.
  before_send: (event) => ({
    ...event,
    properties: {
      ...event.properties,
      environment: isStoreRobot ? 'store-review' : environment,
      isTestDevice,
      language: getLanguage(),
    },
  }),
});
