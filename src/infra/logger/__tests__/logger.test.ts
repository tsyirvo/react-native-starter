import * as Sentry from '@sentry/react-native';

import { Logger } from '../logger';

jest.unmock('$infra/logger');

describe('Logger.error', () => {
  const setContext = jest.fn();

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.mocked(Sentry.withScope).mockImplementation((...args: unknown[]) => {
      const callback = args.at(-1) as (scope: Partial<Sentry.Scope>) => void;

      callback({ setContext, setLevel: jest.fn() });
    });
  });

  it('captures the original error, with the message as context', () => {
    const error = new Error('request failed');

    Logger.error({ error, message: 'Failed to load the profile' });

    expect(Sentry.captureException).toHaveBeenCalledWith(error);
    expect(setContext).toHaveBeenCalledWith('log', { message: 'Failed to load the profile' });
    expect(Sentry.captureMessage).not.toHaveBeenCalled();
  });

  it('captures the message when the value is not an error', () => {
    Logger.error({ error: 'offline', message: 'Failed to load the profile' });

    expect(Sentry.captureMessage).toHaveBeenCalledWith('Failed to load the profile', undefined);
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });
});
