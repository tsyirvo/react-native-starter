import { requireOptionalNativeModule } from 'expo';
import * as Device from 'expo-device';

interface TestLabModule {
  isTestLab: boolean;
}

// App Review runs builds on virtual iPhones that report a real device with this model prefix.
const APPLE_VIRTUAL_DEVICE_MODEL_ID_PREFIX = 'iPhone99,';

const isAppleVirtualDevice = (): boolean =>
  Device.modelId?.startsWith(APPLE_VIRTUAL_DEVICE_MODEL_ID_PREFIX) ?? false;

const isFirebaseTestLab = (): boolean =>
  requireOptionalNativeModule<TestLabModule>('TestLab')?.isTestLab ?? false;

export const isTestDevice = (): boolean =>
  !Device.isDevice || isAppleVirtualDevice() || isFirebaseTestLab();
