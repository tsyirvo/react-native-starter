import { useEffect } from 'react';
import { Text } from 'react-native';

import { setFlags } from '@/infra/analytics/flags/testing';
import { config } from '@/infra/config';
import { act, render, screen } from '@/testing';

import { AppAvailabilityGate } from '../AppAvailabilityGate';

jest.unmock('posthog-react-native');

jest.mock('@/infra/analytics/analytics.setup', () => ({
  analyticsSetup: {
    apiKey: 'test-key',
    clientOptions: { customStorage: { getItem: () => null, setItem: () => undefined } },
    environment: 'production',
    getLanguage: () => 'en',
    isDisabled: false,
    isTestDevice: false,
    reportUnreadableFlag: jest.fn(),
  },
}));

const App = ({ onMount }: { onMount: () => void }) => {
  useEffect(() => {
    onMount();
  }, [onMount]);

  return <Text>Home</Text>;
};

const launchApp = async (cachedFlags: Parameters<typeof setFlags>[0]) => {
  const onAppMount = jest.fn();
  setFlags(cachedFlags);

  await render(
    <AppAvailabilityGate>
      <App onMount={onAppMount} />
    </AppAvailabilityGate>,
  );

  return { onAppMount };
};

describe('the availability gate at launch', () => {
  beforeEach(() => {
    jest.replaceProperty(config, 'version', '2.0.0');
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
  });

  it('never mounts an app that is too old', async () => {
    const { onAppMount } = await launchApp({ 'last-supported-app-version': { version: '3.0.0' } });

    expect(screen.getByTestId('appUpdateNeeded-screen')).toBeOnTheScreen();
    expect(onAppMount).not.toHaveBeenCalled();
  });

  it('never mounts the app during a maintenance', async () => {
    const { onAppMount } = await launchApp({ 'is-maintenance-mode': true });

    expect(screen.getByTestId('MaintenanceMode')).toBeOnTheScreen();
    expect(onAppMount).not.toHaveBeenCalled();
  });

  it('mounts a supported app', async () => {
    await launchApp({ 'last-supported-app-version': { version: '2.0.0' } });

    expect(screen.getByText('Home')).toBeOnTheScreen();
  });

  it('replaces the app when the flags arrive after the launch', async () => {
    await launchApp({});
    expect(screen.getByText('Home')).toBeOnTheScreen();

    await act(() => setFlags({ 'last-supported-app-version': { version: '3.0.0' } }));

    expect(screen.getByTestId('appUpdateNeeded-screen')).toBeOnTheScreen();
    expect(screen.queryByText('Home')).not.toBeOnTheScreen();
  });
});
