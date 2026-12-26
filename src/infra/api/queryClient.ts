import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { MutationKey, QueryKey } from '@tanstack/react-query';
import { MutationCache, matchQuery, QueryCache, QueryClient } from '@tanstack/react-query';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';

import { Logger } from '@/infra/logger';
import { QueryClientStorage, storageKeys } from '@/infra/storage';

import { GC_TIME, STALE_TIME, THIRTY_DAYS } from './constants/queryClient.constants';
import { getTokenSessionId } from './token';
import { refreshAccessTokenAndRetry } from './utils/requestFailureQueue';

const asyncStoragePersister = createAsyncStoragePersister({
  key: storageKeys.queryStorage.id,
  storage: QueryClientStorage,
});

export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  buster: 'v1',
  maxAge: THIRTY_DAYS,
  persister: asyncStoragePersister,
};

interface CacheFailure {
  error: Error;
  key: MutationKey | QueryKey | undefined;
  message: 'Error while performing a mutation' | 'Error while performing a query';
}

// The cache learns of a failure before the caller does, and Sentry gets only the first report of
// an error. Without the delay, this general report replaces the more detailed one of the caller.
const reportAfterCaller = ({ error, key, message }: CacheFailure): void => {
  // Only the first part of a key: the other parts can hold user data.
  const name = String(key?.[0] ?? 'unnamed');

  setTimeout(() => {
    Logger.error({ error, groupBy: [name], message, tags: { 'data.key': name } });
  }, 0);
};

export const createQueryClient = () => {
  const mutationSessionIds = new WeakMap<object, number>();

  const client = new QueryClient({
    defaultOptions: {
      mutations: {
        retry: false,
      },
      queries: {
        gcTime: GC_TIME, // 24 hours
        refetchOnWindowFocus: false,
        retry: false,
        staleTime: STALE_TIME, // 5 minutes
      },
    },
    mutationCache: new MutationCache({
      // biome-ignore lint/complexity/useMaxParams: TanStack Query sets the signature of `onError`.
      onError: (error, variables, _, mutation) => {
        // TODO(prod): Properly handle 401 errors based on API response
        if (error.message === '401 Unauthorized') {
          const currentSessionId = getTokenSessionId();
          // TanStack Query does not call `onMutate` for a paused mutation that it restores from storage.
          const mutationSessionId = mutationSessionIds.get(mutation) ?? currentSessionId;

          if (mutationSessionId !== currentSessionId) {
            return;
          }

          void refreshAccessTokenAndRetry({
            cacheEntry: mutation,
            retry: () => mutation.execute(variables),
          });
        } else {
          reportAfterCaller({
            error,
            key: mutation.options.mutationKey,
            message: 'Error while performing a mutation',
          });
        }
      },
      onMutate: (_variables, mutation) => {
        mutationSessionIds.set(mutation, getTokenSessionId());
      },
      // biome-ignore lint/complexity/useMaxParams: TanStack Query sets the signature of `onSuccess`.
      onSuccess: (_data, _variables, _context, mutation) => {
        const queriesToInvalidate = mutation.meta?.invalidates;

        if (queriesToInvalidate?.length) {
          client
            .invalidateQueries({
              predicate: (query) =>
                // invalidate all matching tags at once or nothing if no meta is not provided
                queriesToInvalidate.some((queryKey) => matchQuery({ queryKey }, query)),
            })
            .catch((error: unknown) => {
              Logger.error({
                error,
                message: 'Error while invalidating queries after a mutation',
              });
            });
        }
      },
    }),
    queryCache: new QueryCache({
      onError: (error, query) => {
        // TODO(prod): Properly handle 401 errors based on API response
        if (error.message === '401 Unauthorized') {
          void refreshAccessTokenAndRetry({
            cacheEntry: query,
            retry: () => {
              // A fetch in flight can carry the old token. `fetch` joins that fetch and sends no new request.
              void query.cancel({ silent: true });

              return query.fetch();
            },
          });
        } else {
          reportAfterCaller({
            error,
            key: query.queryKey,
            message: 'Error while performing a query',
          });
        }
      },
    }),
  });

  return client;
};

export const queryClient = createQueryClient();
