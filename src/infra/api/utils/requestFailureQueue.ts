import type { Mutation, Query } from '@tanstack/react-query';

import { Logger } from '$infra/logger';

import {
  clearAccessAndRefreshTokens,
  refreshToken as requestNewAccessToken,
  saveNewAccessToken,
  saveNewRefreshToken,
} from '../token';

interface UnauthorizedQuery {
  query: Query<unknown, unknown, unknown>;
}

interface UnauthorizedMutation {
  mutation: Mutation<unknown, unknown>;
  variables: unknown;
}

type UnauthorizedRequest = UnauthorizedQuery | UnauthorizedMutation;

let isRefreshing = false;
let requestsToRetry: UnauthorizedRequest[] = [];
const retryingRequests = new WeakSet<object>();

const getCacheEntry = (request: UnauthorizedRequest) =>
  'query' in request ? request.query : request.mutation;

const clearTokens = async () => {
  try {
    await clearAccessAndRefreshTokens();
  } catch (error) {
    Logger.error({
      error,
      message: 'Error while clearing the tokens',
    });
  }
};

const retryRequest = async (request: UnauthorizedRequest) => {
  const cacheEntry = getCacheEntry(request);

  retryingRequests.add(cacheEntry);

  try {
    await ('query' in request
      ? request.query.fetch()
      : request.mutation.execute(request.variables));
  } catch (error) {
    Logger.error({
      error,
      message: 'Error while retrying a request after a token refresh',
    });
  } finally {
    retryingRequests.delete(cacheEntry);
  }
};

const takeRequestsToRetry = () => {
  const requests = requestsToRetry;

  isRefreshing = false;
  requestsToRetry = [];

  return requests;
};

export const refreshAccessTokenAndRetry = async (request: UnauthorizedRequest) => {
  if (retryingRequests.has(getCacheEntry(request))) {
    await clearTokens();

    return;
  }

  requestsToRetry.push(request);

  if (isRefreshing) {
    return;
  }

  isRefreshing = true;

  try {
    const { accessToken, refreshToken } = await requestNewAccessToken();

    await Promise.all([saveNewAccessToken(accessToken), saveNewRefreshToken(refreshToken)]);
  } catch (error) {
    takeRequestsToRetry();
    Logger.error({
      error,
      message: 'Error while refreshing the access token',
    });
    await clearTokens();

    return;
  }

  await Promise.all(takeRequestsToRetry().map(retryRequest));
};
