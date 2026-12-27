import type { AnalyticsSetup } from '../analytics.types';

jest.unmock('posthog-react-native');

interface SentEvent {
  event: string;
  properties: Record<string, unknown>;
}

const startAnalytics = (setup: Partial<AnalyticsSetup> = {}) => {
  const stored = new Map<string, string>();

  jest.resetModules();
  jest.doMock('../analytics.setup', () => ({
    analyticsSetup: {
      apiKey: 'test-key',
      clientOptions: {
        customStorage: {
          getItem: (key: string) => stored.get(key) ?? null,
          setItem: (key: string, value: string) => {
            stored.set(key, value);
          },
        },
      },
      environment: 'production',
      getLanguage: () => 'fr',
      isDisabled: false,
      isTestDevice: false,
      reportUnreadableFlag: jest.fn(),
      ...setup,
    } satisfies AnalyticsSetup,
  }));

  const { client } = jest.requireActual<typeof import('../client')>('../client');
  const sent: SentEvent[] = [];
  client.on('capture', (event: SentEvent) => {
    sent.push(event);
  });

  return { client, sent };
};

describe('the analytics client', () => {
  beforeEach(() => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
  });

  it('puts the environment, the test device mark and the language on an event', () => {
    const { client, sent } = startAnalytics();

    client.capture('bean-added');

    expect(sent).toMatchObject([
      {
        event: 'bean-added',
        properties: { environment: 'production', isTestDevice: false, language: 'fr' },
      },
    ]);
  });

  it('marks the store robots that run the production build', () => {
    const { client, sent } = startAnalytics({ isTestDevice: true });

    client.capture('bean-added');

    expect(sent[0]?.properties).toMatchObject({ environment: 'store-review', isTestDevice: true });
  });

  it('keeps the environment of a staging build on a test device', () => {
    const { client, sent } = startAnalytics({ environment: 'staging', isTestDevice: true });

    client.capture('bean-added');

    expect(sent[0]?.properties).toMatchObject({ environment: 'staging' });
  });

  it('still marks events after a sign-out', () => {
    const { client, sent } = startAnalytics({ isTestDevice: true });

    client.reset();
    client.capture('auth-screen-viewed');

    expect(sent.find(({ event }) => event === 'auth-screen-viewed')?.properties).toMatchObject({
      environment: 'store-review',
      isTestDevice: true,
      language: 'fr',
    });
  });

  it('sends nothing from a development build', () => {
    const { client, sent } = startAnalytics({ isDisabled: true });

    client.capture('bean-added');

    expect(sent).toEqual([]);
  });
});
