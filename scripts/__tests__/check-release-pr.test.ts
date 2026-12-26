import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const RELEASE_BRANCH = 'release-please--branches--main--components--app';
const script = join(process.cwd(), 'scripts/check-release-pr.ts');
let root: string;
let repo: string;

// Git hooks export GIT_DIR, which would point these commands at the real repo.
const env = {
  ...process.env,
  GIT_DIR: undefined,
  GIT_INDEX_FILE: undefined,
  GIT_WORK_TREE: undefined,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};

const git = (...args: string[]) => {
  const result = spawnSync('git', args, { cwd: repo, encoding: 'utf8', env });
  if (result.status !== 0) {
    throw new Error(result.stderr);
  }
  return result.stdout.trim();
};

const commit = (message: string, file?: string) => {
  if (file) {
    mkdirSync(join(repo, file, '..'), { recursive: true });
    writeFileSync(join(repo, file), message);
    git('add', file);
  }
  git('commit', '--quiet', '--allow-empty', '-m', message);
  git('push', '--quiet', 'origin', 'main');
  return git('rev-parse', 'HEAD');
};

const openReleasePr = (listed: string[]) => {
  git('switch', '--quiet', '--create', RELEASE_BRANCH);
  writeFileSync(join(repo, 'CHANGELOG.md'), listed.join('\n'));
  git('add', 'CHANGELOG.md');
  git('commit', '--quiet', '-m', 'chore: release main');
  git('push', '--quiet', 'origin', RELEASE_BRANCH);
  git('switch', '--quiet', 'main');
};

const createRepo = (rootPackage: { 'exclude-paths'?: string[] } = {}) => {
  spawnSync('git', ['init', '--quiet', '--bare', join(root, 'origin.git')], { env });
  mkdirSync(join(repo, 'scripts'), { recursive: true });
  git('init', '--quiet', '--initial-branch=main');
  git('remote', 'add', 'origin', join(root, 'origin.git'));
  cpSync(script, join(repo, 'scripts/check-release-pr.ts'));
  writeFileSync(join(repo, 'package.json'), JSON.stringify({ name: 'app' }));
  writeFileSync(
    join(repo, 'release-please-config.json'),
    JSON.stringify({ packages: { '.': rootPackage } }),
  );
  writeFileSync(join(repo, 'CHANGELOG.md'), '');
  git('add', '.');
  git('commit', '--quiet', '-m', 'chore: release 1.0.0');
  git('tag', 'v1.0.0');
  git('push', '--quiet', '--tags', 'origin', 'main');
};

const check = (...args: string[]) =>
  spawnSync('bun', ['scripts/check-release-pr.ts', ...args], { cwd: repo, encoding: 'utf8', env });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'check-release-pr-'));
  repo = join(root, 'repo');
});

afterEach(() => {
  rmSync(root, { force: true, recursive: true });
});

test('passes when the release PR lists every commit', () => {
  createRepo();
  openReleasePr([commit('feat: one', 'one.txt'), commit('fix: two', 'two.txt')]);
  const result = check();
  expect(result.stdout).toContain('lists all 2 commits since v1.0.0');
  expect(result.status).toBe(0);
});

test('fails and names only the commit that the release PR misses', () => {
  createRepo();
  const listed = commit('feat: one', 'one.txt');
  openReleasePr([listed]);
  const missing = commit('fix: two', 'two.txt');
  const result = check();
  expect(result.stderr).toContain(`missing: ${missing} fix: two`);
  expect(result.stderr).not.toContain(listed);
  expect(result.status).toBe(1);
});

test('checks the changelog of HEAD, not of the release PR, when HEAD is given', () => {
  createRepo();
  const listedOnReleasePr = commit('feat: one', 'one.txt');
  openReleasePr([listedOnReleasePr]);
  const result = check('HEAD');
  expect(result.stderr).toContain(`missing: ${listedOnReleasePr} feat: one`);
  expect(result.status).toBe(1);
});

test('passes without a release PR when nothing merged since the release', () => {
  createRepo();
  const result = check();
  expect(result.stdout).toContain('lists all 0 commits since v1.0.0');
  expect(result.status).toBe(0);
});

test('reports a missing commit that changes no files', () => {
  createRepo();
  openReleasePr([commit('feat: one', 'one.txt')]);
  const missing = commit('chore: set the release version');
  const result = check();
  expect(result.stderr).toContain(`missing: ${missing} chore: set the release version`);
  expect(result.status).toBe(1);
});

test('ignores the commits that Release Please leaves out because of exclude-paths', () => {
  createRepo({ 'exclude-paths': ['backend'] });
  openReleasePr([commit('feat: one', 'one.txt')]);
  commit('feat: backend only', 'backend/two.txt');
  commit('chore: no files');
  const result = check();
  expect(result.stdout).toContain('lists all 1 commits since v1.0.0');
  expect(result.status).toBe(0);
});
