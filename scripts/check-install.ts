import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import lock from '../bun.lock';

const ROOT = join(import.meta.dirname, '..');
const MAX_LISTED = 10;

const workspacePaths = new Map(
  Object.entries(lock.workspaces).map(([path, { name }]) => [name, path]),
);

// "expo/@expo/cli" is the copy of @expo/cli inside expo.
const packageNames = (key: string): string[] => key.match(/@[^/]+\/[^/]+|[^/]+/gu) ?? [];

const installedDir = (key: string): string => {
  const [first = '', ...nested] = packageNames(key);
  const top = workspacePaths.get(first) ?? join('node_modules', first);
  return join(ROOT, top, ...nested.flatMap((name) => ['node_modules', name]));
};

const directDependencies = new Set(
  Object.values(lock.workspaces).flatMap(({ dependencies, devDependencies, name }) =>
    Object.keys({ ...dependencies, ...devDependencies }).map((dependency) =>
      `${name}/${dependency}` in lock.packages ? `${name}/${dependency}` : dependency,
    ),
  ),
);

const findProblem = ([key, [locked]]: [string, [string, ...unknown[]]]): string | undefined => {
  if (locked.includes('@workspace:')) {
    return;
  }
  const manifest = join(installedDir(key), 'package.json');
  if (!existsSync(manifest)) {
    // Bun skips the optional packages of other platforms, so only a direct dependency must exist.
    return directDependencies.has(key) ? `${key}: ${locked} is not installed` : undefined;
  }
  const { name, version }: { name: string; version: string } = JSON.parse(
    readFileSync(manifest, 'utf8'),
  );
  const installed = `${name}@${version}`;
  return installed === locked ? undefined : `${key}: ${installed} is installed, not ${locked}`;
};

const problems = Object.entries(lock.packages).flatMap((entry) => findProblem(entry) ?? []);

if (problems.length > 0) {
  console.error(problems.slice(0, MAX_LISTED).join('\n'));
  if (problems.length > MAX_LISTED) {
    console.error(`and ${problems.length - MAX_LISTED} more.`);
  }
  console.error('node_modules does not match bun.lock. Run: bun install --frozen-lockfile');
  process.exit(1);
}
