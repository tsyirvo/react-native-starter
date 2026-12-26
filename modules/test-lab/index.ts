import { requireOptionalNativeModule } from 'expo';
import * as Device from 'expo-device';

interface TestLabModule {
  isAppleInternalBuild?: boolean;
  isTestLab?: boolean;
}

// App Review runs builds on virtual iPhones that report a real device with this model prefix.
const APPLE_VIRTUAL_DEVICE_MODEL_ID_PREFIX = 'iPhone99,';

// Google Play tests builds on x86 machines that report the name of a real phone.
const isX86AndroidDevice = (): boolean =>
  Device.supportedCpuArchitectures?.[0]?.startsWith('x86') ?? false;

const testLabModule = (): TestLabModule | null =>
  requireOptionalNativeModule<TestLabModule>('TestLab');

const isAppleVirtualDevice = (): boolean =>
  Device.modelId?.startsWith(APPLE_VIRTUAL_DEVICE_MODEL_ID_PREFIX) ?? false;

const isAppleReviewDevice = (): boolean => testLabModule()?.isAppleInternalBuild ?? false;

const isFirebaseTestLab = (): boolean => testLabModule()?.isTestLab ?? false;

export const isTestDevice = (): boolean =>
  !Device.isDevice ||
  isX86AndroidDevice() ||
  isAppleVirtualDevice() ||
  isAppleReviewDevice() ||
  isFirebaseTestLab();
