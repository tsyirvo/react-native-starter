import { PostHogProvider } from 'posthog-react-native';
import type { ReactNode } from 'react';
import { useEffect } from 'react';

import { client } from './client';
import { reloadFlagsOnForeground } from './flags/flags';

const AUTOCAPTURE = { captureScreens: false, captureTouches: true };

export const AnalyticsProvider = ({ children }: { children: ReactNode }) => {
  useEffect(() => reloadFlagsOnForeground(), []);

  return (
    <PostHogProvider autocapture={AUTOCAPTURE} client={client}>
      {children}
    </PostHogProvider>
  );
};
