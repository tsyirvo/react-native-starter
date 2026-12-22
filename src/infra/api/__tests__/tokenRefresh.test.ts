import type { QueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';

import { act } from '@/testing';

import { createQueryClient } from '../queryClient';
import {
  clearAccessAndRefreshTokens,
  getAuthorizationHeader,
  refreshToken,
  saveNewAccessToken,
  saveNewRefreshToken,
} from '../token';

jest.mock('../token', () => ({
  ...jest.requireActual<typeof import('../token')>('../token'),
  refreshToken: jest.fn(),
}));

type Tokens = Awaited<ReturnType<typeof refreshToken>>;

const refreshedTokens = { accessToken: 'refreshed-access', refreshToken: 'refreshed-refresh' };
const nextUserTokens = { accessToken: 'next-access', refreshToken: 'next-refresh' };

const storedTokens = new Map<string, string>();
let queryClient: QueryClient;

const flush = () => act(() => jest.advanceTimersByTimeAsync(0));

const signIn = async (tokens: Tokens) => {
  await saveNewAccessToken(tokens.accessToken);
  await saveNewRefreshToken(tokens.refreshToken);
};

const signOut = () => {
  queryClient.clear();

  return clearAccessAndRefreshTokens();
};

const deferRefresh = () => {
  const refresh = Promise.withResolvers<Tokens>();
  jest.mocked(refreshToken).mockReturnValueOnce(refresh.promise);

  return refresh;
};

const send = async (request: () => Promise<string>) => {
  void queryClient
    .getMutationCache()
    .build(queryClient, { mutationFn: request })
    .execute(undefined)
    .catch(() => undefined);
  await flush();
};

const unauthorizedOnce = () =>
  jest.fn().mockRejectedValueOnce(new Error('401 Unauthorized')).mockResolvedValue('data');

const readTokens = async () => ({
  header: await getAuthorizationHeader(),
  stored: Object.fromEntries(storedTokens),
});

const noTokens = { header: '', stored: {} };
const nextUserSession = {
  header: 'Bearer next-access',
  stored: { jwtToken: 'next-access', refreshToken: 'next-refresh' },
};

describe('token refresh across a sign-out', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    queryClient = createQueryClient();
    storedTokens.clear();
    jest.mocked(refreshToken).mockReset();
    jest
      .mocked(SecureStore.getItemAsync)
      .mockImplementation((key) => Promise.resolve(storedTokens.get(key) ?? null));
    jest.mocked(SecureStore.setItemAsync).mockImplementation((key, value) => {
      storedTokens.set(key, value);

      return Promise.resolve();
    });
    jest.mocked(SecureStore.deleteItemAsync).mockImplementation((key) => {
      storedTokens.delete(key);

      return Promise.resolve();
    });
    await signIn({ accessToken: 'expired-access', refreshToken: 'expired-refresh' });
  });

  afterEach(async () => {
    await signOut();
    jest.useRealTimers();
  });

  it('saves no token and retries no request when the user signs out during the refresh', async () => {
    const refresh = deferRefresh();
    const request = unauthorizedOnce();
    await send(request);

    await signOut();
    refresh.resolve(refreshedTokens);
    await flush();

    await expect(readTokens()).resolves.toEqual(noTokens);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('leaves no token when the user signs out while the refreshed tokens are written', async () => {
    const write = Promise.withResolvers<void>();
    jest.mocked(SecureStore.setItemAsync).mockImplementation(async (key, value) => {
      await write.promise;
      storedTokens.set(key, value);
    });
    const refresh = deferRefresh();
    const request = unauthorizedOnce();
    await send(request);
    refresh.resolve(refreshedTokens);
    await flush();

    const signedOut = signOut();
    await flush();
    write.resolve();
    await signedOut;
    await flush();

    await expect(readTokens()).resolves.toEqual(noTokens);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it.each([
    {
      name: 'succeeds',
      settle: (refresh: PromiseWithResolvers<Tokens>) => refresh.resolve(refreshedTokens),
    },
    {
      name: 'fails',
      settle: (refresh: PromiseWithResolvers<Tokens>) => refresh.reject(new Error('expired')),
    },
  ])('keeps the tokens of the next user when the old refresh $name', async ({ settle }) => {
    const refresh = deferRefresh();
    await send(unauthorizedOnce());
    await signOut();
    await signIn(nextUserTokens);

    settle(refresh);
    await flush();

    await expect(readTokens()).resolves.toEqual(nextUserSession);
  });

  it('refreshes once for the next user while the old refresh is pending', async () => {
    const oldRefresh = deferRefresh();
    await send(unauthorizedOnce());
    await signOut();
    await signIn({ accessToken: 'expired-next', refreshToken: 'expired-next' });

    const nextRefresh = deferRefresh();
    const firstRequest = unauthorizedOnce();
    const secondRequest = unauthorizedOnce();
    await send(firstRequest);
    oldRefresh.resolve(refreshedTokens);
    await flush();
    expect(firstRequest).toHaveBeenCalledTimes(1);
    await send(secondRequest);
    nextRefresh.resolve(nextUserTokens);
    await flush();

    await expect(readTokens()).resolves.toEqual(nextUserSession);
    expect(firstRequest).toHaveBeenCalledTimes(2);
    expect(secondRequest).toHaveBeenCalledTimes(2);
    expect(refreshToken).toHaveBeenCalledTimes(2);
  });

  it('keeps the tokens of the next user when a retry of the previous user is unauthorized', async () => {
    const refresh = deferRefresh();
    const retry = Promise.withResolvers<string>();
    const request = unauthorizedOnce().mockReturnValueOnce(retry.promise);
    await send(request);
    refresh.resolve(refreshedTokens);
    await flush();
    expect(request).toHaveBeenCalledTimes(2);

    await signOut();
    await signIn(nextUserTokens);
    retry.reject(new Error('401 Unauthorized'));
    await flush();

    await expect(readTokens()).resolves.toEqual(nextUserSession);
  });
});
