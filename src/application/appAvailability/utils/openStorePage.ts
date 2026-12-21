import { Linking } from 'react-native';

import { config, IS_IOS } from '@/infra/config';
import { Logger } from '@/infra/logger';

export const openStorePage = async () => {
  try {
    await Linking.openURL(
      IS_IOS
        ? `https://apps.apple.com/app/${config.itunesItemId}`
        : `market://details?id=${config.bundleId}&showAllReviews=true`,
    );
  } catch (error) {
    Logger.error({
      error,
      message: 'Failed to open app store to update the app',
    });
  }
};
