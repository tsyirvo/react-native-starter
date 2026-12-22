import Toast from 'react-native-toast-message';

import { useAuthContext } from '@/application/auth';
import { renderHook } from '@/testing';

import { useSignIn } from '../useSignIn';

const mockReplace = jest.fn();

jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('@/application/auth', () => ({
  ...jest.requireActual<typeof import('@/application/auth')>('@/application/auth'),
  useAuthContext: jest.fn(),
}));

const credentials = { email: 'demo@example.com', password: 'password' };

const signInWithOutcome = async (outcome: 'signedIn' | 'failed') => {
  jest.mocked(useAuthContext).mockReturnValue({
    isPurchaseUserReady: false,
    signIn: () => Promise.resolve(outcome),
    signOut: () => Promise.resolve(),
    user: null,
  });
  const { result } = await renderHook(useSignIn);

  await result.current.signInAndOpenHome(credentials);
};

describe('useSignIn', () => {
  it('shows an error and stays on the login screen when the sign-in fails', async () => {
    await signInWithOutcome('failed');

    expect(Toast.show).toHaveBeenCalledWith(
      expect.objectContaining({ text1: 'loginScreen.signInError', type: 'error' }),
    );
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('opens the home screen when the sign-in succeeds', async () => {
    await signInWithOutcome('signedIn');

    expect(mockReplace).toHaveBeenCalledWith('/');
    expect(Toast.show).not.toHaveBeenCalled();
  });
});
