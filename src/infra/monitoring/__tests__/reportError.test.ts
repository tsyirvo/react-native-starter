import type { ErrorEvent } from '@sentry/react-native';
import * as Sentry from '@sentry/react-native';

import type { ErrorReport, Failure } from '../failure.types';
import { enrichEvent, reportError, setFailureDescribers } from '../reportError';

jest.mock('@sentry/react-native', () => ({
  addBreadcrumb: jest.fn(),
  captureException: jest.fn(),
}));

class KnownError extends Error {
  readonly failure: Partial<Failure>;

  constructor(failure: Partial<Failure>) {
    super('known');
    this.name = 'KnownError';
    this.failure = failure;
  }
}

const createErrorWithoutFrames = (message: string): Error => {
  const error = new TypeError(message);
  error.stack = `TypeError: ${message}`;

  return error;
};

const readCapture = (index = 0) => {
  const [error, hint] = jest.mocked(Sentry.captureException).mock.calls[index] ?? [];
  const { captureContext, mechanism } = hint as {
    captureContext: Record<string, unknown>;
    mechanism: unknown;
  };

  return { captureContext, error: error as Error, mechanism };
};

// Jest gives a frame the name of its neighbor, so only the location identifies it.
const readLocations = (error: Error): string[] =>
  [...(error.stack ?? '').matchAll(/\S+:\d+:\d+(?=\)?$)/gmu)].map(([location]) => location);

const report = (fields: Partial<ErrorReport<'Failed to save'>>) =>
  reportError({ message: 'Failed to save', error: new Error('broken'), ...fields });

const event: ErrorEvent = { type: undefined, tags: { route: 'home' } };

