import * as SplashScreen from 'expo-splash-screen';

import { useGetSessionState } from '@/application/auth';
import { bootstrapApp } from '@/infra/bootstrap';
import { config } from '@/infra/config';
import { Logger } from '@/infra/logger';
import { useIsBootstrappingApplication } from '@/infra/store';
import { act, renderHook } from '@/testing';

import { useBootstrapApp } from '../useBootstrapApp';

jest.mock('@/infra/bootstrap', () => ({ bootstrapApp: jest.fn() }));
jest.mock('@/infra/store', () => ({
  useIsBootstrappingApplication: jest.fn(),
}));
jest.mock('@/application/auth', () => ({ useGetSessionState: jest.fn() }));

describe('useBootstrapApp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    config.isStorybookEnabled = false;
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(true);
  });

  it('skips SDK setup in Storybook but waits for application readiness', async () => {
    config.isStorybookEnabled = true;
    const { result, rerender } = await renderHook(useBootstrapApp);

    await act(() => {
      result.current.onLayoutRootView();
    });

    expect(useGetSessionState).toHaveBeenCalledWith();
    expect(bootstrapApp).not.toHaveBeenCalled();
    expect(result.current.isAppReady).toBe(false);
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(false);
    await rerender({});
    expect(result.current.isAppReady).toBe(true);
    expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
  });

  it('opens the app when the SDK setup throws', async () => {
    const error = new Error('SDK setup failed');
    jest.mocked(bootstrapApp).mockImplementationOnce(() => {
      throw error;
    });
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(false);
    const { result } = await renderHook(useBootstrapApp);

    await act(() => {
      result.current.onLayoutRootView();
    });

    expect(result.current.isAppReady).toBe(true);
    expect(Logger.error).toHaveBeenCalledWith({
      error,
      message: 'Failed to set up the app SDKs',
    });
  });
});
