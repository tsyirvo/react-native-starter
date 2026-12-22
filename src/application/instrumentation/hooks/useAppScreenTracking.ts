import { usePathname } from 'expo-router';
import { useEffect } from 'react';

import { Analytics } from '@/infra/analytics';
import { convertStringToKebabCase } from '@/shared/utils';

export const useAppScreenTracking = () => {
  const pathname = usePathname();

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
