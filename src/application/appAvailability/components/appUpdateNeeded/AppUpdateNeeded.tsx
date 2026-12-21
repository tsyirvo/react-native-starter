import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { isVersionAtLeast } from '@/domain/version';
import { config } from '@/infra/config';
import type { VersionFlagType } from '@/infra/featureFlags';
import { useGetRemoteConfigSync } from '@/infra/featureFlags';
import { useRunOnMount } from '@/shared/hooks';
import { Button } from '@/shared/uiKit/button';
import { Box, Stack, Text } from '@/shared/uiKit/primitives';

import { openStorePage } from '../../utils/openStorePage';

export const AppUpdateNeeded = () => {
  const [isAppSupported, setIsAppSupported] = useState(true);

  const { t } = useTranslation();

  const { getFlagPayloadSync } = useGetRemoteConfigSync();

  useRunOnMount(() => {
    const payload = getFlagPayloadSync<VersionFlagType>('last-supported-app-version');

    if (!(payload && 'version' in payload)) {
      return;
    }

    const lastSupportedAppVersion = payload.version;

    const isSupported = isVersionAtLeast(config.version, lastSupportedAppVersion);

    setIsAppSupported(isSupported);
  });

  if (isAppSupported) {
    return null;
  }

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
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.bg_base,
    height: '100%',
    width: '100%',
  },
}));
