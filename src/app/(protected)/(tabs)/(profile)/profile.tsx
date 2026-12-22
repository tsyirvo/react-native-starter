import { useTranslation } from 'react-i18next';

import { useAuthContext } from '@/application/auth';
import { Screen } from '@/shared/components';
import { Button } from '@/shared/uiKit/button';
import { Stack, Text } from '@/shared/uiKit/primitives';

const ProfileScreen = () => {
  const { t } = useTranslation();

  const { signOut } = useAuthContext();

  const onLogout = async () => {
    await signOut();
  };

  return (
    <Screen edges={['top']} px="spacing_16" testID="ProfileScreen">
      <Stack gap="spacing_16" pt="spacing_8">
        <Text isHeading textAlign="center" variant="large">
          {t('profileScreen.title')}
        </Text>

        <Button.Text onPress={onLogout} testID="ProfileLogoutButton">
          {t('profileScreen.logout')}
        </Button.Text>
      </Stack>
    </Screen>
  );
};

export default ProfileScreen;
