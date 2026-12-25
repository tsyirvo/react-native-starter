import { useFeatureFlagResult } from 'posthog-react-native';

import { renderHook } from '@/testing';

import { useGetRemoteConfig } from '../useGetRemoteConfig';

type FlagPayload = NonNullable<ReturnType<typeof useFeatureFlagResult>>['payload'];

const setPayload = (payload: FlagPayload) => {
  jest.mocked(useFeatureFlagResult).mockReturnValue({
    enabled: true,
    key: 'last-supported-app-version',
    payload,
    variant: undefined,
  });
};

describe('useGetRemoteConfig', () => {
  it('returns the payload of the flag', async () => {
    setPayload({ type: 'version', version: '3.4.5' });

    const { result } = await renderHook(() => useGetRemoteConfig('last-supported-app-version'));

    expect(result.current).toEqual({ version: '3.4.5' });
  });

  it('returns the version of a payload that has no type', async () => {
    setPayload({ version: '3.4.5' });

    const { result } = await renderHook(() => useGetRemoteConfig('last-supported-app-version'));

    expect(result.current).toEqual({ version: '3.4.5' });
  });

  it.each<{ payload: FlagPayload; reason: string }>([
    { payload: undefined, reason: 'is absent' },
    { payload: null, reason: 'is null' },
    { payload: { type: 'version', version: '2.1' }, reason: 'has a version with two numbers' },
    { payload: { type: 'version' }, reason: 'has no version' },
    { payload: { offering: 'selected', type: 'offering' }, reason: 'belongs to another flag' },
  ])('returns the default when the payload $reason', async ({ payload }) => {
    setPayload(payload);

    const { result } = await renderHook(() => useGetRemoteConfig('last-supported-app-version'));

    expect(result.current).toEqual({ version: '2.0.0' });
  });
});
