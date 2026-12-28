import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const PLATFORMS = ['ios', 'android'] as const;
type Platform = (typeof PLATFORMS)[number];

interface ExportMetadata {
  fileMetadata: Record<Platform, { bundle: string }>;
}

const DIST_DIR = 'dist';

const UPDATE_ENV = {
  ...process.env,
  // A store build gets APP_ENV from its eas.json profile. An update has no profile.
  APP_ENV: 'production',
  // eas-cli asks for `--environment`. With that flag, the values stored on EAS replace the values
  // of this process in the app config of the update.
  EAS_UPDATE_SKIP_ENVIRONMENT_CHECK: '1',
};

const stop: (reason: string) => never = (reason) => {
  console.error(`\n${reason}`);
  process.exit(1);
};

const run = (command: string, args: readonly string[]) => {
  const { error, status } = spawnSync(command, args, { env: UPDATE_ENV, stdio: 'inherit' });
  if (status !== 0) {
    stop(error ? `${command} did not start: ${error.message}` : `${command} failed.`);
  }
};

const readOptions = () => {
  const { values } = parseArgs({
    options: {
      channel: { type: 'string', default: 'production' },
      message: { type: 'string' },
      platform: { type: 'string', default: 'all' },
      'rollout-percentage': { type: 'string' },
    },
  });
  const { channel, message, platform, 'rollout-percentage': rolloutPercentage } = values;
  if (!message) {
    return stop('Add a message: update:prod --message "fix: <description>"');
  }
  const platforms = PLATFORMS.filter((name) => platform === 'all' || platform === name);
  if (platforms.length === 0) {
    return stop('--platform is all, ios or android.');
  }
  return { channel, message, platform, platforms, rolloutPercentage };
};

const requireCommittedCode = () => {
  const { stdout } = spawnSync('git', ['status', '--porcelain'], { encoding: 'utf8' });
  if (stdout !== '') {
    stop(`Commit or remove these changes first. An update contains them:\n${stdout}`);
  }
};

const git = (args: readonly string[]): string => {
  const { status, stderr, stdout } = spawnSync('git', args, { encoding: 'utf8' });
  return status === 0 ? stdout.trim() : stop(`git ${args.join(' ')} failed: ${stderr.trim()}`);
};

// On main, package.json still has the last released version, so an update from main reaches
// store binaries that do not have the native code of the newer commits.
const requireReleasedCode = () => {
  git(['fetch', '--quiet', 'origin', '+refs/heads/main:refs/remotes/origin/main']);
  const branchPoint = git(['merge-base', 'HEAD', 'origin/main']);
  const releaseCommit = git([
    'log',
    '-1',
    '--format=%H',
    '-G^  "version":',
    '--',
    ':/package.json',
  ]);
  const { status } = spawnSync('git', ['merge-base', '--is-ancestor', branchPoint, releaseCommit]);
  if (status !== 0) {
    stop(
      'This branch has commits of main that the store version does not have. Start a hotfix branch from the release: see "Publish an OTA update" in the releasing guide.',
    );
  }
};

const findSourceMapProblem = (bundle: string): string | undefined => {
  const map = `${bundle}.map`;
  if (!existsSync(map)) {
    return `${bundle} has no source map.`;
  }
  const { debugId }: { debugId?: string } = JSON.parse(readFileSync(map, 'utf8'));
  if (!debugId) {
    return `${map} has no debug ID.`;
  }
  return readFileSync(bundle).includes(debugId)
    ? undefined
    : `${bundle} does not contain the debug ID of its source map.`;
};

// The Sentry uploader exits with 0 when it finds no source map, so it cannot be the check.
const requireSourceMaps = (platforms: readonly Platform[]) => {
  const metadata = readFileSync(join(DIST_DIR, 'metadata.json'), 'utf8');
  const { fileMetadata }: ExportMetadata = JSON.parse(metadata);
  const problems = platforms.flatMap(
    (platform) => findSourceMapProblem(join(DIST_DIR, fileMetadata[platform].bundle)) ?? [],
  );
  if (problems.length > 0) {
    stop(`Sentry could not read the errors of this update:\n${problems.join('\n')}`);
  }
};

const options = readOptions();

requireCommittedCode();
if (options.channel === 'production') {
  requireReleasedCode();
}
run('expo', [
  'export',
  ...options.platforms.flatMap((platform) => ['--platform', platform]),
  '--source-maps',
  '--output-dir',
  DIST_DIR,
]);
requireSourceMaps(options.platforms);
run('sentry-expo-upload-sourcemaps', [DIST_DIR]);
run('eas', [
  'update',
  '--channel',
  options.channel,
  '--message',
  options.message,
  '--platform',
  options.platform,
  ...(options.rolloutPercentage ? ['--rollout-percentage', options.rolloutPercentage] : []),
  '--skip-bundler',
  '--input-dir',
  DIST_DIR,
  '--non-interactive',
]);
