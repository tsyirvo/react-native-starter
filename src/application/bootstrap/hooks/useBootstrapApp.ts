import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';

import { useGetSessionState } from '@/application/auth';
import { bootstrapApp } from '@/infra/bootstrap';
import { config } from '@/infra/config';
import { Logger } from '@/infra/logger';
import { useIsBootstrappingApplication } from '@/infra/store';

import { checkForOtaUpdate } from '../utils/checkForOtaUpdate';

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

  const isAppReady = !(isBootstrappingInfra || isBootstrappingApplication);

  useGetSessionState();

  const onLayoutRootView = useCallback(() => {
    void (async () => {
      if (config.isStorybookEnabled) {
        setIsBootstrappingInfra(false);

        return;
      }

      try {
        bootstrapApp();
      } catch (error) {
        Logger.error({
          error,
          message: 'Failed to set up the app SDKs',
        });
      }

      await checkForOtaUpdate();

      // TODO(prod): add necessary bootstrap logic here
      setIsBootstrappingInfra(false);
    })();
  }, []);

  useEffect(() => {
    if (isAppReady) {
      SplashScreen.hide();
    }
  }, [isAppReady]);

  return {
    isAppReady,
    onLayoutRootView,
  };
};
