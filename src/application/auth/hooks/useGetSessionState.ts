import { useEffect, useRef } from 'react';

import { Logger } from '@/infra/logger';
import { setIsBootstrappingApplication } from '@/infra/store';

import { useGetUserSession } from './useGetUserSession';

export const useGetSessionState = () => {
  const hasEndedBootstrapRef = useRef(false);

  const { isFetched, isError, error, failureCount } = useGetUserSession();

  useEffect(() => {
    if (hasEndedBootstrapRef.current || !isFetched) {
      return;
    }

    hasEndedBootstrapRef.current = true;

    if (isError) {
      Logger.dev('Failed to fetch session on app bootstrap. Continuing without a session.', {
        error,
        failureCount,
        isError,
        isFetched,
      });
    }

    // TODO(prod): Restore authentication when a real session query exists.
    setIsBootstrappingApplication(false);
  }, [isFetched, isError, error, failureCount]);
};
