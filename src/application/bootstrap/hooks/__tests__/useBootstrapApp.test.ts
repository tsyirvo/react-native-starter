import * as SplashScreen from 'expo-splash-screen';

import { useGetSessionState } from '@/application/auth';
import { bootstrapApp } from '@/infra/bootstrap';
import { config } from '@/infra/config';
import { Logger } from '@/infra/logger';
import { useIsBootstrappingApplication } from '@/infra/store';
import { act, renderHook, waitFor } from '@/testing';

import { checkForOtaUpdate } from '../../utils/checkForOtaUpdate';
import { useBootstrapApp } from '../useBootstrapApp';

jest.mock('@/infra/bootstrap', () => ({ bootstrapApp: jest.fn() }));
jest.mock('@/infra/store', () => ({
  useIsBootstrappingApplication: jest.fn(),
}));
jest.mock('@/application/auth', () => ({ useGetSessionState: jest.fn() }));
jest.mock('../../utils/checkForOtaUpdate', () => ({ checkForOtaUpdate: jest.fn() }));

describe('useBootstrapApp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    config.isStorybookEnabled = false;
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(true);
    jest.mocked(checkForOtaUpdate).mockResolvedValue(undefined);
  });

  it('skips SDK and OTA setup in Storybook but waits for application readiness', async () => {
    config.isStorybookEnabled = true;
    const { result, rerender } = await renderHook(useBootstrapApp);

    await act(async () => {
      result.current.onLayoutRootView();
      await Promise.resolve();
    });

    expect(useGetSessionState).toHaveBeenCalledWith();
    expect(bootstrapApp).not.toHaveBeenCalled();
    expect(checkForOtaUpdate).not.toHaveBeenCalled();
    expect(result.current.isAppReady).toBe(false);
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(false);
    await rerender({});
    expect(result.current.isAppReady).toBe(true);
    expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
  });

  it('initializes SDKs and checks for updates before hiding when both paths are ready', async () => {
    let finishUpdate: (() => void) | undefined;
    jest.mocked(checkForOtaUpdate).mockReturnValue(
      new Promise<void>((resolve) => {
        finishUpdate = resolve;
      }),
    );
    const { result, rerender } = await renderHook(useBootstrapApp);

    await act(() => {
      result.current.onLayoutRootView();
    });

    expect(bootstrapApp).toHaveBeenCalledTimes(1);
    expect(checkForOtaUpdate).toHaveBeenCalledTimes(1);
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(false);
    await rerender({});
    expect(result.current.isAppReady).toBe(false);
    expect(SplashScreen.hide).not.toHaveBeenCalled();

    await act(async () => {
      finishUpdate?.();
      await Promise.resolve();
    });

    await waitFor(() => expect(result.current.isAppReady).toBe(true));
    expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
  });

  it('opens the app and checks for updates when the SDK setup throws', async () => {
    const error = new Error('SDK setup failed');
    jest.mocked(bootstrapApp).mockImplementationOnce(() => {
      throw error;
    });
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(false);
    const { result } = await renderHook(useBootstrapApp);

    await act(async () => {
      result.current.onLayoutRootView();
      await Promise.resolve();
    });

    expect(result.current.isAppReady).toBe(true);
    expect(checkForOtaUpdate).toHaveBeenCalledTimes(1);
    expect(Logger.error).toHaveBeenCalledWith({
      error,
      message: 'Failed to set up the app SDKs',
    });
  });
});
