import { PostHogProvider } from 'posthog-react-native';
import type { ReactNode } from 'react';
import { useEffect } from 'react';

import { client } from './client';
import { reloadFlagsOnForeground } from './flags/flags';

const AUTOCAPTURE = { captureScreens: false, captureTouches: true };

interface AnalyticsProviderProps {
  children: ReactNode;
}

export const AnalyticsProvider = ({ children }: AnalyticsProviderProps) => {
  useEffect(() => reloadFlagsOnForeground(), []);

  return (
    <PostHogProvider autocapture={AUTOCAPTURE} client={client}>
      {children}
    </PostHogProvider>
  );
};
