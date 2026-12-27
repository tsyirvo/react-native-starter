import * as Sentry from '@sentry/react-native';

import { AppStorage, storageKeys } from '@/infra/storage';

import { bootstrapApp } from '../bootstrap';

jest.unmock('i18next');
jest.mock('expo-localization', () => ({
  getCalendars: () => [{ timeZone: 'Europe/London' }],
  getLocales: () => [{ languageTag: 'en-GB', regionCode: 'GB' }],
}));

describe('bootstrapApp', () => {
  it('sends the saved language to error reports, not the device language', async () => {
    AppStorage.set(storageKeys.appStorage.locale, 'fr');

    await bootstrapApp();

    expect(Sentry.setTag).toHaveBeenCalledWith('locale', 'fr');
  });
});
