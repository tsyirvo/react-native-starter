import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import type { User, UserLogin } from '@/domain/entities';
import { clearAccessAndRefreshTokens } from '@/infra/api/token';
import { Logger } from '@/infra/logger';
import { resetStore } from '@/infra/store';
import { sleep } from '@/shared/utils';

import { useTrackSignedInUser } from '../../hooks/useTrackSignedInUser';
import type { SignInOutcome } from './AuthContext';
import AuthContext from './AuthContext';

interface AuthContextProviderProps {
  children: React.ReactNode;
}

export const AuthContextProvider = ({ children }: AuthContextProviderProps) => {
  const [user, setUser] = useState<User | null>(null);

  const { isPurchaseUserReady } = useTrackSignedInUser(user);

  const queryClient = useQueryClient();

  const signIn = useCallback(async (data: UserLogin): Promise<SignInOutcome> => {
    try {
      // TODO(prod): Only here to simulate async operation
      await sleep(150);

      const userDataPayload = {
        email: data.email,
        id: '1',
      };

      setUser(userDataPayload);

      return 'signedIn';
    } catch (error) {
      Logger.error({
        error,
        level: 'warning',
        message: 'Failed to sign in',
      });

      return 'failed';
    }
  }, []);

  const signOut = useCallback(async () => {
    setUser(null);

    try {
      resetStore();
      queryClient.clear();

      await clearAccessAndRefreshTokens();
    } catch (error) {
      Logger.error({
        error,
        level: 'warning',
        message: 'Failed to sign out',
      });
    }
  }, [queryClient]);

  const value = useMemo(
    () => ({
      isPurchaseUserReady,
      signIn,
      signOut,
      user,
    }),
    [user, isPurchaseUserReady, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
