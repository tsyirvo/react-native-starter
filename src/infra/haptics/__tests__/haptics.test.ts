import * as Haptics from 'expo-haptics';

import { triggerHapticFeedback } from '../haptics';

jest.mock('expo-haptics', () => ({
  ...jest.requireActual<typeof import('expo-haptics')>('expo-haptics'),
  impactAsync: jest.fn(),
  selectionAsync: jest.fn(),
}));

describe('triggerHapticFeedback', () => {
  it('plays only the selection haptic for a selection', () => {
    triggerHapticFeedback('selection');

    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });
});
