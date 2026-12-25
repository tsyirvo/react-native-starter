import * as SplashScreen from 'expo-splash-screen';

import { useAppAvailability } from '@/application/appAvailability';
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
jest.mock('@/application/appAvailability', () => ({ useAppAvailability: jest.fn() }));

describe('useBootstrapApp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    config.isStorybookEnabled = false;
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(true);
    jest.mocked(useAppAvailability).mockReturnValue('supported');
  });

  it('skips SDK setup in Storybook but waits for application readiness', async () => {
    config.isStorybookEnabled = true;
    const { result, rerender } = await renderHook(useBootstrapApp);

    await act(() => {
      result.current.onLayoutRootView();
    });

    expect(bootstrapApp).not.toHaveBeenCalled();
    expect(result.current.isInfraReady).toBe(true);
    expect(SplashScreen.hide).not.toHaveBeenCalled();
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(false);
    await rerender({});
    expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
  });

  it.each(['maintenance', 'updateRequired'] as const)(
    'hides the splash screen without a session when the app is blocked (%s)',
    async (availability) => {
      jest.mocked(useAppAvailability).mockReturnValue(availability);
      const { result } = await renderHook(useBootstrapApp);

      await act(() => {
        result.current.onLayoutRootView();
      });

      expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
    },
  );

  it('keeps the splash screen until the SDK setup ends', async () => {
    let endSetup: () => void = jest.fn();
    jest.mocked(bootstrapApp).mockReturnValueOnce(
      new Promise((resolve) => {
        endSetup = resolve;
      }),
    );
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(false);
    const { result } = await renderHook(useBootstrapApp);

    await act(() => {
      result.current.onLayoutRootView();
    });

    expect(result.current.isInfraReady).toBe(false);
    expect(SplashScreen.hide).not.toHaveBeenCalled();

    await act(() => {
      endSetup();
    });

    expect(result.current.isInfraReady).toBe(true);
    expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
  });

  it('opens the app when the SDK setup throws', async () => {
    const error = new Error('SDK setup failed');
    jest.mocked(bootstrapApp).mockRejectedValueOnce(error);
    jest.mocked(useIsBootstrappingApplication).mockReturnValue(false);
    const { result } = await renderHook(useBootstrapApp);

    await act(() => {
      result.current.onLayoutRootView();
    });

    expect(result.current.isInfraReady).toBe(true);
    expect(Logger.error).toHaveBeenCalledWith({
      error,
      message: 'Failed to set up the app SDKs',
    });
  });
});
