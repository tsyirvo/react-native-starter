import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from '@/shared/uiKit/button';
import { Stack, Text } from '@/shared/uiKit/primitives';

import { openStorePage } from '../../utils/openStorePage';

export const StoreUpdateAvailableBanner = () => {
  const { t } = useTranslation();

  return (
    <Stack gap="spacing_8" p="spacing_16" style={styles.container}>
      <Text>{t('newStoreVersionAvailable.title')}</Text>

      <Button.Text onPress={openStorePage}>{t('newStoreVersionAvailable.cta')}</Button.Text>
    </Stack>
  );
};

const styles = StyleSheet.create((theme) => ({
  container: {
    backgroundColor: theme.colors.bg_base,
    borderRadius: theme.borderRadii.radius_8,
  },
}));
