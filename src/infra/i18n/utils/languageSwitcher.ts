import i18next from 'i18next';

import { Analytics } from '@/infra/analytics';
import type { config } from '@/infra/config';
import { initDateLocale } from '@/infra/date';
import { Toaster } from '@/infra/toaster';
import type { UnionFromArray } from '@/types';

import { setSavedAppLocale } from './languageDetector';

type SupportedLanguages = UnionFromArray<typeof config.supportedLocales>;

export const changeLanguage = async (language: SupportedLanguages) => {
  await i18next.changeLanguage(language, (error, t) => {
    if (error) {
      Toaster.show({
        text1: t('appConfig.changeLocale.failure'),
      });

      return;
    }

    setSavedAppLocale(language);

    initDateLocale(language);

    Analytics.setUserProperty('language', language);

    Toaster.show({
      text1: t('appConfig.changeLocale.success'),
    });
  });
};
