import { Observe } from 'expo-observe';

export { ObserveInteractiveMarker as ScreenInteractiveMarker } from 'expo-observe';

export const ObserveMonitoring = {
  init: () => {
    Observe.configure({
      integrations: {
        'expo-router': {
          filteredParams: [
            'access_token',
            'code',
            'email',
            'password',
            'refresh_token',
            'state',
            'token',
          ],
        },
      },
    });
  },
};
