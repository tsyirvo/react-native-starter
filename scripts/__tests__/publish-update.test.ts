import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SCRIPT = path.resolve('scripts/publish-update.ts');
const MESSAGE = ['--message', 'fix: a crash'];
const DEBUG_ID = 'b8b50478-380b-4f02-9455-291e6783dec0';
const IOS_BUNDLE = '_expo/static/js/ios/index.hbc';
const ANDROID_BUNDLE = '_expo/static/js/android/index.hbc';

const EXPORT = {
  'metadata.json': JSON.stringify({
    fileMetadata: { android: { bundle: ANDROID_BUNDLE }, ios: { bundle: IOS_BUNDLE } },
  }),
  [IOS_BUNDLE]: `bytecode ${DEBUG_ID} bytecode`,
  [`${IOS_BUNDLE}.map`]: JSON.stringify({ debugId: DEBUG_ID }),
  [ANDROID_BUNDLE]: `bytecode ${DEBUG_ID} bytecode`,
  [`${ANDROID_BUNDLE}.map`]: JSON.stringify({ debugId: DEBUG_ID }),
};

let workDir: string;
let appDir: string;

// A git hook sets these variables, which would point git at this repo instead of appDir.
const envOutsideGitHook = (): NodeJS.ProcessEnv => ({
  ...process.env,
  GIT_DIR: undefined,
  GIT_INDEX_FILE: undefined,
  GIT_WORK_TREE: undefined,
  PATH: `${workDir}/bin:${process.env.PATH}`,
});

const writeFiles = (root: string, files: Record<string, string | undefined>) => {
  for (const [name, content] of Object.entries(files)) {
    if (content !== undefined) {
      const file = path.join(root, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
    }
  }
};

const installCli = (name: string, body: string) => {
  const file = path.join(workDir, 'bin', name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `#!/bin/sh\necho "${name} $*" >> "${workDir}/calls"\n${body}\n`, {
    mode: 0o755,
  });
};

const exportProduces = (files: Record<string, string | undefined>) => {
  writeFiles(path.join(workDir, 'export'), files);
  installCli('expo', `cp -R "${workDir}/export" dist`);
};

const publish = (...args: string[]) => {
  const { status, stderr } = spawnSync('bun', [SCRIPT, ...args], {
    cwd: appDir,
    encoding: 'utf8',
    env: envOutsideGitHook(),
  });
  const callsFile = path.join(workDir, 'calls');
  const calls = fs.existsSync(callsFile)
    ? fs.readFileSync(callsFile, 'utf8').trimEnd().split('\n')
    : [];
  return { calls, status, stderr };
};

const git = (...args: string[]) => {
  const identity = ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid'];
  const { status, stderr } = spawnSync('git', [...identity, ...args], {
    cwd: appDir,
    encoding: 'utf8',
    env: envOutsideGitHook(),
  });
  if (status !== 0) {
    throw new Error(stderr);
  }
};

const commit = (files: Record<string, string>) => {
  writeFiles(appDir, files);
  git('add', '--all');
  git('commit', '--quiet', '--no-verify', '--message', 'change');
};

const mergeToMainAfterTheRelease = () => {
  commit({ 'feature.ts': '' });
  git('push', '--quiet', 'origin', 'main');
};

beforeEach(() => {
  workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'publish-update-'));
  appDir = path.join(workDir, 'app');
  fs.mkdirSync(appDir);
  git('init', '--quiet', '--initial-branch', 'main');
  fs.writeFileSync(path.join(appDir, '.git', 'info', 'exclude'), 'dist\n');
  commit({ 'package.json': '{\n  "version": "1.0.0"\n}\n' });
  git('tag', 'release');
  git('init', '--quiet', '--bare', '../origin.git');
  git('remote', 'add', 'origin', '../origin.git');
  git('push', '--quiet', 'origin', 'main');
  exportProduces(EXPORT);
  installCli('sentry-expo-upload-sourcemaps', '');
  installCli('eas', '');
});

afterEach(() => {
  fs.rmSync(workDir, { recursive: true, force: true });
});

