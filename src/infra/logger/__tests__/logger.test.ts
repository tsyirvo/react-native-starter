import * as Sentry from '@sentry/react-native';

import { Toaster } from '@/infra/toaster';

import { Logger } from '../logger';

jest.mock('@/infra/toaster', () => ({
  ...jest.requireActual<typeof import('@/infra/toaster')>('@/infra/toaster'),
  Toaster: { show: jest.fn() },
}));

const userMessage = { message: 'Try again.', title: 'Not saved' };

describe('Logger', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('reports an error with its operation and context, and tells the user', () => {
    const error = new Error('request failed');

    Logger.error({
      context: { profileId: 'profile-1' },
      error,
      message: 'Failed to load the profile',
      userMessage,
    });

    expect(Sentry.captureException).toHaveBeenCalledWith(
      error,
      expect.objectContaining({
        captureContext: expect.objectContaining({
          contexts: { details: { profileId: 'profile-1' } },
          tags: { operation: 'Failed to load the profile' },
        }),
      }),
    );
    expect(Toaster.show).toHaveBeenCalledWith({
      text1: 'Not saved',
      text2: 'Try again.',
      type: 'error',
    });
  });

  it('leaves only a breadcrumb for information', () => {
    Logger.info({ error: new Error('expired'), message: 'The session ended' });

    expect(Sentry.addBreadcrumb).toHaveBeenCalledWith(
      expect.objectContaining({ data: { error: 'expired' }, message: 'The session ended' }),
    );
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });
});
