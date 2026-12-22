import type { QueryClient } from '@tanstack/react-query';
import { hydrate } from '@tanstack/react-query';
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

  it('keeps the tokens of a later refresh when an older query retry is unauthorized', async () => {
    const firstRefresh = deferRefresh();
    const slowRetry = Promise.withResolvers<string>();
    const queryFn = unauthorizedOnce().mockReturnValueOnce(slowRetry.promise);
    void queryClient.fetchQuery({ queryFn, queryKey: ['slow'] }).catch(() => undefined);
    await flush();
    await send(jest.fn().mockRejectedValue(new Error('401 Unauthorized')));
    firstRefresh.resolve(refreshedTokens);
    await flush();
    jest.mocked(refreshToken).mockResolvedValue(nextUserTokens);
    await send(unauthorizedOnce());

    slowRetry.reject(new Error('401 Unauthorized'));
    await flush();

    await expect(readTokens()).resolves.toEqual(nextUserSession);
  });

  it.each([
    { expected: noTokens, name: 'nobody is signed in', startNextSession: () => Promise.resolve() },
    {
      expected: nextUserSession,
      name: 'the next user is signed in',
      startNextSession: () => signIn(nextUserTokens),
    },
  ])(
    'drops a mutation of the previous user that is unauthorized when $name',
    async ({ expected, startNextSession }) => {
      jest.mocked(refreshToken).mockResolvedValue(refreshedTokens);
      const response = Promise.withResolvers<string>();
      const request = jest.fn().mockReturnValueOnce(response.promise).mockResolvedValue('data');
      await send(request);

      await signOut();
      await startNextSession();
      response.reject(new Error('401 Unauthorized'));
      await flush();

      await expect(readTokens()).resolves.toEqual(expected);
      expect(request).toHaveBeenCalledTimes(1);
    },
  );

  it('drops a query of the previous user that is unauthorized after the next sign-in', async () => {
    jest.mocked(refreshToken).mockResolvedValue(refreshedTokens);
    const response = Promise.withResolvers<string>();
    const queryFn = jest.fn().mockReturnValueOnce(response.promise).mockResolvedValue('data');
    void queryClient.fetchQuery({ queryFn, queryKey: ['profile'] }).catch(() => undefined);
    await flush();

    await signOut();
    await signIn(nextUserTokens);
    response.reject(new Error('401 Unauthorized'));
    await flush();

    await expect(readTokens()).resolves.toEqual(nextUserSession);
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it('refreshes for a mutation sent before the sign-in and unauthorized after it', async () => {
    await signOut();
    const response = Promise.withResolvers<string>();
    const request = jest.fn().mockReturnValueOnce(response.promise).mockResolvedValue('data');
    await send(request);

    await signIn({ accessToken: 'signed-in-access', refreshToken: 'signed-in-refresh' });
    jest.mocked(refreshToken).mockResolvedValue(nextUserTokens);
    response.reject(new Error('401 Unauthorized'));
    await flush();

    await expect(readTokens()).resolves.toEqual(nextUserSession);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('refreshes for a mutation sent before an earlier refresh and unauthorized after it', async () => {
    const response = Promise.withResolvers<string>();
    const request = jest.fn().mockReturnValueOnce(response.promise).mockResolvedValue('data');
    await send(request);
    jest.mocked(refreshToken).mockResolvedValue(refreshedTokens);
    await send(unauthorizedOnce());

    response.reject(new Error('401 Unauthorized'));
    await flush();

    expect(request).toHaveBeenCalledTimes(2);
  });

  it('refreshes for the same mutation when it is sent again in the next session', async () => {
    const request = jest
      .fn()
      .mockResolvedValueOnce('data')
      .mockRejectedValueOnce(new Error('401 Unauthorized'))
      .mockResolvedValue('data');
    const mutation = queryClient.getMutationCache().build(queryClient, { mutationFn: request });
    await mutation.execute(undefined);
    await signOut();
    await signIn(refreshedTokens);
    jest.mocked(refreshToken).mockResolvedValue(nextUserTokens);

    await mutation.execute(undefined).catch(() => undefined);
    await flush();

    await expect(readTokens()).resolves.toEqual(nextUserSession);
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('refreshes for a paused mutation restored from storage', async () => {
    jest.mocked(refreshToken).mockResolvedValue(nextUserTokens);
    const request = unauthorizedOnce();
    queryClient.setMutationDefaults(['save'], { mutationFn: request });
    hydrate(queryClient, {
      mutations: [
        {
          mutationKey: ['save'],
          state: {
            context: undefined,
            data: undefined,
            error: null,
            failureCount: 0,
            failureReason: null,
            isPaused: true,
            status: 'pending',
            submittedAt: 0,
            variables: undefined,
          },
        },
      ],
      queries: [],
    });

    await queryClient.resumePausedMutations();
    await flush();

    await expect(readTokens()).resolves.toEqual(nextUserSession);
    expect(request).toHaveBeenCalledTimes(2);
  });
});
