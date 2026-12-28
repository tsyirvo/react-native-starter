# Agent tooling

Repo rule: it extends [agent docs](agent-docs.md) with the app facts, skills, MCP servers and hooks of this repo.

## App

| Build       | iOS bundle id and Android package   |
| ----------- | ----------------------------------- |
| Development | `com.tsyirvo.rnstarter.development` |
| Staging     | `com.tsyirvo.rnstarter.staging`     |
| Production  | `com.tsyirvo.rnstarter`             |

- Build and install the development build: `bun run ios "<simulator name>"` or `bun run android "<emulator name>"`. Always pass the device name. Rebuild only after a native, dependency, config plugin or icon font change.
- The scripts share their builds through the EAS build cache. The provider hides an upload error. When `Build successfully uploaded` does not show after a local build, run `bun eas whoami`: the account must have access to the EAS project. The EAS free plan also limits the uploads of an account each month.
- A development build holds the native code of the day it was built. After a native dependency changes, an older build crashes at start with an error that names a native module. Compare the install date with the last native change first, then run the build script again.
- Metro: `bun run dev`. It needs Doppler access and serves the dev client on port 8081. Pass `--port <port>` after `--` when 8081 is busy.
- First launch: open `exp+rn-starter://expo-development-client/?url=http%3A%2F%2Flocalhost%3A<port>`. The first link on a simulator shows the iOS prompt "Open in Dev?": press Open. A LogBox overlay about RevenueCat offerings can cover the screen: dismiss it with `react-native dismiss-overlay`. When the dev launcher stays, Metro is not connected: fix Metro.
- On Android, the first cold start asks for the 'nearby devices' permission. While the prompt shows, the app drops the link: accept it, then send the link again.
- A check that needs no other process: open the app with `--relaunch`, then `wait text "React Native Template"`. For a tap check, fill `id="LoginFormPasswordInput"` with any value and press `id="LoginFormSubmitButton"`. Then `wait text "Features"` passes on the tab bar.

## Skills

- Repo skills live in `.agents/skills/`, and `.claude/skills` links to that folder.
- `project-device-automation` runs the app on a simulator, with `agent-device`, `ios-simulator`, `android-emulator` and `dogfood`.

## MCP servers

Servers, permissions and client setup are in [MCP setup and permissions](../agents/mcp/README.md).

`.pi/mcp.json` is made from `.mcp.json`, with the `agent-device` server off: Pi drives the app through the CLI. After each change to `.mcp.json`, run `jq '.mcpServers["agent-device"].enabled = false' .mcp.json > .pi/mcp.json`.

TODO(prod): Replace `<posthog-project-id>` with the ID of the PostHog project of your app. When you add a PostHog MCP server, pass `<posthog-project-id>` as `project_id` in each call: without it, the server can use the project of another app.

The local `agent-device` server runs the version that `mise.toml` pins, so no update arrives unchosen. Move the pin in `mise.toml` in the same change as the skills.

## Hooks

After each `Edit`, `Write` or `MultiEdit`, Claude Code runs `scripts/agent-hooks/format-edited-file.ts`. It runs `biome check --write` on the file, and returns the diagnostics that remain. It cannot undo the edit.

## Review bots

CodeRabbit and Greptile review pull requests. `.coderabbit.yaml` and `.greptile/config.json` hold their settings. `.greptile/files.json` names the rules that Greptile reads for each path: add a new rule file there too.

- Skip both reviews: open the pull request with the `skip-review` label, as in `gh pr create --label skip-review`. A label added later can come after a review starts.
- Greptile reviews a pull request once, when it opens or leaves draft. To review again after a push, comment `@greptileai review`. Each review costs credits.

## Enforcement

- `.claude/settings.json` runs the hook on each edit.
- The rest is review only.
