import { Logger } from '@/infra/logger';
import { productTrackingClient } from '@/infra/productTracking';

import { refreshFeatureFlags } from '../refreshFeatureFlags';

describe('refreshFeatureFlags', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('resolves once the flags are reloaded', async () => {
    jest
      .mocked(productTrackingClient.reloadFeatureFlagsAsync)
      .mockResolvedValue({ errorsLoading: false, flags: [], variants: {} });
    const onResolved = jest.fn();

    void refreshFeatureFlags().then(onResolved);
    await jest.advanceTimersByTimeAsync(0);

    expect(onResolved).toHaveBeenCalledWith(undefined);
  });

  it('resolves after 2 seconds when the reload hangs', async () => {
    jest
      .mocked(productTrackingClient.reloadFeatureFlagsAsync)
      .mockReturnValue(new Promise(jest.fn()));
    const onResolved = jest.fn();

    void refreshFeatureFlags().then(onResolved);
    await jest.advanceTimersByTimeAsync(1999);

    expect(onResolved).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(1);

    expect(onResolved).toHaveBeenCalledWith(undefined);
  });

  it('logs and resolves when the reload fails', async () => {
    const error = new Error('offline');
    jest.mocked(productTrackingClient.reloadFeatureFlagsAsync).mockRejectedValue(error);

    await refreshFeatureFlags();

    expect(Logger.error).toHaveBeenCalledWith({
      error,
      level: 'warning',
      message: 'Failed to refresh feature flags',
    });
  });
});
