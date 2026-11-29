import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

interface Scope {
  generated: string;
  schemaDir: string;
}

const ROOT = join(import.meta.dirname, '..');
const SCOPES: readonly Scope[] = [{ schemaDir: '.', generated: 'varlock-env.d.ts' }];

// The schema file alone is the entry point: an ignored .env.local must not join the audit.
const schemaFile = (scope: Scope) => `${scope.schemaDir}/.env.schema`;

const didSucceed = (command: string, args: readonly string[]) =>
  spawnSync(command, args, {
    cwd: ROOT,
    env: { ...process.env, VARLOCK_TELEMETRY_DISABLED: '1' },
    stdio: 'inherit',
  }).status === 0;

const failures = SCOPES.filter(
  (scope) =>
    !(
      didSucceed('varlock', ['codegen', '-p', schemaFile(scope)]) &&
      didSucceed('varlock', ['audit', '-p', schemaFile(scope)]) &&
      (!process.env.CI || didSucceed('git', ['diff', '--exit-code', '--', scope.generated]))
    ),
);

if (failures.length > 0) {
  process.stderr.write(
    `env check failed for: ${failures.map((scope) => scope.schemaDir).join(', ')}\n` +
      'In CI, a diff means the generated types are stale: run `bun run env:check` and commit them.\n',
  );
  process.exit(1);
}
