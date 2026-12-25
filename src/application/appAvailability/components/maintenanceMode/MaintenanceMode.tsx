import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { Box, Stack, Text } from '@/shared/uiKit/primitives';

interface MaintenanceModeProps {
  testID?: string;
}

export const MaintenanceMode = ({ testID = 'MaintenanceMode' }: MaintenanceModeProps) => {
  const { t } = useTranslation();

  return (
    <Box align="center" justify="center" px="spacing_32" style={styles.container} testID={testID}>
      <Stack pb="spacing_8">
        <Text variant="large">{t('maintenanceMode.title')}</Text>
      </Stack>

      <Text textAlign="center">{t('maintenanceMode.description')}</Text>
    </Box>
  );
};

const styles = StyleSheet.create((theme) => ({
  container: {
    backgroundColor: theme.colors.bg_base,
  },
}));
