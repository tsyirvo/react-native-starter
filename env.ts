import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PublicTypedEnvSchema, TypedEnvSchema } from 'varlock/env';
import { execSyncVarlock } from 'varlock/exec-sync-varlock';

import packageJSON from './package.json' with { type: 'json' };

interface DerivedClientEnv {
  BUNDLE_ID: string;
  PACKAGE: string;
  VERSION: string;
}

const APP_DIR = path.dirname(fileURLToPath(import.meta.url));
const BUNDLE_ID = 'com.tsyirvo.rnstarter';
const PACKAGE = 'com.tsyirvo.rnstarter';
const EXPO_ACCOUNT_OWNER = 'tsyirvo';

// Runs the CLI instead of varlock/auto-load: auto-load reads the schema from process.cwd(),
// and it patches the HTTP server of the Expo CLI.
// On failure, only stderr is printed. The CLI redacts secrets there, but not in stdout.
const loadEnv = (): TypedEnvSchema => {
  try {
    const stdout = execSyncVarlock('load --format json', {
      cwd: APP_DIR,
      env: { ...process.env, VARLOCK_TELEMETRY_DISABLED: '1' },
    });
    // varlock validated each value against .env.schema before it printed them.
    const loaded: TypedEnvSchema = JSON.parse(stdout);
    return loaded;
  } catch (error) {
    const stderr = error instanceof Error && 'stderr' in error ? String(error.stderr) : '';
    process.stderr.write(stderr);
    // biome-ignore lint/style/useErrorCause: the cause holds the CLI stdout, which can contain raw secrets.
    throw new Error(
      'Invalid environment variables (see .env.schema). Run it through Doppler (`doppler run -- expo start`), or sync the matching Doppler config to EAS before a cloud build.',
    );
  }
};

const env = loadEnv();

const withEnvSuffix = (name: string) =>
  env.APP_ENV === 'production' ? name : `${name}.${env.APP_ENV}`;

const ClientEnv = {
  APP_ENV: env.APP_ENV,
  APP_NAME: env.APP_NAME,
  BUNDLE_ID: withEnvSuffix(BUNDLE_ID),
  PACKAGE: withEnvSuffix(PACKAGE),
  VERSION: packageJSON.version,
  API_URL: env.API_URL,
  STORYBOOK_ENABLED: env.APP_ENV === 'development' ? env.STORYBOOK_ENABLED : 'false',
  FLAG_OVERRIDES: env.FLAG_OVERRIDES,
  ITUNES_ITEM_ID: env.ITUNES_ITEM_ID,
  POSTHOG_API_KEY: env.POSTHOG_API_KEY,
  SENTRY_DSN: env.SENTRY_DSN,
  REVENUE_CAT_APPLE_API_KEY: env.REVENUE_CAT_APPLE_API_KEY,
  REVENUE_CAT_ANDROID_API_KEY: env.REVENUE_CAT_ANDROID_API_KEY,
} satisfies Partial<PublicTypedEnvSchema> & DerivedClientEnv;

const Env = { ...env, ...ClientEnv, EXPO_ACCOUNT_OWNER };

export { ClientEnv, Env };
