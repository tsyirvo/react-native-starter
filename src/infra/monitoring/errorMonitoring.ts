import type { Event, Scope } from '@sentry/react-native';
import * as Sentry from '@sentry/react-native';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Updates from 'expo-updates';

import type { User } from '@/domain/entities';
import { config } from '@/infra/config';
import type { Primitives } from '@/types';

import { isTestDevice } from '../../../modules/test-lab';

const prodSampleRate = 0.5;
const fullSampleRate = 1;
const APPLE_URL_REGEX = /apple.com/iu;

export const routingInstrumentation = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: true,
});

const setSessionTags = () => {
  Sentry.setExtras({
    deviceYearClass: Device.deviceYearClass,
    linkingUri: Constants.linkingUri,
    manifest: Updates.manifest,
  });

  Sentry.setTag('isTestDevice', isTestDevice());
  Sentry.setTag('expoChannel', Updates.channel);
  Sentry.setTag('appVersion', Application.nativeApplicationVersion);
  Sentry.setTag('deviceId', Constants.sessionId);
  Sentry.setTag('executionEnvironment', Constants.executionEnvironment);
  Sentry.setTag('expoGoVersion', Constants.expoVersion);
  Sentry.setTag('expoRuntimeVersion', Constants.expoRuntimeVersion);
};

const init = () => {
  const sampleRate = config.env === 'production' ? prodSampleRate : fullSampleRate;
  const isEnabled = config.env !== 'development';

  if (!config.sentryDsn) {
    if (__DEV__) {
      // biome-ignore lint/suspicious/noConsole: `@/infra/logger` imports this module, so using `Logger.dev` here would create a circular import.
      console.log('Failed to initialize Sentry - No DSN found');
    }

    return;
  }

  Sentry.init({
    beforeBreadcrumb(breadcrumb) {
      if (typeof breadcrumb.data?.url === 'string' && APPLE_URL_REGEX.exec(breadcrumb.data.url)) {
        return null;
      }

      if (breadcrumb.category === 'console') {
        return null;
      }

      return breadcrumb;
    },
    debug: false,
    denyUrls: [APPLE_URL_REGEX],
    dsn: config.sentryDsn,
    enableAppStartTracking: true,
    enableAutoSessionTracking: true,
    enabled: isEnabled,
    // The native SDK ignores `enabled` and still reports native crashes.
    enableNative: isEnabled,
    enableNativeFramesTracking: true,
    enableStallTracking: true,
    enableUserInteractionTracing: true,
    environment: config.env,
    integrations: [routingInstrumentation],
    tracesSampleRate: sampleRate,
  });

  setSessionTags();
};

export const ErrorMonitoring = {
  breadcrumbs: (breadcrumb: Sentry.Breadcrumb) => {
    Sentry.addBreadcrumb(breadcrumb);
  },

  clearUser: () => {
    Sentry.setUser(null);
  },

  context: (name: string, context: Record<string, unknown> | null) => {
    Sentry.setContext(name, context);
  },

  event: (event: Event) => {
    Sentry.captureEvent(event);
  },

  exception: (exception: unknown) => {
    Sentry.captureException(exception);
  },

  init,

  message: (message: string, context?: Parameters<typeof Sentry.captureMessage>[1]) => {
    Sentry.captureMessage(message, context);
  },

  scope: (callback: (scope: Scope) => void) => {
    Sentry.withScope(callback);
  },

  setSessionTags,

  setUser: (user: User) => {
    Sentry.setUser({
      email: user.email,
      id: user.id,
    });
  },

  tag: (key: string, value: Primitives) => {
    Sentry.setTag(key, value);
  },
};
