import { Logger } from '@/infra/logger';

import {
  clearAccessAndRefreshTokens,
  getTokenSessionId,
  refreshToken as requestNewAccessToken,
  saveNewAccessToken,
  saveNewRefreshToken,
} from '../token';

interface UnauthorizedRequest {
  cacheEntry: object;
  retry: () => Promise<unknown>;
}

interface TokenRefresh {
  requests: Map<object, UnauthorizedRequest>;
  sessionId: number;
}

let currentRefresh: TokenRefresh | null = null;
const retrySessionIds = new WeakMap<object, number>();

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
  retrySessionIds.set(cacheEntry, getTokenSessionId());

  try {
    await retry();
  } catch (error) {
    Logger.error({
      error,
      message: 'Error while retrying a request after a token refresh',
    });
  } finally {
    retrySessionIds.delete(cacheEntry);
  }
};

const refreshTokens = async (sessionId: number) => {
  try {
    const { accessToken, refreshToken } = await requestNewAccessToken();

    if (sessionId === getTokenSessionId()) {
      await Promise.all([saveNewAccessToken(accessToken), saveNewRefreshToken(refreshToken)]);
    }
  } catch (error) {
    Logger.error({
      error,
      message: 'Error while refreshing the access token',
    });

    if (sessionId === getTokenSessionId()) {
      await clearTokens();
    }
  }
};

export const refreshAccessTokenAndRetry = async (request: UnauthorizedRequest) => {
  const sessionId = getTokenSessionId();
  const retrySessionId = retrySessionIds.get(request.cacheEntry);

  if (retrySessionId !== undefined) {
    if (retrySessionId === sessionId) {
      await clearTokens();
    }

    return;
  }

  if (currentRefresh?.sessionId === sessionId) {
    currentRefresh.requests.set(request.cacheEntry, request);

    return;
  }

  const refresh: TokenRefresh = {
    requests: new Map([[request.cacheEntry, request]]),
    sessionId,
  };
  currentRefresh = refresh;

  await refreshTokens(sessionId);

  // A refresh of a newer session can replace this one while it is pending.
  if (currentRefresh === refresh) {
    currentRefresh = null;
  }

  // A sign-out or a failed refresh clears the tokens, which ends the session.
  if (sessionId !== getTokenSessionId()) {
    return;
  }

  await Promise.all([...refresh.requests.values()].map(retryRequest));
};
