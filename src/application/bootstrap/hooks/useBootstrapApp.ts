import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';

import { useAppAvailability } from '@/application/appAvailability';
import { bootstrapApp } from '@/infra/bootstrap';
import { config } from '@/infra/config';
import { Logger } from '@/infra/logger';
import { useIsBootstrappingApplication } from '@/infra/store';

SplashScreen.preventAutoHideAsync().catch((error: unknown) => {
  Logger.error({
    error,
    message: 'Failed to persist the SplashScreen',
  });
});

SplashScreen.setOptions({
  duration: 250,
  fade: true,
});

export const useBootstrapApp = () => {
  const [isBootstrappingInfra, setIsBootstrappingInfra] = useState(true);

  const isBootstrappingApplication = useIsBootstrappingApplication();

  const appAvailability = useAppAvailability();
  const isAppBlocked = appAvailability === 'maintenance' || appAvailability === 'updateRequired';

  const isInfraReady = !isBootstrappingInfra;
  // A blocking screen mounts no app, so nothing ends the application bootstrap.
  const canHideSplashScreen = isInfraReady && (isAppBlocked || !isBootstrappingApplication);

  const onLayoutRootView = useCallback(() => {
    if (config.isStorybookEnabled) {
      setIsBootstrappingInfra(false);

      return;
    }

    const bootstrap = async () => {
      try {
        await bootstrapApp();
      } catch (error) {
        Logger.error({
          error,
          message: 'Failed to set up the app SDKs',
        });
      }

      // TODO(prod): add necessary bootstrap logic here
      setIsBootstrappingInfra(false);
    };

    void bootstrap();
  }, []);

  useEffect(() => {
    if (canHideSplashScreen) {
      SplashScreen.hide();
    }
  }, [canHideSplashScreen]);

  return {
    isInfraReady,
    onLayoutRootView,
  };
};
