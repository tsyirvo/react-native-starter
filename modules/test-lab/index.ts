import { requireOptionalNativeModule } from 'expo';
import * as Device from 'expo-device';

interface TestLabModule {
  isAppleInternalBuild?: boolean;
  isTestLab?: boolean;
}

// App Review runs builds on virtual iPhones that report a real device with this model prefix.
const APPLE_VIRTUAL_DEVICE_MODEL_ID_PREFIX = 'iPhone99,';

const testLabModule = (): TestLabModule | null =>
  requireOptionalNativeModule<TestLabModule>('TestLab');

const isAppleVirtualDevice = (): boolean =>
  Device.modelId?.startsWith(APPLE_VIRTUAL_DEVICE_MODEL_ID_PREFIX) ?? false;

const isAppleReviewDevice = (): boolean => testLabModule()?.isAppleInternalBuild ?? false;

const isFirebaseTestLab = (): boolean => testLabModule()?.isTestLab ?? false;

export const isTestDevice = (): boolean =>
  !Device.isDevice || isAppleVirtualDevice() || isAppleReviewDevice() || isFirebaseTestLab();
