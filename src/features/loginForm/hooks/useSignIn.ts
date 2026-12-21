import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useAuthContext } from '@/application/auth';
import type { UserLogin } from '@/domain/entities';
import { Toaster } from '@/infra/toaster';

export const useSignIn = () => {
  const router = useRouter();
  const { t } = useTranslation();

  const { signIn } = useAuthContext();

  const signInAndOpenHome = async (data: UserLogin) => {
    const outcome = await signIn(data);

    if (outcome === 'failed') {
      Toaster.show({ text1: t('loginScreen.signInError') });

      return;
    }

    router.replace('/');
  };

  return { signInAndOpenHome };
};
