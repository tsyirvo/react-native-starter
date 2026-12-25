import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from '@/shared/uiKit/button';
import { Box, Stack, Text } from '@/shared/uiKit/primitives';

import { openStorePage } from '../../utils/openStorePage';

export const AppUpdateNeeded = () => {
  const { t } = useTranslation();

  return (
    <Box
      align="center"
      justify="center"
      px="spacing_32"
      style={styles.container}
      testID="appUpdateNeeded-screen"
    >
      <Stack pb="spacing_8">
        <Text variant="large">{t('appUpdateNedeed.title')}</Text>
      </Stack>

      <Stack mb="spacing_16">
        <Text textAlign="center">{t('appUpdateNedeed.description')}</Text>
      </Stack>

      <Button.Text onPress={openStorePage} testID="appUpdateNeeded-cta">
        {t('appUpdateNedeed.cta')}
      </Button.Text>
    </Box>
  );
};

const styles = StyleSheet.create((theme) => ({
  container: {
    backgroundColor: theme.colors.bg_base,
  },
}));
