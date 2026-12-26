/** @jest-environment-options {"customExportConditions":["node"]} */
import * as Sentry from '@sentry/react-native';

import { config } from '@/infra/config';
import { describeStoreError } from '@/infra/purchase/describeStoreError';

import { describeNativeError } from '../describeNativeError';
import { ErrorMonitoring } from '../errorMonitoring';
import { reportError, setFailureDescribers } from '../reportError';

jest.mock('../../../../modules/test-lab', () => ({ isTestDevice: () => false }));

jest.mock('expo-network', () => ({
  addNetworkStateListener: jest.fn(),
  getNetworkStateAsync: jest.fn().mockResolvedValue({ isConnected: true }),
}));

jest.mock('@sentry/react-native', () => ({
  ...jest.requireActual<typeof import('@sentry/react-native')>('@sentry/react-native'),
  init: jest.fn(),
}));

const createStoreError = (code: string) =>
  Object.assign(new Error('The store failed'), {
    code,
    userInfo: { readableErrorCode: 'STORE_ERROR' },
  });

const createNativeError = () =>
  Object.assign(new Error("Calling the 'getItem' function has failed"), { code: 'ERR_KEYCHAIN' });

// The rejection of a native module can arrive without a JS stack.
const createStacklessError = () => Object.assign(createNativeError(), { stack: undefined });

const captureWithReporter = (error: unknown) => reportError({ error, message: 'Failed to save' });

const captureWithSdk = (error: unknown) => {
  Sentry.captureException(error);
};

// Runs the app's own Sentry options in the real SDK, and keeps the envelopes in memory.
const startSentry = () => {
  const sdk = jest.requireActual<typeof Sentry>('@sentry/react-native');
  const envelopes: string[] = [];
  const { promise: released, resolve: release } = Promise.withResolvers<void>();

  jest.mocked(Sentry.init).mockImplementation((options) =>
    sdk.init({
      ...options,
      enableNative: false,
      tracesSampleRate: 0,
      defaultIntegrations: [
        sdk.dedupeIntegration(),
        {
          // Holds each event, so a second capture starts while the first is still in flight.
          name: 'HoldEvents',
          processEvent: async (event) => {
            await released;

            return event;
          },
        },
      ],
      transport: () => ({
        flush: () => Promise.resolve(true),
        send: (envelope) => {
          envelopes.push(JSON.stringify(envelope));

          return Promise.resolve({ statusCode: 200 });
        },
      }),
    }),
  );
  jest.replaceProperty(config, 'sentryDsn', 'https://key@sentry.invalid/1');
  setFailureDescribers([describeStoreError, describeNativeError]);
  ErrorMonitoring.init();

  return async () => {
    release();
    await sdk.flush();

    return envelopes;
  };
};

describe('the events that Sentry sends', () => {
  it.each([
    {
      name: 'a reported store failure',
      capture: captureWithReporter,
      error: createStoreError('2'),
      fingerprint: ['Failed to save', 'store', '2'],
    },
    {
      name: 'a reported native failure without a stack',
      capture: captureWithReporter,
      error: createStacklessError(),
      fingerprint: ['Failed to save', 'native', 'ERR_KEYCHAIN', 'getItem'],
    },
    {
      name: 'a native failure that nobody catches',
      capture: captureWithSdk,
      error: createNativeError(),
      fingerprint: ['unhandled', 'native', 'ERR_KEYCHAIN', 'getItem'],
    },
  ])('group $name by its code and hold a stack', async ({ capture, error, fingerprint }) => {
    const readEnvelopes = startSentry();

    capture(error);

    const envelopes = await readEnvelopes();
    expect(envelopes).toHaveLength(1);
    expect(envelopes[0]).toContain(`"fingerprint":${JSON.stringify(fingerprint)}`);
    expect(envelopes[0]).toContain('"stacktrace":{"frames":[{');
  });

  it('leave out an expected rejection and keep each later code from the same line', async () => {
    const readEnvelopes = startSentry();

    for (const code of ['10', '2', '23']) {
      captureWithSdk(createStoreError(code));
    }

    const envelopes = await readEnvelopes();
    expect(envelopes).toHaveLength(2);
    expect(envelopes[0]).toContain('"fingerprint":["unhandled","store","2"]');
    expect(envelopes[1]).toContain('"fingerprint":["unhandled","store","23"]');
  });

  it.each([
    {
      name: 'the reporter captures first',
      captures: [captureWithReporter, captureWithSdk],
      createError: createNativeError,
    },
    {
      name: 'the SDK captures first',
      captures: [captureWithSdk, captureWithReporter],
      createError: createNativeError,
    },
    {
      name: 'the reporter captures an error without a stack first',
      captures: [captureWithReporter, captureWithSdk],
      createError: createStacklessError,
    },
    {
      name: 'the SDK captures an error without a stack first',
      captures: [captureWithSdk, captureWithReporter],
      createError: createStacklessError,
    },
  ])('hold one error once when $name', async ({ captures, createError }) => {
    const readEnvelopes = startSentry();
    const error = createError();

    for (const capture of captures) {
      capture(error);
    }

    await expect(readEnvelopes()).resolves.toHaveLength(1);
  });
});
