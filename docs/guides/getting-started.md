# Getting started

This guide shows how to install the toolchain, connect the secrets and run the
development app on a simulator or emulator.

## Prerequisites

- A React Native development environment. Read the
  [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment).
- The [Expo tooling](https://docs.expo.dev/). The app uses a custom
  [development build](https://docs.expo.dev/develop/development-builds/introduction/),
  not Expo Go.
- [mise](https://mise.jdx.dev/), to install the correct tool versions.
- The [Doppler CLI](https://docs.doppler.com/docs/install-cli), to supply the
  secrets.
- An iOS simulator (Xcode) or an Android emulator (Android Studio).

## Install the toolchain

mise installs Node, Bun, EAS CLI, hk and Gitleaks at the versions in
`mise.toml`. From the repository root, run:

```sh
mise trust
mise install
```

`mise install` also installs the git hooks. Read
[Code quality](code-quality.md#git-hooks) for more information.

`mise install` does not change the `PATH` of your current shell. To use the
correct `node` and `bun` each time you open the directory, add the
[mise shell activation](https://mise.jdx.dev/getting-started.html#activate-mise).
If you do not use the activation, put `mise exec --` before each command, for
example `mise exec -- bun install`.

You can also work without mise. In that case, install these tools: Node 26
or later, Bun 1.4.4 or later, EAS CLI and hk.

## Install the packages

```sh
bun install
```

`bunfig.toml` sets a minimum package age of 3 days. Bun only installs package
versions that are at least 3 days old. Read
[Code quality](code-quality.md#dependency-age) to make an exception.

## Configure the secrets

The app uses Doppler for all environment values. There are no runtime `.env`
files.

1. Log in: `doppler login`.
2. Run `doppler setup`. `doppler.yaml` selects the project and the `dev`
   config. Thus, the command does not ask questions. In a new git worktree,
   the `post-checkout` git hook runs this command for you.
3. In Doppler, create the `dev`, `stg` and `prd` configs.
4. Add each variable from [`.env.schema`](../../.env.schema) to each config.
   Do not leave a value empty. Set `APP_ENV` to `development` in `dev`,
   `staging` in `stg` and `production` in `prd`.

The app does not start if a required variable is missing or empty. The CLI
shows the name of each missing variable. The variables are for these services:

- The app variant (`APP_ENV`)
- Expo and EAS
- Sentry
- PostHog
- RevenueCat

Read [Environments](environments.md) for the full configuration.

Expo and EAS CLI commands also need the secrets. To run these commands, use
the `expo` and `eas` scripts, for example `bun expo prebuild` or
`bun eas build:list`. Read
[Run Expo and EAS CLI commands](environments.md#run-expo-and-eas-cli-commands).

## Run the app

To run the development app on a simulator or emulator, use one of these
scripts:

```sh
bun run ios        # iOS simulator or device
bun run android    # Android emulator or device
```

Each script lists the available simulators, emulators and connected devices.
Pick one, or pass its name to skip the prompt: `bun run ios "iPhone 17 Pro"`.
The script builds the development app, installs it and starts the packager.
The scripts use `expo run` with the EAS build cache. Read
[Share development builds](#share-development-builds).

Rebuild only after a native change. `expo run` generates the iOS or Android
folder only when it is missing. After a change to `app.config.ts` or to a
config plugin, delete the generated iOS or Android folder first.
When only the JavaScript code changes, start only the packager:

```sh
bun run dev
```

To test a staging or production variant, use the matching build scripts:

| Environment | Builds                                                 |
| ----------- | ------------------------------------------------------ |
| Staging     | `bun run build:stg:ios`, `bun run build:stg:android`   |
| Production  | `bun run build:prod:ios`, `bun run build:prod:android` |

These builds run on your computer. They are local EAS builds. Each one writes an
artifact, but does not install it. Staging and production builds contain the
JavaScript bundle, so they do not use the packager. To use EAS cloud builders,
read [Environments](environments.md#cloud-builds).

### Share development builds

In `app.config.ts`, `buildCacheProvider` uses the
[EAS build cache provider](https://docs.expo.dev/guides/cache-builds-remotely/)
(`eas-build-cache-provider`). When you run `bun run ios` or
`bun run android`, Expo does these steps:

1. Expo calculates the project
   [fingerprint](https://docs.expo.dev/versions/latest/sdk/fingerprint/) for
   the platform.
2. Expo looks for a development build with the same fingerprint on EAS. If EAS
   has one, Expo downloads it and installs it. Expo does not build the native
   app.
3. If EAS does not have one, Expo builds the app on your computer. Then Expo
   uploads the build to EAS. The next person with the same fingerprint can use
   this build.

To use the cache, do these steps:

1. Log in to EAS with `eas login`.
2. Use an account that has access to the EAS project.

If you are not logged in, or if Expo cannot connect to EAS, Expo builds the app
on your computer as usual.

The fingerprint includes the resolved app configuration. Thus, the fingerprint
also changes when the Doppler values change. Two people can share a build only
when they use the same Doppler config, the same native code and the same native
dependencies.

These builds do not use the cache:

- iOS builds for a physical device (`--device`). The cache keeps only simulator
  builds.
- `eas build` commands. This includes the staging and production scripts and
  the cloud builds.

`appVersionSource` is `remote` in `eas.json`. Thus, a cached build keeps the
build number that it had when Expo made it. This is not a problem for
development.

Your EAS project keeps the uploaded builds and the fingerprint sources. Each
build contains the client configuration from Doppler. An EAS development build
contains the same configuration.

## Scripts

All the scripts are in `package.json`. To run a script, use
`bun run <script>`. mise installs only the toolchain and the git hooks.

| Group     | Scripts                                                                      |
| --------- | ---------------------------------------------------------------------------- |
| App       | `dev`, `ios`, `android`, `dev:storybook`                                     |
| CLIs      | `expo`, `eas` (the Expo and EAS CLIs with the Doppler values)                |
| Builds    | `build:stg:ios`, `build:stg:android`, `build:prod:ios`, `build:prod:android` |
| Quality   | `check`, `check:fix`, `typecheck`, `verify`, `verify:changed`                |
| Tests     | `test`, `test:related`, `test:coverage`                                      |
| Git hooks | `hooks:install`                                                              |
| Utilities | `clean`, `generate:icons`, `perf:bundle`                                     |

- `check:fix` changes files. `check` does not.
- `clean` removes the Watchman state, `.expo`, `coverage`, the full
  `node_modules` folder and the generated iOS and Android folders. Run `bun install` after `clean`.
- `verify` runs `deps:check` first, then `check`, `typecheck` and `test` in
  parallel. The Quality workflow runs each gate as its own job.

## Next steps

- [Architecture](architecture.md): where to put new code.
- [UI](ui.md): styles, icons, translations and Storybook.
- [Testing](testing.md): how to write and run tests.
