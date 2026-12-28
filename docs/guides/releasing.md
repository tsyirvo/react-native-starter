# Releasing

This guide shows how a version of the app goes from `main` to the stores.
It also shows how to send JavaScript-only fixes as over-the-air (OTA) updates
after the release.

## Concepts

- **Version** (for example `2.3.0`): the version that users see. It comes from
  `package.json`. It identifies a release, not a binary. iOS and Android use
  the same version.
- **Build number** (iOS `CFBundleVersion`, Android `versionCode`): it must
  increase for each upload. EAS manages it remotely, through
  `appVersionSource: remote` and `autoIncrement` in `eas.json`. Do not edit it.
- **Runtime version**: `app.config.ts` uses the `appVersion` policy. An OTA
  update only goes to binaries that have exactly the same version.

If a store rejects a build, upload a **new build of the same version**. Do not
increase the version. Both stores accept a new build for a version that is not
released yet.

## How Release Please makes versions and the changelog

[Release Please](https://github.com/googleapis/release-please) reads the
conventional commits on `main` since the last release tag. On each push to
`main`, the **Release** workflow updates one open pull request, the
**release PR** (`chore(main): release x.y.z`). The release PR contains the
`package.json` version change and the new `CHANGELOG.md` entry.

Pull requests are squash-merged, so the PR title becomes the commit message.
The **PR title** workflow checks that each title uses the conventional commit
format. The `commit-msg` hook checks only local commits.

| Commit                                      | Next version |
| ------------------------------------------- | ------------ |
| `fix:`, `perf:`, `chore:`, `refactor:`, ... | Patch        |
| `feat:`                                     | Minor        |
| `feat!:` or a `BREAKING CHANGE:` footer     | Major        |
| A `Release-As: 3.0.0` footer in the commit  | That version |

Use `Release-As` when the commit types do not give the right version, for
example for a major Expo SDK upgrade. Add the footer to the commit description
in the GitHub squash-merge dialog.

`CHANGELOG.md` groups the entries by commit type: Features, Bug Fixes,
Performance, Reverts and Other Changes.

Each run reads all the commits since the last release tag, not only the commits
of its push. Thus, a stack of pull requests that merges in one push needs only
one run, and a later run repairs a missed one.

Do not edit the version in `package.json` or the `CHANGELOG.md` file manually.
Release Please owns both.

### When the release PR misses a commit

The release PR is only as recent as the last successful **Release** run. If the
workflow fails or does not start, the release PR stays old and shows no warning.
This command compares it with `main`, and lists each missing commit:

```sh
bun run release:check
```

The command uses only git, so it also works when GitHub Actions is down. The
`build:prod:ios` and `build:prod:android` scripts run
`bun run release:check HEAD` first. This form checks the commit to build, and
the script does not build when that commit misses one.

To repair the release PR:

1. Open the last **Release** run and fix the cause of its failure. If GitHub did
   not start the job, look at **Billing & plans** in the account settings.
2. Run the workflow again: `gh workflow run release.yml`.
3. If a commit is still missing, Release Please cannot read its message. Release
   Please does not list a commit whose message is not a conventional commit.

### One-time setup

1. Create a fine-grained personal access token (PAT) for this repository. Give
   it read and write access to **Contents**, **Pull requests** and **Issues**
   (for labels).
2. Add the token as the `RELEASE_PLEASE_TOKEN` repository secret.
3. In the repository settings, permit squash merging. Set the default squash
   commit message to start with the PR title.
4. In a new app, push a first tag for the version in `package.json`, for example
   `git tag v1.0.0 && git push origin v1.0.0`. The production build scripts
   compare the release PR with the last tag, and fail without one.

The workflow needs a PAT because GitHub does not run workflows on pull
requests that `GITHUB_TOKEN` opens. Without a PAT, CI does not run on the
release PR.

With the PAT, only the **PR title** check runs on the release PR. The release
PR changes only the version and the changelog, so other checks are not
necessary:

- **Quality** skips `release-please--*` branches.
- CodeRabbit and Greptile skip pull requests with a `chore(main): release` title.

## Release a store version

Merge the release PR **last**, after both stores approve the build.

1. **Freeze `main`.** Do not merge other pull requests while the stores
   review a version. Release Please makes the release PR again from all of
   `main`. If you merge a change during the review, the changelog shows it,
   but the binary in review does not contain it.
2. **Check the release PR.** Run `bun run release:check`. Then use the list in
   the release PR as the test plan.
3. **Build the head commit of the release PR.** Check out the release PR branch
   with `gh pr checkout <number>`. Then `package.json` already has the new
   version. Build both platforms for production. Read
   [Submit to the stores](#submit-to-the-stores).
4. **Submit both builds** for review. Before you submit, enable these settings:
   - **Manually release this version** in App Store Connect.
   - **Managed publishing** in the Play Console.

   With these settings, an approved build waits for you. It does not go live
   when the store approves it.

5. **If a store rejects the build:**
   - For a problem in the metadata, screenshots or reviewer notes, fix it in
     App Store Connect or the Play Console. You do not need a new build.
   - For a problem in the code, merge the fix to `main` in a normal pull
     request. Release Please updates the same release PR. Usually, the version
     does not change. Build again from the new head commit and submit the new
     build. The build number increases, but the version stays the same.
   - If only one store rejected the build, build and submit again only for that
     platform. If the fix also applies to the other platform, do both.
6. **When both stores approve, run `bun run release:check` again, then merge the
   release PR.** The new tag includes all of `main`. If the release PR misses a
   commit at this point, no changelog ever lists it. After the merge, Release
   Please:
   - changes the version in `package.json`,
   - writes `CHANGELOG.md`,
   - adds the `vx.y.z` tag,
   - creates the GitHub release from the approved code.
7. **Publish in the stores.** The settings from step 4 keep both approved
   builds on hold. Publish them together, so both platforms go live at the
   same time.

After the merge, you can merge pull requests into `main` again.

## Submit to the stores

Production builds run on your computer, with the Doppler `prd` config:

```sh
bun run build:prod:ios       # writes build-<timestamp>.ipa in the repo root
bun run build:prod:android   # writes build-<timestamp>.aab in the repo root
```

Submit the files with the `production` submit profile:

```sh
DOPPLER_CONFIG=prd bun eas submit --platform ios --profile production \
  --path build-<timestamp>.ipa
DOPPLER_CONFIG=prd bun eas submit --platform android --profile production \
  --path build-<timestamp>.aab
```

These commands use the `eas` script. This script runs EAS CLI with
`doppler run`. EAS CLI reads `app.config.ts`, and `app.config.ts` checks the
environment values. Git ignores the build files.
Delete them after you submit them.

About the `production` submit profile in `eas.json`:

- It sends Android builds to the Play Console **production** track. The EAS
  default is `internal`. With Managed publishing on, the build goes to review
  and waits until you publish it.
- It has no store credentials, so EAS CLI asks for them. To submit without
  questions, add `ascAppId` and `serviceAccountKeyPath` to the profile.
- Google requires you to make the **first** Android upload manually in the
  Play Console. EAS Submit works for the subsequent uploads.

### Use EAS cloud builders

To build in the cloud, first push the `prd` config to the EAS `production`
environment. Read [Environments](environments.md#cloud-builds). Then build and
submit in one step:

```sh
DOPPLER_CONFIG=prd bun eas build --profile production --platform all --auto-submit
```

Cloud builds and submissions use paid EAS resources.

## OTA updates

OTA updates are enabled only for production builds. `updates.enabled` depends
on `APP_ENV=production`. An OTA update sends JavaScript and asset changes to a
store version that users already have, with no store review.

The app never waits for an update. `expo-updates` downloads it in the
background at a cold start, and applies it at the next cold start.

OTA updates are not releases. They do not change the version, add a tag or go
through the release PR.

### When to use an OTA update

Use an OTA update only when **all** of these conditions are true:

- The change contains only JavaScript or assets. These changes need a new
  store build: native code, new or updated native dependencies, config plugins
  and the icon font.
- The target binary is the current store version, for example `2.3.0`.
- The change does not need native code that is in `main` but not in that
  binary.

### Publish an OTA update

Start from the release tag, not from `main`. `main` can contain native
changes that the store binary does not have.

An update replaces the full JavaScript bundle. Thus, each hotfix must contain
all the earlier hotfixes for that version.

- Make the first hotfix branch from the tag.
- Make each subsequent hotfix branch from the last commit of the previous
  hotfix, for example `hotfix/<previous-name>`.

```sh
git switch -c hotfix/<name> v2.3.0   # subsequent hotfixes: hotfix/<previous-name>
bun install --frozen-lockfile        # use the released dependencies
# apply and commit the fix
bun run update:prod --message "fix: <description>" --rollout-percentage 10
```

The command exports the update, checks its source maps, uploads them to Sentry,
then publishes the same files. It uses the Doppler `prd` config. When a step
fails, nothing is published. It also stops when the working tree has changes
that are not committed. Add `--platform ios` or `--platform android` to update
one platform.

Do not publish with `eas update` alone: it uploads no source maps, so Sentry
cannot show readable stack traces for the errors of the update. Do not add the
`--environment` flag of EAS CLI either: the values stored on EAS would replace
the Doppler values in the app config of the update.

A tag from before `update:prod` existed does not have the command. In that
case, cherry-pick the commit that adds it onto the hotfix branch.

The update gets its runtime version from `package.json` (`2.3.0` on the tag).
Thus, it goes only to `2.3.0` binaries.

Read the errors of the update in Sentry with the tag `expo.updates.update_id`.
The release in Sentry is the store version, so only this tag tells an update
from its binary. When there is no new error, send the update to all users:

```sh
DOPPLER_CONFIG=prd bun eas update:edit <update-group-id> --rollout-percentage 100
```

Then open a pull request from the hotfix branch into `main`, so the next
store version also contains the fix. The changelog of the next release shows
its commit.

The command also stops on a branch that holds later commits of `main`. There,
the version is still the released one, but the store binary does not have the
native code of those commits.

> **Warning:** without `--rollout-percentage`, an update goes to all users of
> that version immediately. Test it on a production build before you publish it.
