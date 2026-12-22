import { Image as ExpoImage } from 'expo-image';

import { Logger } from '@/infra/logger';

export const preloadImages = (sources: string[]) => {
  ExpoImage.prefetch(sources).catch((error: unknown) => {
    Logger.error({
      error,
      message: 'Failed to preload images',
    });
  });
};
