import { Stack as RouterStack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Keyboard, TouchableWithoutFeedback } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { StyleSheet } from 'react-native-unistyles';

import { useAuthContext } from '$application/auth';
import { Assets } from '$assets';
import type { UserLogin } from '$domain/entities';
import { LoginForm } from '$features/loginForm';
import { Toaster } from '$infra/toaster';
import { Screen } from '$shared/components';
import { Image } from '$shared/uiKit/image';
import { Box, Stack, Text } from '$shared/uiKit/primitives';

const Login = () => {
  const router = useRouter();
  const { t } = useTranslation();

  const { signIn } = useAuthContext();

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const onFormSuccess = async (data: UserLogin) => {
    const outcome = await signIn(data);

    if (outcome === 'failed') {
      Toaster.show({ text1: t('loginScreen.signInError') });

      return;
    }

    router.replace('/');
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

                <LoginForm onFormSuccess={onFormSuccess} />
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
