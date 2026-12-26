import type { Breadcrumb } from '@sentry/react-native';
import * as Sentry from '@sentry/react-native';

import { config } from '@/infra/config';

import { isTestDevice } from '../../../../modules/test-lab';
import { ErrorMonitoring } from '../errorMonitoring';

jest.mock('../../../../modules/test-lab', () => ({ isTestDevice: jest.fn() }));

jest.mock('expo-network', () => ({
  addNetworkStateListener: jest.fn(),
  getNetworkStateAsync: jest.fn().mockResolvedValue({ isConnected: true }),
}));

const start = ({ env, isRobot }: { env: typeof config.env; isRobot: boolean }) => {
  jest.replaceProperty(config, 'sentryDsn', 'https://key@sentry.io/1');
  jest.replaceProperty(config, 'env', env);
  jest.mocked(isTestDevice).mockReturnValue(isRobot);
  ErrorMonitoring.init();

  return jest.mocked(Sentry.init).mock.calls[0]?.[0];
};

describe('ErrorMonitoring', () => {
  it.each([
    { env: 'production', isRobot: true, environment: 'store-review' },
    { env: 'production', isRobot: false, environment: 'production' },
    { env: 'staging', isRobot: true, environment: 'staging' },
  ] as const)(
    'reports to $environment when the app is $env and isRobot is $isRobot',
    (testCase) => {
      expect(start(testCase)).toMatchObject({ environment: testCase.environment });
    },
  );

  it.each([
    {
      name: 'drops a PostHog request',
      breadcrumb: { category: 'fetch', data: { url: 'https://us.i.posthog.com/batch/' } },
      sent: null,
    },
    { name: 'drops a console line', breadcrumb: { category: 'console', message: 'x' }, sent: null },
    {
      name: 'removes the query string of a URL',
      breadcrumb: { category: 'fetch', data: { method: 'GET', url: 'https://api.app/search?q=x' } },
      sent: { category: 'fetch', data: { method: 'GET', url: 'https://api.app/search' } },
    },
    {
      name: 'keeps a navigation',
      breadcrumb: { category: 'navigation', data: { to: 'home' } },
      sent: { category: 'navigation', data: { to: 'home' } },
    },
  ])('$name', ({ breadcrumb, sent }: { breadcrumb: Breadcrumb; sent: Breadcrumb | null }) => {
    const options = start({ env: 'production', isRobot: false });

    expect(options?.beforeBreadcrumb?.(breadcrumb)).toEqual(sent);
  });

  it('cleans the breadcrumbs that the native SDK adds to an event', () => {
    const options = start({ env: 'production', isRobot: false });
    const breadcrumbs = [
      { category: 'http', data: { url: 'https://us.i.posthog.com/batch/' } },
      { category: 'http', data: { 'http.query': 'token=x', url: 'https://api.app/photo' } },
    ];

    expect(options?.beforeSend?.({ type: undefined, breadcrumbs }, {})).toEqual({
      type: undefined,
      breadcrumbs: [{ category: 'http', data: { url: 'https://api.app/photo' } }],
    });
  });

  it('sets no tag for a missing value', () => {
    start({ env: 'production', isRobot: false });

    const values = jest.mocked(Sentry.setTag).mock.calls.map(([, value]) => value);
    expect(values).not.toContain(undefined);
    expect(values).not.toContain(null);
  });

  it('sends the id of the user and not the email', () => {
    const user = { id: 'user-1', email: 'member@example.com' };

    ErrorMonitoring.setUser(user);

    expect(Sentry.setUser).toHaveBeenCalledWith({ id: 'user-1' });
  });
});
