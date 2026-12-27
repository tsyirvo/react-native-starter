import type { AnalyticsEvents, UserProperties } from './analytics.events';
import { client } from './client';

export type AnalyticsEventName = keyof AnalyticsEvents;

type EventProperties<Name extends AnalyticsEventName> = AnalyticsEvents[Name] extends undefined
  ? []
  : [properties: AnalyticsEvents[Name]];

const toPayload = ([properties]: [object?]) => ({ ...properties });

export const Analytics = {
  trackEvent: <Name extends AnalyticsEventName>(
    name: Name,
    ...args: EventProperties<Name>
  ): void => {
    client.capture(name, toPayload(args));
  },

  setUser: ({ email, id }: { email: string | null; id: string }): void => {
    client.identify(id, { email });
  },

  setUserProperty: <Name extends keyof UserProperties>(
    name: Name,
    value: UserProperties[Name],
  ): void => {
    client.setPersonProperties({ [name]: value });
  },

  reset: (): void => {
    client.reset();
  },
};
