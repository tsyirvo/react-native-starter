import type { User } from '@/domain/entities';
import { productTrackingClient, registerDeviceProperties } from '@/infra/productTracking';

import type { AnalyticsType } from './analytics.types';

const getCurrentUserId = () => productTrackingClient.getDistinctId();

export const Analytics = {
  reset: () => {
    productTrackingClient.reset();
    registerDeviceProperties();
  },

  setUser: (user: User) => {
    productTrackingClient.identify(user.id, {
      email: user.email,
    });
  },

  setUserProperty: (
    propertyName: AnalyticsType.PropertyNames,
    propertyValue: AnalyticsType.ValidPropertyType,
  ) => {
    productTrackingClient.identify(getCurrentUserId(), {
      [propertyName]: propertyValue,
    });
  },

  trackEvent: (
    eventName: AnalyticsType.EventNames,
    properties?: Record<string, AnalyticsType.JsonType>,
  ) => {
    productTrackingClient.capture(eventName, properties);
  },

  unsetUserProperty: (propertyName: AnalyticsType.PropertyNames) => {
    productTrackingClient.identify(getCurrentUserId(), {
      [propertyName]: null,
    });
  },
};
