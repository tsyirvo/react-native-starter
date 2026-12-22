import * as FeatureFlags from '@/infra/featureFlags/hooks/useIsFeatureFlagEnabled';
import { render, screen } from '@/testing';

import { MaintenanceMode } from '../MaintenanceMode';

describe('MaintenanceMode component', () => {
  jest.spyOn(FeatureFlags, 'useIsFeatureFlagEnabled').mockReturnValue(false);

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should render nothing by default', async () => {
    await render(<MaintenanceMode />);

    expect(screen.queryByTestId('MaintenanceMode')).toBeNull();
  });

  it('should render the maintenance mode when the flag is true', async () => {
    jest.spyOn(FeatureFlags, 'useIsFeatureFlagEnabled').mockReturnValue(true);

    await render(<MaintenanceMode />);

    expect(screen.getByTestId('MaintenanceMode')).toBeDefined();
  });
});
