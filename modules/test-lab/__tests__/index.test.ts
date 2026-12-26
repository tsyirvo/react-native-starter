const loadIsTestDevice = ({
  device,
  testLab,
}: {
  device: {
    isDevice: boolean;
    modelId: string | null;
    supportedCpuArchitectures?: string[] | null;
  };
  testLab: { isTestLab?: boolean; isAppleInternalBuild?: boolean } | null;
}): (() => boolean) => {
  jest.resetModules();
  jest.doMock('expo-device', () => device);
  jest.doMock('expo', () => ({ requireOptionalNativeModule: () => testLab }));

  return (jest.requireActual('..') as typeof import('..')).isTestDevice;
};

const realIPhone = { isDevice: true, modelId: 'iPhone18,1' };
const realAndroid = { isDevice: true, modelId: null };

describe('isTestDevice', () => {
  it('flags an emulator or a simulator', () => {
    expect(loadIsTestDevice({ device: { isDevice: false, modelId: null }, testLab: null })()).toBe(
      true,
    );
  });

  it('flags an App Review virtual iPhone', () => {
    expect(
      loadIsTestDevice({ device: { isDevice: true, modelId: 'iPhone99,10' }, testLab: null })(),
    ).toBe(true);
  });

  it('flags an App Review physical iPhone, which runs an Apple-internal kernel', () => {
    expect(
      loadIsTestDevice({ device: realIPhone, testLab: { isAppleInternalBuild: true } })(),
    ).toBe(true);
  });

  it('flags a Firebase Test Lab device', () => {
    expect(loadIsTestDevice({ device: realAndroid, testLab: { isTestLab: true } })()).toBe(true);
  });

  it('flags a store robot, which reports a real phone with an x86 processor', () => {
    const device = { ...realAndroid, supportedCpuArchitectures: ['x86_64', 'arm64-v8a'] };

    expect(loadIsTestDevice({ device, testLab: { isTestLab: false } })()).toBe(true);
  });

  it('does not flag a real Android device', () => {
    const device = { ...realAndroid, supportedCpuArchitectures: ['arm64-v8a', 'armeabi-v7a'] };

    expect(loadIsTestDevice({ device, testLab: { isTestLab: false } })()).toBe(false);
  });

  it('does not flag a real iPhone with a release kernel', () => {
    expect(
      loadIsTestDevice({ device: realIPhone, testLab: { isAppleInternalBuild: false } })(),
    ).toBe(false);
  });

  it('does not flag a real iPhone on a build without the native module', () => {
    expect(loadIsTestDevice({ device: realIPhone, testLab: null })()).toBe(false);
  });
});
