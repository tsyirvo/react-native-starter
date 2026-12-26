import { spawnSync } from 'node:child_process';

import packageJson from '../package.json' with { type: 'json' };
import releaseConfig from '../release-please-config.json' with { type: 'json' };

interface ReleaseConfig {
  packages: { '.': { 'exclude-paths'?: string[] } };
}

const MAIN = 'origin/main';
const RELEASE_BRANCH = `origin/release-please--branches--main--components--${packageJson.name}`;
const { packages }: ReleaseConfig = releaseConfig;
const [checkedRef = RELEASE_BRANCH] = process.argv.slice(2);

const git = (args: readonly string[]): string => {
  const result = spawnSync('git', args, { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(' ')} failed: ${result.stderr.trim()}`);
  }
  return result.stdout.trim();
};

const commitsSince = (tag: string): string[] => {
  const excluded = (packages['.']['exclude-paths'] ?? []).map((path) => `:(exclude)${path}`);
  // A path filter hides the commits that change no files. Release Please lists
  // those commits, except when the repo has exclude-paths.
  const pathFilter = excluded.length > 0 ? ['--', '.', ...excluded] : [];
  return git(['log', '--format=%H %s', `${tag}..${MAIN}`, ...pathFilter])
    .split('\n')
    .filter(Boolean);
};

git(['fetch', '--quiet', '--prune', '--tags', 'origin']);

const releaseTag = git(['describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*', MAIN]);
const commits = commitsSince(releaseTag);
const changelog = commits.length > 0 ? git(['show', `${checkedRef}:CHANGELOG.md`]) : '';
const missing = commits.filter((commit) => !changelog.includes(commit.slice(0, 40)));

for (const commit of missing) {
  console.error(`missing: ${commit}`);
}
if (missing.length > 0) {
  console.error(
    `${checkedRef} misses ${missing.length} of ${commits.length} commits since ${releaseTag}. See "When the release PR misses a commit" in the releasing guide.`,
  );
  process.exit(1);
}
console.log(`${checkedRef} lists all ${commits.length} commits since ${releaseTag}.`);
