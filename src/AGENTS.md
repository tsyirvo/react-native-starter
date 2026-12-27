# App

Applies to `src/`, with the root `AGENTS.md`, routes included. Read [architecture](../docs/rules/mobile-architecture.md), [components](../docs/rules/mobile-components.md), [state](../docs/rules/mobile-state.md), [testing](../docs/rules/mobile-testing.md) and [native config](../docs/rules/mobile-native.md) for the task.

## Layers

`@/` maps to `src/`: write `@/infra/logger`, `@/shared/uiKit/primitives`. Use relative imports inside one module. dependency-cruiser checks the layer imports, with the rules in `depcruise.config.mjs`. `bun run check` runs it.

Biome `noRestrictedImports` in `biome.jsonc` enforces these imports:

| Import                                             | Rule                                          |
| -------------------------------------------------- | --------------------------------------------- |
| `@legendapp/state`                                 | Only `infra/store/` imports it: use its hooks |
| `@/shared/uiKit`                                   | Import a component group entry, not the root  |
| `AccessibilityInfo`, Reanimated `useReducedMotion` | Only `shared/a11y/` imports them              |

The infra wrappers here are `config`, `logger`, `toaster`, `haptics`, `date`, `i18n`, `monitoring`, `analytics` and `permissions`.

## Where things live

| Need                            | Path                                                                                                      |
| ------------------------------- | --------------------------------------------------------------------------------------------------------- |
| App config and build variants   | `app.config.ts`, `eas.json`, `env.ts`, `.env.schema` at the repo root                                     |
| Jest and Babel config           | `jest.config.mjs` on `jest.base.mjs`, `babel.config.js`, `__mocks__/` at the repo root                    |
| Testing module                  | `testing/`, imported as `@/testing`: `setup.ts` for the Jest setup, `utils.tsx` for `render`              |
| Logger                          | `infra/logger/`, imported from `@/infra/logger`                                                           |
| Error reporting                 | `infra/monitoring/`; the Sentry start in `application/instrumentation/startMonitoring.ts`                 |
| Runtime config                  | `infra/config/config.ts`, imported from `@/infra/config`                                                  |
| Platform constants              | `infra/config/platform.ts`                                                                                |
| Theme tokens                    | `shared/theme/tokens.ts` and `shared/theme/themes.ts`; the Unistyles setup in `shared/theme/unistyles.ts` |
| UI kit                          | `shared/uiKit/`, with no root barrel: see [UI kit](../docs/rules/ui-kit-and-assets.md)                    |
| Icons                           | `shared/icons/`; `bun run generate:icons` writes `shared/icons/font/`                                     |
| List primitive                  | `LegendList` from `@legendapp/list`                                                                       |
| Screen reader support           | `shared/a11y/`                                                                                            |
| Translations                    | `infra/i18n/resources/en/messages.ts` and `infra/i18n/resources/fr/messages.ts`                           |
| Analytics events                | `infra/analytics/analytics.events.ts`: each event and its properties                                      |
| Routes                          | `app/`; the root layout is `app/_layout.tsx`                                                              |
| Data hooks and the query client | `application/auth/queries/`; the client in `infra/api/queryClient.ts`                                     |
| Reports of a failed request     | `infra/api/queryClient.ts` reports each failed query and mutation, after the caller                       |
| Stores                          | `infra/store/`; the sign-out reset is `resetStore` in `infra/store/utils/resetStore.ts`                   |
| Assets                          | `assets/`, through the `Assets` entry point in `assets/index.ts`                                          |
| Feature flags                   | `infra/analytics/flags/flags.registry.ts`: each flag, its kind and its default                            |
| Purchases                       | `infra/purchase/`                                                                                         |

A file that holds the reference pattern of a layer: `application/appAvailability/` for a module with components and hooks, and `app/(protected)/(tabs)/(home)/index.tsx` for a thin route.

## Recipes

Add a screen:

1. Add the route file in `app/`, in kebab-case. It reads its params and renders the feature.
2. Add the feature folder in `features/<name>/` and export the screen from its `index.ts`.
3. Add the user-facing text as translation keys.

Add a data hook:

1. Add the hook beside its domain. The query client reports a failure, so the hook does not have to.
2. Give a mutation a `mutationKey` with a fixed first part, such as `['deleteProfile']`. Without one, its failures group as `unnamed`.
3. When you throw a new error for a caught one, pass the original as `cause`.
4. To add context, report in the caller with `Logger.error`. The first report of an error wins.

Add a translation key:

1. Add the key to `infra/i18n/resources/en/messages.ts`.
2. Add the same key to `infra/i18n/resources/fr/messages.ts`. The typecheck fails until French has it.

Describe an expected failure:

1. Write a describer beside the adapter that knows the error, such as `infra/purchase/describeStoreError.ts`.
2. Add it to `setFailureDescribers` in `application/instrumentation/startMonitoring.ts`, before `describeNativeError`.
3. Import it from its own file, not from an `index.ts`.

Add an analytics event:

1. Add the name and its properties to `infra/analytics/analytics.events.ts`.
2. Track it at the business action, in a hook.

Add a feature flag:

1. Add an entry to `infra/analytics/flags/flags.registry.ts`, with `onOffFlag` or `payloadFlag`, a kind and a default. The app uses the default until PostHog answers, and when PostHog does not send the flag.
   - `release` hides a new feature. Its default is off, and each read records who saw which side.
   - `operations` steers the live app, such as a maintenance or a minimum version. Its reads are not recorded.
2. Create the flag in PostHog with the same name, enabled at a 0% rollout.
3. Read it in `application/` with `useFlag`. For the first read outside React, export `readFlag` from the folder's `index.ts`. Features do not import `infra/analytics/flags`.
4. In a development build PostHog is off. Set `FLAG_OVERRIDES` to try the other side, such as `{"is-maintenance-mode": true}`.
5. In a test, set the values with `setFlags` from `infra/analytics/flags/testing`.

To turn a live flag off, set its rollout to 0% and keep the flag enabled. PostHog does not send a disabled flag, so the app falls back to the default, which can be on.

Add a store value:

1. Add the value to a slice in `infra/store/app/app.store.ts`. Keep persisted and transient values in separate observables.
2. Export a hook that reads it with `useValue`, and a function that sets it.
3. Reset it in the function that `registerStoreReset` registers, so sign-out clears it.

Add an icon:

1. Add the single-color SVG to `shared/icons/svgs/`. The file name is the icon name.
2. Run `bun run generate:icons` and commit `shared/icons/font/`.

## Read for the task

| Task                                                | Rules                                                                                  |
| --------------------------------------------------- | -------------------------------------------------------------------------------------- |
| A UI kit import, safe areas, assets, screen readers | [UI kit, assets and accessibility](../docs/rules/ui-kit-and-assets.md)                 |
| Tests                                               | [Mobile testing](../docs/rules/mobile-testing.md), [testing](../docs/rules/testing.md) |
| Dependencies, native config, builds                 | [Native config](../docs/rules/native.md)                                               |
| Routes                                              | The `expo-router` skill, adapted to `app/` and its route groups                        |
| Server data or networking                           | [State](../docs/rules/mobile-state.md); the `expo-data-fetching` skill                 |
| Driving the running app                             | [Agent tooling](../docs/rules/agent-tooling.md), the `project-device-automation` skill |
