import * as Network from 'expo-network';
import { useTranslation } from 'react-i18next';

import { ErrorMonitoring } from '@/infra/monitoring';
import { Toaster } from '@/infra/toaster';
import { useRunOnMount } from '@/shared/hooks';
import { sleep } from '@/shared/utils';

const ONE_SECOND = 1000;

export const useCheckNetworkStateOnMount = () => {
  const { t } = useTranslation();

  const checkNetworkState = async () => {
    await sleep(ONE_SECOND);
    const { isInternetReachable } = await Network.getNetworkStateAsync();

    if (!isInternetReachable) {
      Toaster.show({
        text1: t('appConfig.networkStateCheck.title'),
        text2: t('appConfig.networkStateCheck.message'),
        type: 'info',
      });
    }
  };

  useRunOnMount(() => {
    checkNetworkState().catch(() => {
      ErrorMonitoring.breadcrumbs({
        category: 'network',
        message: 'Failed to check network state',
        type: 'network',
      });
    });
  });
};
