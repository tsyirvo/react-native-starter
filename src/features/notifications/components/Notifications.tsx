import { useTranslation } from 'react-i18next';

import { Logger } from '@/infra/logger';
import { Button } from '@/shared/uiKit/button';
import { Box, Text } from '@/shared/uiKit/primitives';

import { useRequestPermission } from '../hooks/useRequestPermission';

export const Notifications = () => {
  const { t } = useTranslation();

  const { requestNotificationPermission } = useRequestPermission();

  const onPress = async () => {
    try {
      await requestNotificationPermission();
    } catch (error) {
      Logger.error({
        error,
        level: 'warning',
        message: 'Failed to request notification permission',
      });
    }
  };

  return (
    <>
      <Text isHeading variant="large">
        {t('featuresScreen.notificationsPermission.title')}
      </Text>

      <Box mt="spacing_8" self="flex-start">
        <Button.Text onPress={onPress}>
          {t('featuresScreen.notificationsPermission.cta')}
        </Button.Text>
      </Box>
    </>
  );
};
