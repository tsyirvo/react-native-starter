import * as Sentry from '@sentry/react-native';

import { Logger } from '@/infra/logger';
import '../startMonitoring';

jest.unmock('@/infra/logger');

const createNativeError = (fields: { code: string; userInfo?: { readableErrorCode: string } }) =>
  Object.assign(new Error('native failure'), fields);

const createStoreError = (code: string) =>
  createNativeError({ code, userInfo: { readableErrorCode: 'ERROR' } });

describe('startMonitoring', () => {
  it.each([
    {
      name: 'a store failure',
      error: createStoreError('2'),
      tags: { 'error.source': 'store', 'error.code': '2' },
    },
    {
      name: 'a native failure',
      error: createNativeError({ code: 'ERR_KEYCHAIN' }),
      tags: { 'error.source': 'native', 'error.code': 'ERR_KEYCHAIN' },
    },
  ])('sends $name to Sentry with its source and code', ({ error, tags }) => {
    Logger.error({ message: 'Failed', error });

    expect(Sentry.captureException).toHaveBeenCalledWith(
      error,
      expect.objectContaining({
        captureContext: expect.objectContaining({ tags: { operation: 'Failed', ...tags } }),
      }),
    );
  });

  it.each(['3', '5', '10', '20', '35'])(
    'leaves only a breadcrumb for the store failure %s, which the app cannot fix',
    (code) => {
      Logger.error({ message: 'Failed', error: createStoreError(code) });

      expect(Sentry.captureException).not.toHaveBeenCalled();
      expect(Sentry.addBreadcrumb).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'expected-failure', message: 'Failed' }),
      );
    },
  );
});
