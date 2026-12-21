import { breadcrumbsCategory, breadcrumbType, ErrorMonitoring } from '$infra/monitoring';
import { Toaster } from '$infra/toaster';

import type { ErrorType, NetworkErrorType, UserMessageType } from './logger.types';

/* ***** *****  UI  ***** ***** */

const showToast = (userMessage?: UserMessageType) => {
  if (userMessage?.title && userMessage?.message) {
    Toaster.show({
      text1: userMessage.title,
      text2: userMessage.message,
      type: 'error',
    });
  }
};

/* ***** *****  Logging  ***** ***** */

const dev = (...data: unknown[]) => {
  if (__DEV__) {
    console.log(...data);
  }
};

const networkError = ({ description, requestData, userMessage }: NetworkErrorType) => {
  ErrorMonitoring.breadcrumbs({
    category: breadcrumbsCategory.network,
    data: {
      method: requestData.method,
      reason: requestData.reason,
      status_code: requestData.statusCode,
      url: requestData.request,
    },
    level: 'error',
    message: description,
    timestamp: Date.now(),
    type: breadcrumbType.http,
  });

  showToast(userMessage);
};

const reportError = ({
  error,
  message,
  userMessage,
  level = 'error',
  transactionName,
}: ErrorType) => {
  ErrorMonitoring.scope((scope) => {
    scope.setLevel(level);
    scope.setContext('error', { error });

    if (transactionName) {
      scope.setTransactionName(transactionName);
    }

    if (error instanceof Error) {
      scope.setContext('log', { message });
      ErrorMonitoring.exception(error);
    } else {
      ErrorMonitoring.message(message);
    }
  });

  showToast(userMessage);
  dev(message, { error });
};

export const Logger = {
  dev,
  error: reportError,
  networkError,
  showToast,
};
