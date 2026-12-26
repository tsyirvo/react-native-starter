import '@/application/instrumentation/startMonitoring';
import '../infra/i18n';

import * as Sentry from '@sentry/react-native';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { ObserveRoot } from 'expo-observe';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StrictMode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import Toast from 'react-native-toast-message';
import { StyleSheet } from 'react-native-unistyles';

import { AppAvailabilityGate } from '@/application/appAvailability';
import {
  AuthContextProvider,
  getAuthGuards,
  useAuthContext,
  useGetSessionState,
} from '@/application/auth';
import { Splashscreen } from '@/application/bootstrap';
import {
  useAppScreenTracking,
  useAppStateTracking,
  useCheckNetworkStateOnMount,
  useIconFontIntegrityMonitoring,
  useRoutingInstrumentation,
} from '@/application/instrumentation';
import { SubscriptionContextProvider } from '@/application/subscription';
import { useAppFocusManager } from '@/infra/api';
import { persistOptions, queryClient } from '@/infra/api/queryClient';
import { config } from '@/infra/config';
import { ObserveMonitoring } from '@/infra/monitoring';
import { ProductTrackingProvider } from '@/infra/productTracking';
import { useIsBootstrappingApplication } from '@/infra/store';
import { toastConfig } from '@/infra/toaster';
import { FullscreenErrorBoundary, NavigationThemeProvider } from '@/shared/components';

ObserveMonitoring.init();

const ProtectedNavigator = () => {
  const { user } = useAuthContext();
  const { isAnonymous, isAuthenticated } = getAuthGuards(user);

  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Protected guard={config.isStorybookEnabled}>
        <Stack.Screen name="storybook" />
      </Stack.Protected>

      <Stack.Protected guard={isAnonymous}>
        <Stack.Screen name="login" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen name="(protected)/(tabs)" />
      </Stack.Protected>
    </Stack>
  );
};

const App = () => {
  useGetSessionState();
  useCheckNetworkStateOnMount();
  useAppStateTracking();
  useAppScreenTracking();
  useAppFocusManager();

  const isBootstrappingApplication = useIsBootstrappingApplication();

  if (isBootstrappingApplication) {
    return null;
  }

  return (
    <AuthContextProvider>
      <SubscriptionContextProvider>
        <NavigationThemeProvider>
          <ProtectedNavigator />
        </NavigationThemeProvider>

        <Toast config={toastConfig} />
      </SubscriptionContextProvider>
    </AuthContextProvider>
  );
};

const RootLayout = () => {
  useRoutingInstrumentation();
  useIconFontIntegrityMonitoring();

  return (
    <StrictMode>
      <StatusBar style="auto" />

      <GestureHandlerRootView style={styles.wrapper}>
        <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
          <ProductTrackingProvider>
            <Sentry.ErrorBoundary fallback={<FullscreenErrorBoundary />}>
              <KeyboardProvider>
                <Splashscreen>
                  <AppAvailabilityGate>
                    <App />
                  </AppAvailabilityGate>
                </Splashscreen>
              </KeyboardProvider>
            </Sentry.ErrorBoundary>
          </ProductTrackingProvider>
        </PersistQueryClientProvider>
      </GestureHandlerRootView>
    </StrictMode>
  );
};

const screenOptions = {
  animation: 'fade',
  headerShown: false,
} as const;

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
});

const RootLayoutWithSentry = Sentry.wrap(RootLayout);

export default ObserveRoot.wrap(RootLayoutWithSentry);
