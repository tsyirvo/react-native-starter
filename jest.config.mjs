import jestExpoPreset from 'jest-expo/jest-preset.js';

import base, { SETUP_FILES } from './jest.base.mjs';

const [babelJest, babelOptions] = jestExpoPreset.transform['\\.[jt]sx?$'];

/** @type {import('jest').Config} */
const config = {
  ...base,
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    'scripts/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/__tests__/**',
    '!**/*.{test,spec}.{ts,tsx}',
    '!**/*.e2e.ts',
    '!src/testing/**',
    '!**/stories/**',
    '!**/*.types.ts',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  resolver: 'react-native-reanimated/jest/resolver',
  setupFiles: [
    ...SETUP_FILES,
    '<rootDir>/src/shared/theme/unistyles.ts',
    '<rootDir>/src/testing/setup.ts',
  ],
  transform: {
    // Expo CLI reads experiments.reactCompiler from app.config.ts, and jest-expo does not.
    // Like the app build, this compiles every file outside node_modules.
    '^(?!.*node_modules).*\\.[jt]sx?$': [
      babelJest,
      { ...babelOptions, caller: { ...babelOptions.caller, supportsReactCompiler: true } },
    ],
  },
};

export default config;
