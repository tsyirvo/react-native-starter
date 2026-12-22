import type { QueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';

import { Logger } from '@/infra/logger';
import { sleep } from '@/shared/utils';
import { act } from '@/testing';

import { createQueryClient } from '../queryClient';
import { getAuthorizationHeader } from '../token';

let queryClient: QueryClient;

const unauthorized = () => new Error('401 Unauthorized');

const settleRefreshAndRetries = () => act(() => jest.advanceTimersByTimeAsync(5000));

const runQuery = (queryFn: () => Promise<string>, name = 'profile') =>
  queryClient.fetchQuery({ queryFn, queryKey: [name] }).catch(() => undefined);

const runMutation = (mutationFn: () => Promise<string>) =>
  queryClient
    .getMutationCache()
    .build(queryClient, { mutationFn })
    .execute(undefined)
    .catch(() => undefined);

describe('queryClient on a 401', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    queryClient = createQueryClient();
    jest.mocked(SecureStore.setItemAsync).mockResolvedValue(undefined);
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
    jest.mocked(SecureStore.deleteItemAsync).mockResolvedValue(undefined);
  });

  afterEach(() => {
    queryClient.clear();
    jest.useRealTimers();
  });

  it('refreshes again after a failed refresh', async () => {
    const storageError = new Error('secure storage unavailable');
    jest.mocked(SecureStore.setItemAsync).mockRejectedValue(storageError);
    await runQuery(jest.fn().mockRejectedValue(unauthorized()), 'first');
    await settleRefreshAndRetries();

    expect(Logger.error).toHaveBeenCalledWith({
      error: storageError,
      message: 'Error while refreshing the access token',
    });
    await expect(getAuthorizationHeader()).resolves.toBe('');

    jest.mocked(SecureStore.setItemAsync).mockResolvedValue(undefined);
    await runQuery(
      jest.fn().mockRejectedValueOnce(unauthorized()).mockResolvedValue('second data'),
      'second',
    );
    await settleRefreshAndRetries();

    expect(queryClient.getQueryData(['second'])).toBe('second data');
  });

  it.each([
    { name: 'query', run: (request: () => Promise<string>) => runQuery(request) },
    { name: 'mutation', run: runMutation },
  ])('stops after one retry of a $name that stays unauthorized', async ({ run }) => {
    const error = unauthorized();
    const request = jest.fn().mockRejectedValue(error);

    await run(request);
    await settleRefreshAndRetries();

    expect(request).toHaveBeenCalledTimes(2);
    await expect(getAuthorizationHeader()).resolves.toBe('');
    expect(Logger.error).toHaveBeenCalledWith(expect.objectContaining({ error }));
  });

  it('refreshes again when a query is unauthorized long after a successful retry', async () => {
    const queryFn = jest
      .fn()
      .mockRejectedValueOnce(unauthorized())
      .mockResolvedValueOnce('first data')
      .mockRejectedValueOnce(unauthorized())
      .mockResolvedValue('latest data');
    await runQuery(queryFn);
    await settleRefreshAndRetries();

    expect(queryClient.getQueryData(['profile'])).toBe('first data');

    await queryClient.refetchQueries({ queryKey: ['profile'], type: 'all' });
    await settleRefreshAndRetries();

    expect(queryClient.getQueryData(['profile'])).toBe('latest data');
    await expect(getAuthorizationHeader()).resolves.toBe('Bearer newAccessToken');
  });

  it('refreshes once and retries every request that was unauthorized at the same time', async () => {
    const saveToken = jest.mocked(SecureStore.setItemAsync);
    await runQuery(
      jest.fn().mockRejectedValueOnce(unauthorized()).mockResolvedValue('single data'),
      'single',
    );
    await settleRefreshAndRetries();
    const writesPerRefresh = saveToken.mock.calls.length;
    expect(writesPerRefresh).toBeGreaterThan(0);
    saveToken.mockClear();

    const runs = ['first', 'second'].map((name) =>
      runQuery(
        jest.fn().mockRejectedValueOnce(unauthorized()).mockResolvedValue(`${name} data`),
        name,
      ),
    );
    await Promise.all(runs);
    await settleRefreshAndRetries();

    expect(queryClient.getQueryData(['first'])).toBe('first data');
    expect(queryClient.getQueryData(['second'])).toBe('second data');
    expect(saveToken).toHaveBeenCalledTimes(writesPerRefresh);
  });

  it('retries a query once when it is unauthorized twice during one refresh', async () => {
    const queryFn = jest
      .fn()
      .mockRejectedValueOnce(unauthorized())
      .mockRejectedValueOnce(unauthorized())
      .mockResolvedValue('latest data');
    await runQuery(queryFn);
    await queryClient.refetchQueries({ queryKey: ['profile'], type: 'all' });
    await settleRefreshAndRetries();

    expect(queryClient.getQueryData(['profile'])).toBe('latest data');
    expect(queryFn).toHaveBeenCalledTimes(3);
    expect(Logger.error).not.toHaveBeenCalled();
  });

  it('keeps the new tokens when a refetch sent before the refresh fails after it', async () => {
    const queryFn = jest
      .fn()
      .mockRejectedValueOnce(unauthorized())
      .mockImplementationOnce(async () => {
        await sleep(3000);
        throw unauthorized();
      })
      .mockResolvedValue('latest data');
    await runQuery(queryFn);
    void queryClient.refetchQueries({ queryKey: ['profile'], type: 'all' });
    await settleRefreshAndRetries();

    expect(queryClient.getQueryData(['profile'])).toBe('latest data');
    await expect(getAuthorizationHeader()).resolves.toBe('Bearer newAccessToken');
  });
});
