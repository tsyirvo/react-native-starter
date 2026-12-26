import * as Sentry from '@sentry/react-native';
import { usePathname, useSegments } from 'expo-router';

import { Analytics } from '@/infra/analytics';
import { renderHook } from '@/testing';

import { useAppScreenTracking } from '../useAppScreenTracking';

jest.mock('expo-router', () => ({ usePathname: jest.fn(), useSegments: jest.fn() }));
jest.mock('@/infra/analytics', () => ({
  Analytics: { trackEvent: jest.fn() },
}));

describe('useAppScreenTracking', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useSegments).mockReturnValue([] as never);
  });

  it('tracks the root path as the home screen', async () => {
    jest.mocked(usePathname).mockReturnValue('/');

    await renderHook(useAppScreenTracking);

    expect(Analytics.trackEvent).toHaveBeenCalledWith('home-screen-viewed');
  });

  it('derives a kebab-case event from nested paths and tracks each navigation', async () => {
    jest.mocked(usePathname).mockReturnValue('/features/storeRating');
    const { rerender } = await renderHook(useAppScreenTracking);

    jest.mocked(usePathname).mockReturnValue('/Profile');
    await rerender({});

    expect(Analytics.trackEvent).toHaveBeenNthCalledWith(1, 'features>store-rating-screen-viewed');
    expect(Analytics.trackEvent).toHaveBeenNthCalledWith(2, 'profile-screen-viewed');
  });

  it('tags errors with the route pattern, without the params', async () => {
    jest.mocked(usePathname).mockReturnValue('/features/42');
    jest.mocked(useSegments).mockReturnValue(['features', '[id]'] as never);

    await renderHook(useAppScreenTracking);

    expect(Sentry.setTag).toHaveBeenCalledWith('route', 'features/[id]');
  });
});
