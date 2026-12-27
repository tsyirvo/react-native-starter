export type UserProperties = Record<never, never>;

type EventWithoutProperties =
  | 'app-put-in-background'
  | 'app-put-in-foreground'
  | 'app-start'
  | 'deep-link-opened'
  | 'non-organic-install'
  | 'organic-install'
  | 'purchase';

export interface AnalyticsEvents extends Record<EventWithoutProperties, undefined> {
  [screen: `${string}-screen-viewed`]: undefined;
}
