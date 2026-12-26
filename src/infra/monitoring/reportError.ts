import type { Event, ReactNativeOptions } from '@sentry/react-native';
import * as Sentry from '@sentry/react-native';

import type { DescribeFailure, ErrorReport, Failure } from './failure.types';

type BeforeSend = NonNullable<ReactNativeOptions['beforeSend']>;

const MAX_CAUSES = 5;
// On Android, the error of an Expo module has one frame: its own constructor, `CodedError`.
const STACK_FRAME = /^\s+at (?!CodedError\b)/mu;
// reportError and Logger.error. Sentry then shows the caller as the top frame.
const REPORTER_FRAMES = 2;

let describers: readonly DescribeFailure[] = [];

const captureState = new WeakMap<object, 'requested' | 'accepted'>();

export const setFailureDescribers = (nextDescribers: readonly DescribeFailure[]): void => {
  describers = nextDescribers;
};

const isObject = (value: unknown): value is object => typeof value === 'object' && value !== null;

const getErrorChain = (error: unknown): unknown[] => {
  const chain = [error];
  let current = error;

  while (chain.length <= MAX_CAUSES && isObject(current) && 'cause' in current && current.cause) {
    current = current.cause;
    chain.push(current);
  }

  return chain;
};

const describeFailure = (error: unknown): Failure | null => {
  for (const describer of describers) {
    const failure = describer(error);

    if (failure) {
      return failure;
    }
  }

  return null;
};

const describeErrorChain = (error: unknown) => {
  let failure: Failure | null = null;

  for (const link of getErrorChain(error)) {
    const description = describeFailure(link);
    failure ??= description;

    if (description?.safeMessage !== undefined) {
      return { failure, safeMessage: description.safeMessage };
    }
  }

  return { failure, safeMessage: undefined };
};

const hasFrames = (error: unknown): error is Error =>
  error instanceof Error && STACK_FRAME.test(error.stack ?? '');

export const readErrorMessage = (error: unknown): string | null => {
  if (typeof error === 'string') {
    return error;
  }

  return isObject(error) && 'message' in error && typeof error.message === 'string'
    ? error.message
    : null;
};

// Sentry also reads the lines of a long message as frames, so the message stays out of the stack.
const readCallerStack = ({ stack = '' }: Error): string =>
  stack
    .split('\n')
    .filter((line) => STACK_FRAME.test(line))
    .slice(REPORTER_FRAMES)
    .join('\n');

interface MissingStack {
  error: unknown;
  message: string;
  stack: string;
}

const withStack = ({ error, message, stack }: MissingStack): Error => {
  const wrapped = new Error(message);

  // The copy keeps `nativeStackAndroid`, which Sentry reads only from the error it captures.
  return error instanceof Error
    ? Object.assign(wrapped, error, { name: error.name, message, cause: error.cause, stack })
    : Object.assign(wrapped, { stack });
};

const leaveBreadcrumb = (message: string, { source, code, status }: Failure): void => {
  Sentry.addBreadcrumb({
    category: 'expected-failure',
    level: 'info',
    message,
    data: { source, code, status },
  });
};

const toTags = ({ source, code, status, requestId, tags }: Failure): Record<string, string> => ({
  'error.source': source,
  ...(code && { 'error.code': code }),
  ...(status !== undefined && { 'http.status': String(status) }),
  ...(requestId && { request_id: requestId }),
  ...tags,
});

interface Grouping {
  error: Error;
  failure: Failure | null;
  groupBy?: string[];
  isWrapped: boolean;
  message: string;
}

const getFingerprint = ({
  error,
  failure,
  groupBy = [],
  isWrapped,
  message,
}: Grouping): string[] | undefined => {
  const groups = [...(failure?.groupBy ?? []), ...groupBy];

  if (failure?.code) {
    return [message, failure.source, failure.code, ...groups];
  }

  if (isWrapped) {
    return [message, error.name, ...groups];
  }

  return groups.length > 0 ? ['{{ default }}', ...groups] : undefined;
};

export const reportError = <Text extends string>(report: ErrorReport<Text>): void => {
  const { context, error, groupBy, level = 'error', tags } = report;
  const message: string = report.message;

  if (isObject(error) && captureState.has(error)) {
    return;
  }

  const { failure, safeMessage } = describeErrorChain(error);

  if (failure?.isExpected) {
    leaveBreadcrumb(message, failure);

    return;
  }

  const isWrapped = !hasFrames(error);
  // A release build inlines the helpers of this file. If one of them made this Error, the stack
  // would have one frame less, and Sentry would lose the caller.
  const captured = isWrapped
    ? withStack({
        error,
        message: safeMessage ?? readErrorMessage(error) ?? message,
        stack: readCallerStack(new Error(message)),
      })
    : error;

  if (isObject(error)) {
    captureState.set(error, 'requested');
  }

  Sentry.captureException(captured, {
    captureContext: {
      level,
      tags: { operation: message, ...(failure && toTags(failure)), ...tags },
      contexts: { details: context },
      fingerprint: getFingerprint({ error: captured, failure, groupBy, isWrapped, message }),
    },
    mechanism: { handled: true, type: 'logger' },
    originalException: error,
  });
};

const sanitizeEvent = (event: Event, safeMessage: string | undefined): Event => {
  const { __serialized__: _rawObject, ...extras } = event.extra ?? {};
  const safeEvent = _rawObject === undefined ? event : { ...event, extra: extras };
  if (safeMessage === undefined) {
    return safeEvent;
  }

  return {
    ...safeEvent,
    ...(event.message && { message: safeMessage }),
    exception: {
      ...event.exception,
      values: event.exception?.values?.map((exception) => ({ ...exception, value: safeMessage })),
    },
  };
};

export const enrichEvent = (
  event: Event,
  { originalException }: Parameters<BeforeSend>[1],
): Event | null => {
  if (event.type !== undefined) {
    return event;
  }

  const { failure, safeMessage } = describeErrorChain(originalException);

  if (event.tags?.operation || !failure) {
    return sanitizeEvent(event, safeMessage);
  }

  if (failure.isExpected) {
    leaveBreadcrumb('An expected failure was not caught', failure);

    return null;
  }

  return sanitizeEvent(
    {
      ...event,
      tags: { ...event.tags, ...toTags(failure) },
      ...(failure.code && {
        fingerprint: ['unhandled', failure.source, failure.code, ...(failure.groupBy ?? [])],
      }),
    },
    safeMessage,
  );
};

export const sendOnce: BeforeSend = (event, { originalException }) => {
  if (isObject(originalException)) {
    if (captureState.get(originalException) === 'accepted') {
      return null;
    }

    // Sentry can reject the logger's capture if it already queued the same Error.
    // Claim the object here so neither capture can cancel the only event in flight.
    captureState.set(originalException, 'accepted');
  }

  return event;
};
