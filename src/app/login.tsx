import { Stack as RouterStack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Keyboard, TouchableWithoutFeedback } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { StyleSheet } from 'react-native-unistyles';

import { Assets } from '@/assets';
import { LoginForm, useSignIn } from '@/features/loginForm';
import { Screen } from '@/shared/components';
import { Image } from '@/shared/uiKit/image';
import { Box, Stack, Text } from '@/shared/uiKit/primitives';

const Login = () => {
  const { t } = useTranslation();

  const { signInAndOpenHome } = useSignIn();

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <>
      <RouterStack.Screen
        options={{
          animation: 'fade',
          headerShown: false,
          title: t('loginScreen.title'),
        }}
      />

      <Screen edges={['top']} px="spacing_16">
        <KeyboardAvoidingView behavior="padding" style={styles.wrapper}>
          <TouchableWithoutFeedback accessible={false} onPress={dismissKeyboard}>
            <Box flex={1} gap="spacing_16" pt="spacing_32">
              <Stack align="center">
                <Image
                  isDecorative
                  source={Assets.images.shared.logos.logoDark}
                  style={styles.logo}
                />
              </Stack>

              <Stack gap="spacing_24" p="spacing_16" style={styles.formContainer}>
                <Text isHeading textAlign="center" variant="large">
                  {t('loginScreen.title')}
                </Text>

                <LoginForm onFormSuccess={signInAndOpenHome} />
              </Stack>
            </Box>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Screen>
    </>
  );
};

const LOGO_SIZE = 150;

const styles = StyleSheet.create((theme) => ({
  formContainer: {
    backgroundColor: theme.colors.bg_muted,
    borderRadius: theme.borderRadii.radius_24,
  },
  logo: {
    height: LOGO_SIZE,
    width: LOGO_SIZE,
  },
  wrapper: {
    flex: 1,
  },
}));

export default Login;
