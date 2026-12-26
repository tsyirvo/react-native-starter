import { usePathname, useSegments } from 'expo-router';
import { useEffect } from 'react';

import { Analytics } from '@/infra/analytics';
import { ErrorMonitoring } from '@/infra/monitoring';
import { convertStringToKebabCase } from '@/shared/utils';

export const useAppScreenTracking = () => {
  const pathname = usePathname();
  // The segments keep `[id]` where the pathname holds the id.
  const route = useSegments().join('/');

  useEffect(() => {
    ErrorMonitoring.setAppState({ route });
  }, [route]);

  useEffect(() => {
    if (pathname === '/') {
      Analytics.trackEvent('home-screen-viewed');

      return;
    }
    // Add other specific tracking events for screens that need it

    const pathNameWithoutSlash = pathname.replace('/', '').replaceAll('/', '>');

    Analytics.trackEvent(`${convertStringToKebabCase(pathNameWithoutSlash)}-screen-viewed`);
  }, [pathname]);
};
