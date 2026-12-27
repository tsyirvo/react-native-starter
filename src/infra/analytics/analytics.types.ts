import type { PostHogOptions } from 'posthog-react-native';

export interface AnalyticsSetup {
  apiKey: string;
  clientOptions: Pick<
    PostHogOptions,
    | 'captureAppLifecycleEvents'
    | 'customStorage'
    | 'enableSessionReplay'
    | 'rageClickConfig'
    | 'sessionReplayConfig'
  >;
  environment: string;
  flagOverrides?: string;
  getLanguage: () => string;
  isDisabled: boolean;
  isTestDevice: boolean;
  reportUnreadableFlag: (report: { error: Error; flag: string }) => void;
}
