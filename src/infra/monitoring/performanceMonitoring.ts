import * as Sentry from '@sentry/react-native';

export const PerformanceMonitoring = {
  startIndependentTransaction: (context: Parameters<typeof Sentry.startInactiveSpan>[0]) =>
    Sentry.startInactiveSpan(context),

  startTransaction: <T>(
    context: Parameters<typeof Sentry.startSpan>[0],
    callback: (span: Sentry.Span | undefined) => T,
  ) => Sentry.startSpan(context, callback),
};
