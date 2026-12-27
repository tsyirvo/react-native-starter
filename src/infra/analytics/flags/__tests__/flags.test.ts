import type { AppStateStatus } from 'react-native';
import { AppState } from 'react-native';

import { analyticsSetup } from '../../analytics.setup';
import { client } from '../../client';
import { loadFlags, readFlag, reloadFlagsOnForeground } from '../flags';

jest.unmock('posthog-react-native');

jest.mock('../../analytics.setup', () => ({
  analyticsSetup: {
    apiKey: 'test-key',
    clientOptions: { customStorage: { getItem: () => null, setItem: () => undefined } },
    environment: 'production',
    getLanguage: () => 'en',
    isDisabled: false,
    isTestDevice: false,
    reportUnreadableFlag: jest.fn(),
  },
}));

type ServerFlags = Record<string, { enabled: boolean; payload?: unknown }>;

const answerWith = (flags: ServerFlags) => {
  jest.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    Response.json({
      errorsWhileComputingFlags: false,
      flags: Object.fromEntries(
        Object.entries(flags).map(([key, { enabled, payload }]) => [
          key,
          {
            enabled,
            key,
            metadata: { id: 1, payload: payload && JSON.stringify(payload), version: 1 },
            reason: { code: 'condition_match' },
          },
        ]),
      ),
    }),
  );
};

const loadFrom = async (flags: ServerFlags) => {
  answerWith(flags);
  await loadFlags();
};

describe('feature flags', () => {
  beforeEach(async () => {
    answerWith({});
    client.reset();
    await loadFlags();
  });

  it('follows PostHog over the default', async () => {
    await loadFrom({
      'is-maintenance-mode': { enabled: true },
      'last-supported-app-version': { enabled: true, payload: { version: '2.1.0' } },
    });

    expect(readFlag('is-maintenance-mode')).toBe(true);
    expect(readFlag('last-supported-app-version')).toEqual({ version: '2.1.0' });
  });

  it('uses the default of a flag that is off', async () => {
    const byDefault = readFlag('last-supported-app-version');

    await loadFrom({
      'last-supported-app-version': { enabled: false, payload: { version: '9.0.0' } },
    });

    expect(readFlag('last-supported-app-version')).toEqual(byDefault);
    expect(analyticsSetup.reportUnreadableFlag).not.toHaveBeenCalled();
  });

  it('uses the default of an unreadable payload, and reports it once', async () => {
    const byDefault = readFlag('last-supported-app-version');

    await loadFrom({
      'last-supported-app-version': { enabled: true, payload: { version: 'latest' } },
    });

    expect(readFlag('last-supported-app-version')).toEqual(byDefault);
    readFlag('last-supported-app-version');

    expect(analyticsSetup.reportUnreadableFlag).toHaveBeenCalledTimes(1);
    expect(analyticsSetup.reportUnreadableFlag).toHaveBeenCalledWith({
      error: expect.any(Error),
      flag: 'last-supported-app-version',
    });
  });

  it('does not record who reads an operations flag', async () => {
    await loadFrom({ 'is-maintenance-mode': { enabled: true } });
    const events: string[] = [];
    const stop = client.on('capture', ({ event }) => {
      events.push(event);
    });

    readFlag('is-maintenance-mode');
    stop();

    expect(events).toEqual([]);
  });

  it('keeps the last known flags when a load fails', async () => {
    await loadFrom({ 'is-maintenance-mode': { enabled: true } });
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    await loadFlags();

    expect(readFlag('is-maintenance-mode')).toBe(true);
  });

  it('stops waiting for a server that does not answer within two seconds', async () => {
    jest.useFakeTimers();
    jest.spyOn(globalThis, 'fetch').mockReturnValue(Promise.race([]));
    const onLoaded = jest.fn();

    const load = loadFlags().then(onLoaded);
    await jest.advanceTimersByTimeAsync(1999);
    expect(onLoaded).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(1);
    await load;
    expect(onLoaded).toHaveBeenCalledTimes(1);

    jest.useRealTimers();
  });
});

describe('flag overrides', () => {
  it('win over the defaults', () => {
    jest.isolateModules(() => {
      const { analyticsSetup: setup } =
        jest.requireMock<typeof import('../../analytics.setup')>('../../analytics.setup');
      setup.flagOverrides =
        '{"is-maintenance-mode": true, "last-supported-app-version": {"version": "9.0.0"}}';
      const flags = jest.requireActual<typeof import('../flags')>('../flags');

      expect(flags.readFlag('is-maintenance-mode')).toBe(true);
      expect(flags.readFlag('last-supported-app-version')).toEqual({ version: '9.0.0' });
    });
  });
});

describe('the reload on return to the app', () => {
  it('asks for the flags after the background only', () => {
    let changeState: (state: AppStateStatus) => void = () => undefined;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
      changeState = listener;

      return { remove: jest.fn() };
    });
    const reload = jest.spyOn(client, 'reloadFeatureFlags').mockImplementation(() => undefined);
    reloadFlagsOnForeground();

    changeState('inactive');
    changeState('active');
    expect(reload).not.toHaveBeenCalled();

    changeState('background');
    changeState('active');
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
