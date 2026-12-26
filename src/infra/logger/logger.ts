import { ErrorMonitoring, readErrorMessage, reportError } from '@/infra/monitoring';
import { Toaster } from '@/infra/toaster';

import type { LoggedError, LoggedInfo, UserMessageType } from './logger.types';

const showToast = (userMessage?: UserMessageType) => {
  if (userMessage?.title && userMessage?.message) {
    Toaster.show({
      text1: userMessage.title,
      text2: userMessage.message,
      type: 'error',
    });
  }
};

const dev = (...data: unknown[]) => {
  if (__DEV__) {
    console.log(...data);
  }
};

const logError = <Text extends string>({ userMessage, ...report }: LoggedError<Text>) => {
  reportError<Text>(report);

  showToast(userMessage);
  dev(report.message, { error: report.error });
};

const logInfo = ({ context, error, message }: LoggedInfo) => {
  ErrorMonitoring.breadcrumbs({
    category: 'log',
    data: { ...context, error: readErrorMessage(error) },
    level: 'info',
    message,
  });

  dev(message, { error });
};

export const Logger = {
  dev,
  error: logError,
  info: logInfo,
  showToast,
};