test('publishes the exported files after their source maps are uploaded', () => {
  const { calls, status } = publish(...MESSAGE);

  expect(status).toBe(0);
  expect(calls).toEqual([
    'expo export --platform ios --platform android --source-maps --output-dir dist',
    'sentry-expo-upload-sourcemaps dist',
    'eas update --channel production --message fix: a crash --platform all --skip-bundler --input-dir dist --non-interactive',
  ]);
});

test('sends one platform to a part of the users of another channel', () => {
  const { calls } = publish(
    ...MESSAGE,
    '--platform',
    'ios',
    '--channel',
    'preview',
    '--rollout-percentage',
    '10',
  );

  expect(calls).toEqual([
    'expo export --platform ios --source-maps --output-dir dist',
    'sentry-expo-upload-sourcemaps dist',
    'eas update --channel preview --message fix: a crash --platform ios --rollout-percentage 10 --skip-bundler --input-dir dist --non-interactive',
  ]);
});

test.each([
  {
    name: 'a source map is missing',
    files: { ...EXPORT, [`${IOS_BUNDLE}.map`]: undefined },
    reason: 'ios/index.hbc has no source map',
  },
  {
    name: 'a source map has no debug ID',
    files: { ...EXPORT, [`${ANDROID_BUNDLE}.map`]: JSON.stringify({ version: 3 }) },
    reason: 'android/index.hbc.map has no debug ID',
  },
  {
    name: 'a bundle has the debug ID of another source map',
    files: { ...EXPORT, [IOS_BUNDLE]: 'bytecode ba451d5d-198d-4288-a480-ee115ca7d7da' },
    reason: 'ios/index.hbc does not contain the debug ID of its source map',
  },
])('uploads and publishes nothing when $name', ({ files, reason }) => {
  fs.rmSync(path.join(workDir, 'export'), { recursive: true });
  exportProduces(files);

  const { calls, status, stderr } = publish(...MESSAGE);

  expect(status).toBe(1);
  expect(stderr).toContain(reason);
  expect(calls).toHaveLength(1);
});

test('publishes nothing when the upload of the source maps fails', () => {
  installCli('sentry-expo-upload-sourcemaps', 'exit 1');

  const { calls, status } = publish(...MESSAGE);

  expect(status).toBe(1);
  expect(calls).not.toContainEqual(expect.stringMatching(/^eas /u));
});

test('stops before the export when a change is not committed', () => {
  fs.writeFileSync(path.join(appDir, 'index.ts'), '');

  const { calls, status, stderr } = publish(...MESSAGE);

  expect(status).toBe(1);
  expect(stderr).toContain('index.ts');
  expect(calls).toEqual([]);
});

test('stops before the export when main has moved past the release', () => {
  mergeToMainAfterTheRelease();

  const { calls, status, stderr } = publish(...MESSAGE);

  expect(status).toBe(1);
  expect(stderr).toContain('Start a hotfix branch from the release');
  expect(calls).toEqual([]);
});

test('publishes a hotfix branch that starts from the release', () => {
  mergeToMainAfterTheRelease();
  git('checkout', '--quiet', '-b', 'hotfix/1.0.0', 'release');
  commit({ 'fix.ts': '' });

  const { calls, status } = publish(...MESSAGE);

  expect(status).toBe(0);
  expect(calls).toContainEqual(expect.stringMatching(/^eas update /u));
});

test('publishes main to a channel that no store version reads', () => {
  mergeToMainAfterTheRelease();

  expect(publish(...MESSAGE, '--channel', 'preview').status).toBe(0);
});

test.each([
  { name: 'there is no message', args: [], reason: 'Add a message' },
  {
    name: 'the platform is unknown',
    args: [...MESSAGE, '--platform', 'web'],
    reason: '--platform is',
  },
])('stops before the export when $name', ({ args, reason }) => {
  const { calls, status, stderr } = publish(...args);

  expect(status).toBe(1);
  expect(stderr).toContain(reason);
  expect(calls).toEqual([]);
});
