import type { Breadcrumb, ErrorEvent } from '@sentry/react-native';
import * as Sentry from '@sentry/react-native';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import type { NetworkState } from 'expo-network';
import { addNetworkStateListener, getNetworkStateAsync } from 'expo-network';
import * as Updates from 'expo-updates';

import type { User } from '@/domain/entities';
import { config } from '@/infra/config';

import { isTestDevice } from '../../../modules/test-lab';
import { enrichEvent, readErrorMessage, sendOnce } from './reportError';

interface AppState {
  entitlement: 'free' | 'pro' | 'unknown';
  locale: string;
  network: 'offline' | 'online';
  route: string;
}

const prodSampleRate = 0.5;
const fullSampleRate = 1;

const APPLE_URL = /apple\.com/iu;
const IGNORED_BREADCRUMB_URL = /apple\.com|posthog\.com|tiktok\.com/iu;

export const routingInstrumentation = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: true,
});

// A query string can hold what the user typed, such as a search.
const cleanBreadcrumb = (breadcrumb: Breadcrumb): Breadcrumb | null => {
  const url: unknown = breadcrumb.data?.url;

  if (breadcrumb.category === 'console') {
    return null;
  }

  if (typeof url !== 'string') {
    return breadcrumb;
  }

  if (IGNORED_BREADCRUMB_URL.test(url)) {
    return null;
  }

  const { 'http.query': _query, 'http.fragment': _fragment, ...data } = breadcrumb.data ?? {};

  return { ...breadcrumb, data: { ...data, url: url.split('?')[0] } };
};

// The SDK adds the breadcrumbs of the native SDK to the event after `beforeBreadcrumb`.
const cleanEvent = (event: ErrorEvent): ErrorEvent => ({
  ...event,
  breadcrumbs: event.breadcrumbs?.flatMap((breadcrumb) => cleanBreadcrumb(breadcrumb) ?? []),
});

const readUpdateGroup = (): string | undefined => {
  const metadata: unknown = 'metadata' in Updates.manifest ? Updates.manifest.metadata : null;

  return typeof metadata === 'object' &&
    metadata !== null &&
    'updateGroup' in metadata &&
    typeof metadata.updateGroup === 'string'
    ? metadata.updateGroup
    : undefined;
};

// The native SDK turns a missing value into the text "undefined".
const setTags = (tags: Record<string, boolean | string | null | undefined>): void => {
  for (const [tag, value] of Object.entries(tags)) {
    if (value !== undefined && value !== null && value !== '') {
      Sentry.setTag(tag, value);
    }
  }
};

const setSessionTags = (): void => {
  setTags({
    isTestDevice: isTestDevice(),
    appVersion: Application.nativeApplicationVersion,
    executionEnvironment: Constants.executionEnvironment,

    // The SDK adds the first three to JS events only. A native crash needs them too.
    'expo.updates.update_id': Updates.updateId?.toLowerCase(),
    'expo.updates.channel': Updates.channel,
    'expo.updates.runtime_version': Updates.runtimeVersion,
    'update.embedded': Updates.isEmbeddedLaunch,
    'update.group': readUpdateGroup(),
  });
};

const setAppState = (state: Partial<AppState>): void => {
  setTags({ ...state });
};

const setNetwork = ({ isConnected }: NetworkState): void => {
  setAppState({ network: isConnected === false ? 'offline' : 'online' });
};

const trackNetwork = (): void => {
  getNetworkStateAsync()
    .then(setNetwork)
    .catch((error: unknown) => {
      Sentry.addBreadcrumb({
        category: 'network',
        message: 'Failed to read the network state',
        data: { error: readErrorMessage(error) },
      });
    });
  addNetworkStateListener(setNetwork);
};

const init = (): void => {
  const sampleRate = config.env === 'production' ? prodSampleRate : fullSampleRate;
  const isEnabled = config.env !== 'development';
  // Store review robots get their own environment, so production shows real users only.
  const isStoreRobot = config.env === 'production' && isTestDevice();

  if (!config.sentryDsn) {
    if (__DEV__) {
      // biome-ignore lint/suspicious/noConsole: `@/infra/logger` imports this module, so using `Logger.dev` here would create a circular import.
      console.log('Failed to initialize Sentry - No DSN found');
    }

    return;
  }

  Sentry.init({
    beforeBreadcrumb: cleanBreadcrumb,
    beforeSend: (event, hint) => sendOnce(cleanEvent(event), hint),
    debug: false,
    denyUrls: [APPLE_URL],
    dsn: config.sentryDsn,
    enableAppStartTracking: true,
    enableAutoSessionTracking: true,
    enabled: isEnabled,
    // The native SDK ignores `enabled` and still reports native crashes.
    enableNative: isEnabled,
    enableNativeFramesTracking: true,
    enableStallTracking: true,
    enableUserInteractionTracing: true,
    environment: isStoreRobot ? 'store-review' : config.env,
    integrations: (defaults) => [
      {
        name: 'ClassifyFailures',
        // Dedupe must see the fingerprint and must not keep an expected failure as its last event.
        processEvent: enrichEvent,
      },
      ...defaults,
      routingInstrumentation,
    ],
    tracesSampleRate: sampleRate,
  });

  setSessionTags();
  trackNetwork();
};

export const ErrorMonitoring = {
  breadcrumbs: (breadcrumb: Breadcrumb): void => {
    Sentry.addBreadcrumb(breadcrumb);
  },

  clearUser: (): void => {
    Sentry.setUser(null);
  },

  init,

  setAppState,

  setUser: ({ id }: Pick<User, 'id'>): void => {
    Sentry.setUser({ id });
  },
};
