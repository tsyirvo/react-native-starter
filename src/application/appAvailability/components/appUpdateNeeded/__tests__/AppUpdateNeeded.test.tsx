import { Linking } from 'react-native';

import * as Config from '@/infra/config';
import { Logger } from '@/infra/logger';
import { render, screen, userEvent, waitFor } from '@/testing';

import { AppUpdateNeeded } from '../AppUpdateNeeded';

describe('AppUpdateNeeded', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it.each([
    [true, 'https://apps.apple.com/app/123456789'],
    [false, 'market://details?id=com.example.starter&showAllReviews=true'],
  ])('opens the store of the platform (iOS: %s)', async (isIOS, url) => {
    jest.replaceProperty(Config, 'IS_IOS', isIOS);
    const user = userEvent.setup();
    await render(<AppUpdateNeeded />);

    expect(screen.getByText('appUpdateNedeed.title')).toBeOnTheScreen();
    await user.press(screen.getByText('appUpdateNedeed.cta'));

    expect(Linking.openURL).toHaveBeenCalledTimes(1);
    expect(Linking.openURL).toHaveBeenCalledWith(url);
  });

  it('reports store-opening failures without dismissing the screen', async () => {
    const error = new Error('store unavailable');
    jest.mocked(Linking.openURL).mockRejectedValueOnce(error);
    const user = userEvent.setup();
    await render(<AppUpdateNeeded />);

    await user.press(screen.getByText('appUpdateNedeed.cta'));

    await waitFor(() =>
      expect(Logger.error).toHaveBeenCalledWith({
        error,
        message: 'Failed to open app store to update the app',
      }),
    );
    expect(screen.getByText('appUpdateNedeed.title')).toBeOnTheScreen();
  });
});
