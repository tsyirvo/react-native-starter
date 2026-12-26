import * as Sentry from '@sentry/react-native';

import { productTrackingClient } from '@/infra/productTracking';
import { AppStorage, storageKeys } from '@/infra/storage';

import { bootstrapApp } from '../bootstrap';

jest.unmock('i18next');
jest.mock('expo-localization', () => ({
  getCalendars: () => [{ timeZone: 'Europe/London' }],
  getLocales: () => [{ languageTag: 'en-GB', regionCode: 'GB' }],
}));

describe('bootstrapApp', () => {
  it('sends the saved language to analytics and error reports, not the device language', async () => {
    jest.mocked(productTrackingClient.getDistinctId).mockReturnValue('user-1');
    AppStorage.set(storageKeys.appStorage.locale, 'fr');

    await bootstrapApp();

    expect(productTrackingClient.identify).toHaveBeenCalledWith('user-1', { language: 'fr' });
    expect(Sentry.setTag).toHaveBeenCalledWith('locale', 'fr');
  });
});
