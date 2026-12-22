import { isVersionAtLeast, isVersionBelow } from '../versions';

describe('isVersionAtLeast', () => {
  it.each([
    { version: '1.2.3', minimumVersion: '1.2.3', expected: true },
    { version: 'v1.2.3', minimumVersion: '1.2.3', expected: true },
    { version: '1.10.0', minimumVersion: '1.9.9', expected: true },
    { version: '1.2.3', minimumVersion: '1.2.4', expected: false },
    { version: '2.0.0', minimumVersion: '10.0.0', expected: false },
  ])('$version is at least $minimumVersion: $expected', ({ expected, minimumVersion, version }) => {
    expect(isVersionAtLeast(version, minimumVersion)).toBe(expected);
  });
});

describe('isVersionBelow', () => {
  it.each([
    { version: '1.2.3', targetVersion: '1.2.4', expected: true },
    { version: '2.0.0', targetVersion: '10.0.0', expected: true },
    { version: '1.2.3', targetVersion: '1.2.3', expected: false },
    { version: 'v1.2.3', targetVersion: '1.2.3', expected: false },
    { version: '1.10.0', targetVersion: '1.9.9', expected: false },
  ])('$version is below $targetVersion: $expected', ({ expected, targetVersion, version }) => {
    expect(isVersionBelow(version, targetVersion)).toBe(expected);
  });
});

describe('version validation', () => {
  it.each(['1.2', '01.2.3', '1.2.3-beta.1', 'latest', ''])(
    'throws on the unsupported version "%s"',
    (version) => {
      expect(() => isVersionAtLeast(version, '1.0.0')).toThrow(TypeError);
      expect(() => isVersionBelow('1.0.0', version)).toThrow(TypeError);
    },
  );
});
