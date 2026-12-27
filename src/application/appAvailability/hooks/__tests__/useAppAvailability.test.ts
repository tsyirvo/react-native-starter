import { useFeatureFlagResult, useFeatureFlagVariantKey } from 'posthog-react-native';

import * as Config from '@/infra/config';
import { renderHook } from '@/testing';

import { useAppAvailability } from '../useAppAvailability';

describe('useAppAvailability', () => {
  beforeEach(() => {
    jest.replaceProperty(Config.config, 'version', '2.5.0');
  });

  it.each([
    { expected: 'supported', lastSupported: '2.5.0', latestReleased: '2.5.0' },
    { expected: 'updateAvailable', lastSupported: '2.5.0', latestReleased: '2.6.0' },
    { expected: 'updateRequired', lastSupported: '2.6.0', latestReleased: '2.5.0' },
    { expected: 'updateRequired', lastSupported: '2.6.0', latestReleased: '2.7.0' },
  ])(
    'returns $expected when $lastSupported is the last supported version and $latestReleased the latest',
    async ({ expected, lastSupported, latestReleased }) => {
      jest.mocked(useFeatureFlagResult).mockImplementation((flagKey) => ({
        enabled: true,
        key: flagKey,
        payload: {
          type: 'version',
          version: flagKey === 'last-supported-app-version' ? lastSupported : latestReleased,
        },
        variant: undefined,
      }));

      const { result } = await renderHook(useAppAvailability);

      expect(result.current).toBe(expected);
    },
  );

  it('puts the maintenance before the version rules', async () => {
    jest.mocked(useFeatureFlagVariantKey).mockReturnValue(true);

    const { result } = await renderHook(useAppAvailability);

    expect(result.current).toBe('maintenance');
  });
});
