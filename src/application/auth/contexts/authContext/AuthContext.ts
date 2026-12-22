import { createContext } from 'react';

import type { User, UserLogin } from '@/domain/entities';

export type SignInOutcome = 'signedIn' | 'failed';

const AuthContext = createContext<{
  isPurchaseUserReady: boolean;
  user: User | null;
  signIn: (data: UserLogin) => Promise<SignInOutcome>;
  signOut: () => Promise<void>;
}>({
  isPurchaseUserReady: false,
  signIn: () => Promise.resolve('failed'),
  signOut: () => Promise.resolve(),
  user: null,
});

export default AuthContext;
