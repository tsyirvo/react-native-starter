const loadIsTestDevice = ({
  device,
  testLab,
}: {
  device: { isDevice: boolean; modelId: string | null };
  testLab: { isTestLab: boolean } | null;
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

  it('flags a Firebase Test Lab device', () => {
    expect(loadIsTestDevice({ device: realAndroid, testLab: { isTestLab: true } })()).toBe(true);
  });

  it('does not flag a real Android device', () => {
    expect(loadIsTestDevice({ device: realAndroid, testLab: { isTestLab: false } })()).toBe(false);
  });

  it('does not flag a real iPhone, where the native module is missing', () => {
    expect(loadIsTestDevice({ device: realIPhone, testLab: null })()).toBe(false);
  });
});