describe('reportError', () => {
  beforeEach(() => {
    setFailureDescribers([
      (error) => (error instanceof KnownError ? { source: 'test', ...error.failure } : null),
    ]);
  });

  it('sends the error with its operation, context, level and tags', () => {
    const error = new Error('broken');

    report({ error, context: { rowId: 'row-1' }, level: 'warning', tags: { screen: 'home' } });

    expect(readCapture()).toEqual({
      captureContext: {
        level: 'warning',
        tags: { operation: 'Failed to save', screen: 'home' },
        contexts: { details: { rowId: 'row-1' } },
        fingerprint: undefined,
      },
      error,
      mechanism: { handled: true, type: 'logger' },
    });
  });

  it('adds the tags of the describer that knows the error', () => {
    report({
      error: new KnownError({
        code: 'E1',
        requestId: 'request-1',
        status: 500,
        tags: { provider: 'apple' },
      }),
    });

    expect(readCapture().captureContext.tags).toEqual({
      operation: 'Failed to save',
      'error.source': 'test',
      'error.code': 'E1',
      'http.status': '500',
      request_id: 'request-1',
      provider: 'apple',
    });
  });

  it('describes an error by its cause', () => {
    const cause = new Error('middle', { cause: new KnownError({ code: 'E1' }) });

    report({ error: new Error('outer', { cause }) });

    expect(readCapture().captureContext.tags).toMatchObject({ 'error.code': 'E1' });
  });

  it.each([
    {
      name: 'an error with a code by that code',
      error: new KnownError({ code: 'E1', groupBy: ['apple'] }),
      groupBy: ['profile'],
      fingerprint: ['Failed to save', 'test', 'E1', 'apple', 'profile'],
    },
    {
      name: 'an error with frames by its stack',
      error: new Error('broken'),
      groupBy: undefined,
      fingerprint: undefined,
    },
    {
      name: 'an error with frames by its stack and the groups of the report',
      error: new Error('broken'),
      groupBy: ['profile'],
      fingerprint: ['{{ default }}', 'profile'],
    },
    {
      name: 'an error without frames by its name',
      error: createErrorWithoutFrames('broken'),
      groupBy: ['profile'],
      fingerprint: ['Failed to save', 'TypeError', 'profile'],
    },
  ])('groups $name', ({ error, fingerprint, groupBy }) => {
    report({ error, groupBy });

    expect(readCapture().captureContext.fingerprint).toEqual(fingerprint);
  });

  it.each([
    { name: 'without frames', ownFrame: '' },
    {
      name: 'of an Expo module on Android',
      ownFrame: '\n    at CodedError (address at index.android.bundle:1:10)',
    },
  ])('gives an error $name the stack of the caller, and only frames', ({ ownFrame }) => {
    const message = 'no stack\n→ Caused by: the native module failed';
    // `report` takes the place of Logger.error in the stack.
    const saveProfile = () => {
      const error = createErrorWithoutFrames(message);
      error.stack += ownFrame;
      report({ error: Object.assign(error, { nativeStackAndroid: ['frame'] }) });

      return readLocations(new Error('from the same caller'));
    };

    const [, ...callersOfSaveProfile] = saveProfile();

    const { error } = readCapture();
    const [, ...callersOfTopFrame] = readLocations(error);
    expect(error).toMatchObject({
      message,
      name: 'TypeError',
      nativeStackAndroid: ['frame'],
    });
    expect(callersOfTopFrame.slice(0, 3)).toEqual(callersOfSaveProfile.slice(0, 3));
    expect(error.stack?.split('\n').every((line) => line.startsWith('    at '))).toBe(true);
  });

  it.each([
    { name: 'an object', error: { message: 'row not found' }, message: 'row not found' },
    { name: 'a string', error: 'timeout', message: 'timeout' },
    { name: 'null', error: null, message: 'Failed to save' },
  ])('sends an Error for $name', ({ error, message }) => {
    report({ error });

    expect(readCapture().error).toBeInstanceOf(Error);
    expect(readCapture().error.message).toBe(message);
  });

  it('sends the same error once', () => {
    const error = new Error('broken');

    report({ error });
    report({ error });

    expect(Sentry.captureException).toHaveBeenCalledTimes(1);
  });

  it('leaves a breadcrumb for an expected failure and sends no event', () => {
    report({ error: new KnownError({ code: 'OFFLINE', isExpected: true }) });

    expect(Sentry.captureException).not.toHaveBeenCalled();
    expect(Sentry.addBreadcrumb).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Failed to save',
        data: { source: 'test', code: 'OFFLINE', status: undefined },
      }),
    );
  });

  it('compiles only with a closed set of messages', () => {
    const provider = 'apple' as 'apple' | 'google';
    const userId = 'user-1' as string;

    reportError({ message: `Failed to link ${provider}`, error: new Error('broken') });
    // @ts-expect-error The id would give each user a separate issue.
    reportError({ message: `Failed to load ${userId}`, error: new Error('broken') });
    // @ts-expect-error A plain string can hold anything.
    reportError({ message: userId, error: new Error('broken') });

    expect(readCapture().captureContext.tags).toEqual({ operation: 'Failed to link apple' });
  });

  describe('enrichEvent', () => {
    it('adds the tags and the group of an error that nobody caught', () => {
      const originalException = new KnownError({ code: 'E1', groupBy: ['apple'] });

      expect(enrichEvent(event, { originalException })).toEqual({
        type: undefined,
        tags: { route: 'home', 'error.source': 'test', 'error.code': 'E1' },
        fingerprint: ['unhandled', 'test', 'E1', 'apple'],
      });
    });

    it('drops an expected failure that nobody caught, and leaves a breadcrumb', () => {
      const originalException = new KnownError({ code: 'OFFLINE', isExpected: true });

      expect(enrichEvent(event, { originalException })).toBeNull();
      expect(Sentry.addBreadcrumb).toHaveBeenCalledWith(
        expect.objectContaining({ data: { source: 'test', code: 'OFFLINE', status: undefined } }),
      );
    });

    it.each([
      {
        name: 'an event that reportError made',
        input: { ...event, tags: { operation: 'Failed to save' } },
        originalException: new KnownError({ code: 'E1' }),
      },
      { name: 'an unknown error', input: event, originalException: new Error('broken') },
    ])('does not change $name', ({ input, originalException }) => {
      expect(enrichEvent(input, { originalException })).toBe(input);
    });
  });
});
