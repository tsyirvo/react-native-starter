import { useEffect } from 'react';
import { Text } from 'react-native';

import { config } from '@/infra/config';
import { act, render, screen } from '@/testing';

import { AppAvailabilityGate } from '../AppAvailabilityGate';

jest.unmock('posthog-react-native');

const { PostHog, PostHogProvider } =
  jest.requireActual<typeof import('posthog-react-native')>('posthog-react-native');

interface CachedFlags {
  featureFlagPayloads?: Record<string, { version: string }>;
  featureFlags?: Record<string, boolean>;
}

const App = ({ onMount }: { onMount: () => void }) => {
  useEffect(() => {
    onMount();
  }, [onMount]);

  return <Text>Home</Text>;
};

const launchApp = async (cachedFlags: CachedFlags) => {
  const onAppMount = jest.fn();
  const client = new PostHog('test-key', {
    bootstrap: cachedFlags,
    defaultOptIn: false,
    fetchRetryCount: 0,
    persistence: 'memory',
  });
  await client.ready();

  await render(
    <PostHogProvider autocapture={false} client={client}>
      <AppAvailabilityGate>
        <App onMount={onAppMount} />
      </AppAvailabilityGate>
    </PostHogProvider>,
  );

  return { client, onAppMount };
};

const minimumVersion = (version: string): CachedFlags => ({
  featureFlagPayloads: { 'last-supported-app-version': { version } },
  featureFlags: { 'last-supported-app-version': true },
});

describe('the availability gate at launch', () => {
  beforeEach(() => {
    jest.replaceProperty(config, 'version', '2.0.0');
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
  });

  it('never mounts an app that is too old', async () => {
    const { onAppMount } = await launchApp(minimumVersion('3.0.0'));

    expect(screen.getByTestId('appUpdateNeeded-screen')).toBeOnTheScreen();
    expect(onAppMount).not.toHaveBeenCalled();
  });

  it('never mounts the app during a maintenance', async () => {
    const { onAppMount } = await launchApp({ featureFlags: { 'is-maintenance-mode': true } });

    expect(screen.getByTestId('MaintenanceMode')).toBeOnTheScreen();
    expect(onAppMount).not.toHaveBeenCalled();
  });

  it('mounts a supported app', async () => {
    await launchApp(minimumVersion('2.0.0'));

    expect(screen.getByText('Home')).toBeOnTheScreen();
  });

  it('replaces the app when the flags arrive after the launch', async () => {
    const { client } = await launchApp({});
    expect(screen.getByText('Home')).toBeOnTheScreen();

    await act(async () => {
      client.updateFlags(
        { 'last-supported-app-version': true },
        { 'last-supported-app-version': { version: '3.0.0' } },
      );
      await Promise.resolve();
    });

    expect(screen.getByTestId('appUpdateNeeded-screen')).toBeOnTheScreen();
    expect(screen.queryByText('Home')).not.toBeOnTheScreen();
  });
});
