import { Logger } from '@/infra/logger';

import {
  clearAccessAndRefreshTokens,
  refreshToken as requestNewAccessToken,
  saveNewAccessToken,
  saveNewRefreshToken,
} from '../token';

interface UnauthorizedRequest {
  cacheEntry: object;
  retry: () => Promise<unknown>;
}

let isRefreshing = false;
let requestsToRetry = new Map<object, UnauthorizedRequest>();
const retryingEntries = new WeakSet<object>();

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

const retryRequest = async ({ cacheEntry, retry }: UnauthorizedRequest) => {
  retryingEntries.add(cacheEntry);

  try {
    await retry();
  } catch (error) {
    Logger.error({
      error,
      message: 'Error while retrying a request after a token refresh',
    });
  } finally {
    retryingEntries.delete(cacheEntry);
  }
};

const endRefreshAndTakeRequests = () => {
  const requests = requestsToRetry;

  isRefreshing = false;
  requestsToRetry = new Map();

  return [...requests.values()];
};

export const refreshAccessTokenAndRetry = async (request: UnauthorizedRequest) => {
  if (retryingEntries.has(request.cacheEntry)) {
    await clearTokens();

    return;
  }

  requestsToRetry.set(request.cacheEntry, request);

  if (isRefreshing) {
    return;
  }

  isRefreshing = true;

  try {
    const { accessToken, refreshToken } = await requestNewAccessToken();

    await Promise.all([saveNewAccessToken(accessToken), saveNewRefreshToken(refreshToken)]);
  } catch (error) {
    endRefreshAndTakeRequests();
    Logger.error({
      error,
      message: 'Error while refreshing the access token',
    });
    await clearTokens();

    return;
  }

  await Promise.all(endRefreshAndTakeRequests().map(retryRequest));
};
