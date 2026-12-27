import { setFlags } from '@/infra/analytics/flags/testing';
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
      setFlags({
        'last-supported-app-version': { version: lastSupported },
        'latest-released-app-version': { version: latestReleased },
      });

      const { result } = await renderHook(useAppAvailability);

      expect(result.current).toBe(expected);
    },
  );

  it('puts the maintenance before the version rules', async () => {
    setFlags({ 'is-maintenance-mode': true });

    const { result } = await renderHook(useAppAvailability);

    expect(result.current).toBe('maintenance');
  });
});
