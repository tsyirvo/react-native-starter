# Changelog

## [2.5.0](https://github.com/tsyirvo/react-native-starter/compare/v2.4.0...v2.5.0) (2026-12-28)


### Features

* **mobile:** return the outcome of a purchase ([#539](https://github.com/tsyirvo/react-native-starter/issues/539)) ([40fe254](https://github.com/tsyirvo/react-native-starter/commit/40fe25450b06ab8c64698b585bc5c3b87da51685))
* **mobile:** send isTestDevice to PostHog with every event ([#531](https://github.com/tsyirvo/react-native-starter/issues/531)) ([f22d9a8](https://github.com/tsyirvo/react-native-starter/commit/f22d9a8e69a15bd115b2f4df47b0411a0cc7d2ce))
* **mobile:** tag App Review physical iPhones as test devices ([#529](https://github.com/tsyirvo/react-native-starter/issues/529)) ([8d22ed2](https://github.com/tsyirvo/react-native-starter/commit/8d22ed23419a4140fc1df1027d364139fa01951a))
* **monitoring:** report failed queries and mutations by name ([#555](https://github.com/tsyirvo/react-native-starter/issues/555)) ([fe5c26b](https://github.com/tsyirvo/react-native-starter/commit/fe5c26b41111bf446d4ba20e75c736e9b286965e))
* **monitoring:** send every error through one reporter ([#554](https://github.com/tsyirvo/react-native-starter/issues/554)) ([17fb533](https://github.com/tsyirvo/react-native-starter/commit/17fb533dd18cf224b598735e8d0c088ac6041b0e))
* one analytics module, with flags that reach an open app ([#560](https://github.com/tsyirvo/react-native-starter/issues/560)) ([9d6e1d0](https://github.com/tsyirvo/react-native-starter/commit/9d6e1d06a39ce8e55ad7a0dc900cc1715b24127b))
* **release:** add a check for commits missing from the release PR ([#556](https://github.com/tsyirvo/react-native-starter/issues/556)) ([b1090e8](https://github.com/tsyirvo/react-native-starter/commit/b1090e8636f3eb7fe3faa2ff4d53a29951697610))


### Bug Fixes

* **auth:** forget the user when a session ends without a sign-out ([#552](https://github.com/tsyirvo/react-native-starter/issues/552)) ([9cb05f3](https://github.com/tsyirvo/react-native-starter/commit/9cb05f395ac92fd818db722b44edc4b8ec703f3e))
* **mobile:** handle pending purchases and refreshes after sign-out ([#544](https://github.com/tsyirvo/react-native-starter/issues/544)) ([fe62a6c](https://github.com/tsyirvo/react-native-starter/commit/fe62a6c986e12427125963617f60f109724406c3))
* **mobile:** keep Hermes engine frames out of the app bundle in Sentry ([#530](https://github.com/tsyirvo/react-native-starter/issues/530)) ([67dddb9](https://github.com/tsyirvo/react-native-starter/commit/67dddb9cdcbdb16eb23e31981724c4f92bff050f))
* **mobile:** recover from failed token refresh and SDK setup ([#535](https://github.com/tsyirvo/react-native-starter/issues/535)) ([5a98f01](https://github.com/tsyirvo/react-native-starter/commit/5a98f01fc89bfde8e58a825e8112d6556be87d94))
* **mobile:** show the update gate as soon as flags load ([#538](https://github.com/tsyirvo/react-native-starter/issues/538)) ([15efa1f](https://github.com/tsyirvo/react-native-starter/commit/15efa1fd09bf336b90ad09763ff29143d423881a))
* never hold the splash screen on updates ([#547](https://github.com/tsyirvo/react-native-starter/issues/547)) ([5b59ff5](https://github.com/tsyirvo/react-native-starter/commit/5b59ff5558a1be3cac6240d5c691db725759fa4f))
* **release:** upload source maps before an OTA update goes live ([#557](https://github.com/tsyirvo/react-native-starter/issues/557)) ([65a6bf2](https://github.com/tsyirvo/react-native-starter/commit/65a6bf220bfbbc4b45bb83a9f19c854f9a85c02c))
* show the update or maintenance screen before the app mounts ([#549](https://github.com/tsyirvo/react-native-starter/issues/549)) ([d46ca20](https://github.com/tsyirvo/react-native-starter/commit/d46ca2009d6dd716574d91913846e08106bf7971))
* stop verify on old installs and production releases from main ([#564](https://github.com/tsyirvo/react-native-starter/issues/564)) ([6d19bd3](https://github.com/tsyirvo/react-native-starter/commit/6d19bd329f73a5eb8c232562a29b3034e92ecc1f))


### Documentation

* **rules:** let agents use the EAS build cache without approval ([#546](https://github.com/tsyirvo/react-native-starter/issues/546)) ([8013b67](https://github.com/tsyirvo/react-native-starter/commit/8013b67cfc72563e2cce7889842db0c01c16d141))


### Other Changes

* add MIT license ([#532](https://github.com/tsyirvo/react-native-starter/issues/532)) ([0261506](https://github.com/tsyirvo/react-native-starter/commit/02615066f2c1f8efd0307524ca734e4005534080))
* configure Greptile reviews and a skip-review label ([#563](https://github.com/tsyirvo/react-native-starter/issues/563)) ([50a4bbe](https://github.com/tsyirvo/react-native-starter/commit/50a4bbe7030a6804314b096d609db6473ed14086))
* **deps:** bump the github-actions group across 1 directory with 2 updates ([#533](https://github.com/tsyirvo/react-native-starter/issues/533)) ([c873ebb](https://github.com/tsyirvo/react-native-starter/commit/c873ebbc65b34dfc5e76248d6bd9eccb046cec87))
* **deps:** bump the github-actions group across 1 directory with 3 updates ([#558](https://github.com/tsyirvo/react-native-starter/issues/558)) ([b86a76a](https://github.com/tsyirvo/react-native-starter/commit/b86a76a2cc3df0c98a4e114390bb73e813cfdf3f))
* **deps:** bump the github-actions group across 2 directories with 3 updates ([#526](https://github.com/tsyirvo/react-native-starter/issues/526)) ([6f704ec](https://github.com/tsyirvo/react-native-starter/commit/6f704ec52f06aa7e4bb68e44ea5762ec8c06df27))
* fail checks on imports that break the layers ([#536](https://github.com/tsyirvo/react-native-starter/issues/536)) ([0638e8a](https://github.com/tsyirvo/react-native-starter/commit/0638e8a4e49320198f12cccf5b3995141e87f681))
* fix the mechanical Biome warnings ([#541](https://github.com/tsyirvo/react-native-starter/issues/541)) ([ed3cdf2](https://github.com/tsyirvo/react-native-starter/commit/ed3cdf2ccaa1f385f6efea4f2f5bdeef0b7f11e8))
* **mobile:** fix the React Compiler and type warnings ([#542](https://github.com/tsyirvo/react-native-starter/issues/542)) ([a6e7a94](https://github.com/tsyirvo/react-native-starter/commit/a6e7a94e76ba3e9d12c995d44bda3eed10446160))
* **mobile:** let features call analytics directly ([#545](https://github.com/tsyirvo/react-native-starter/issues/545)) ([9d6f995](https://github.com/tsyirvo/react-native-starter/commit/9d6f99511f05bf4bdfcb0d3c8ab981302e345c54))
* **mobile:** move the React Compiler transform to the Jest base config ([#548](https://github.com/tsyirvo/react-native-starter/issues/548)) ([9e55370](https://github.com/tsyirvo/react-native-starter/commit/9e553707fc2f62416b541a16d3ec0b3454765d3d))
* **mobile:** remove nested index files ([#540](https://github.com/tsyirvo/react-native-starter/issues/540)) ([b42978b](https://github.com/tsyirvo/react-native-starter/commit/b42978bd58398036c8f31b5491baa84eaf1dfb81))
* **mobile:** use the @/ import alias ([#537](https://github.com/tsyirvo/react-native-starter/issues/537)) ([c789922](https://github.com/tsyirvo/react-native-starter/commit/c789922f23f70227c1b2618ff71f189a0a544a74))
* move agent-device and its skills to 0.22.4 ([#527](https://github.com/tsyirvo/react-native-starter/issues/527)) ([35b18fb](https://github.com/tsyirvo/react-native-starter/commit/35b18fbf60cc8ff3edf8f03bcea436a58dbde48d))
* remove Maestro and fix the Android dev client link ([#534](https://github.com/tsyirvo/react-native-starter/issues/534)) ([30c1da4](https://github.com/tsyirvo/react-native-starter/commit/30c1da4e8bb9a4460805f8ddb37abc2bd9f86843))
* upgrade @sentry/react-native to 8.40.2 ([#553](https://github.com/tsyirvo/react-native-starter/issues/553)) ([7d2829f](https://github.com/tsyirvo/react-native-starter/commit/7d2829fba5ffd5d71b78175e66c1fa46f61318d4))
* upgrade dependency-cruiser and update two coding rules ([#551](https://github.com/tsyirvo/react-native-starter/issues/551)) ([6c0dbde](https://github.com/tsyirvo/react-native-starter/commit/6c0dbde29e466c04448631169b542719eb628758))
* upgrade posthog-react-native to 5.6.2 ([#559](https://github.com/tsyirvo/react-native-starter/issues/559)) ([7404864](https://github.com/tsyirvo/react-native-starter/commit/740486425a9590d05cd0025d259ea6004d2daa8e))
* upgrade RevenueCat to 11.1.1 ([#550](https://github.com/tsyirvo/react-native-starter/issues/550)) ([89f2716](https://github.com/tsyirvo/react-native-starter/commit/89f27160000f2978399cea3e6f133c48b8d02034))

## [2.4.0](https://github.com/tsyirvo/react-native-starter/compare/v2.3.0...v2.4.0) (2026-12-06)


### Features

* **a11y:** add shared accessibility toolkit and wire it into the UI kit ([#510](https://github.com/tsyirvo/react-native-starter/issues/510)) ([745047a](https://github.com/tsyirvo/react-native-starter/commit/745047a55e423cd96a5bcafa603dcaea326ded54))
* **config:** declare env vars in a committed .env.schema ([#522](https://github.com/tsyirvo/react-native-starter/issues/522)) ([3d00fd5](https://github.com/tsyirvo/react-native-starter/commit/3d00fd58381c254e2ae3968c02365109cce67373))
* setup EAS dev build caching ([#501](https://github.com/tsyirvo/react-native-starter/issues/501)) ([746dd6f](https://github.com/tsyirvo/react-native-starter/commit/746dd6f2f5164f128f86fcf0a81178c24be4f8f4))
* tag Sentry events from store test devices and stop native reports when Sentry is disabled ([#524](https://github.com/tsyirvo/react-native-starter/issues/524)) ([a714e63](https://github.com/tsyirvo/react-native-starter/commit/a714e63bab698ca6f85c27af778fccfe624af237))


### Bug Fixes

* let tab screen content scroll under the system bars ([#509](https://github.com/tsyirvo/react-native-starter/issues/509)) ([d5fe355](https://github.com/tsyirvo/react-native-starter/commit/d5fe35573a56d11266497bb06389bc2623d8b301))


### Performance

* **ci:** run each verify gate in its own CI job ([#521](https://github.com/tsyirvo/react-native-starter/issues/521)) ([2e47f9a](https://github.com/tsyirvo/react-native-starter/commit/2e47f9a313b59ec52a8c2831c4a38fda721c5094))
* **test:** isolate Jest mocks and keep the CI Jest cache warm ([#518](https://github.com/tsyirvo/react-native-starter/issues/518)) ([4efa633](https://github.com/tsyirvo/react-native-starter/commit/4efa633c99ca13ad416a56121e9f361eff4b4a52))


### Documentation

* **agents:** one set of coding rules and checked doc paths ([#519](https://github.com/tsyirvo/react-native-starter/issues/519)) ([bc2989c](https://github.com/tsyirvo/react-native-starter/commit/bc2989c260f11a1ca8a50443a70d8336c9a0109d))


### Other Changes

* check the dependency graph with dependency-cruiser ([#516](https://github.com/tsyirvo/react-native-starter/issues/516)) ([433c108](https://github.com/tsyirvo/react-native-starter/commit/433c108e7c5758eec22350bb15495de1ebe44523))
* cleanup scripts & doppler usage ([#503](https://github.com/tsyirvo/react-native-starter/issues/503)) ([28a725b](https://github.com/tsyirvo/react-native-starter/commit/28a725b9ee9b792d4cdd115487440f0ac219539f))
* **deps:** bump jdx/mise-action from 5.2.10 to 5.5.0 in the github-actions group across 1 directory ([#523](https://github.com/tsyirvo/react-native-starter/issues/523)) ([ef05ef7](https://github.com/tsyirvo/react-native-starter/commit/ef05ef7b51fdebe5238e0e934c5fbd2417249e70))
* **deps:** bump jdx/mise-action from 5.2.4 to 5.2.6 in the github-actions group across 1 directory ([#506](https://github.com/tsyirvo/react-native-starter/issues/506)) ([068ff39](https://github.com/tsyirvo/react-native-starter/commit/068ff39757e70bf78fa0e8d2dfda418f66ec7211))
* **deps:** bump jdx/mise-action from 5.2.7 to 5.2.10 in the github-actions group across 1 directory ([#511](https://github.com/tsyirvo/react-native-starter/issues/511)) ([623688f](https://github.com/tsyirvo/react-native-starter/commit/623688f9e8e8d347e0e654335805f06fa64fd5c5))
* **deps:** bump the github-actions group across 1 directory with 2 updates ([#508](https://github.com/tsyirvo/react-native-starter/issues/508)) ([1db51d8](https://github.com/tsyirvo/react-native-starter/commit/1db51d81d11c12f76f47b5e1c36c05223ea422d6))
* enforce noConsole with Biome instead of stripping logs with Babel ([#505](https://github.com/tsyirvo/react-native-starter/issues/505)) ([5cc6b4a](https://github.com/tsyirvo/react-native-starter/commit/5cc6b4af82cb7c808fced67621036345b786df85))
* fail checks on new unused code, with a debt list ([#515](https://github.com/tsyirvo/react-native-starter/issues/515)) ([6fd4221](https://github.com/tsyirvo/react-native-starter/commit/6fd422141003448e5043463d75b9ebcbb968b569))
* format edited files and share agent MCP servers with Pi ([#520](https://github.com/tsyirvo/react-native-starter/issues/520)) ([a6df42f](https://github.com/tsyirvo/react-native-starter/commit/a6df42fa7053e191d74e71238367c6c8797adb53))
* **hooks:** run one hk config with gitleaks and Doppler setup ([#513](https://github.com/tsyirvo/react-native-starter/issues/513)) ([86f0e56](https://github.com/tsyirvo/react-native-starter/commit/86f0e5671b7f3ca8a6b5396304f930a02df239ff))
* **lint:** enforce one Biome rule set across the repo ([#514](https://github.com/tsyirvo/react-native-starter/issues/514)) ([eeb7237](https://github.com/tsyirvo/react-native-starter/commit/eeb72373ff4388a06d4744cf97bccf04366c6bff))
* pin EAS CLI 28 everywhere, move hk to 2.15 and agent-device to 0.21.46 ([#525](https://github.com/tsyirvo/react-native-starter/issues/525)) ([7f1f9f9](https://github.com/tsyirvo/react-native-starter/commit/7f1f9f90d3643efa1b81ab068fc230b6fc7efe7c))
* remove the uiKit root barrel ([#504](https://github.com/tsyirvo/react-native-starter/issues/504)) ([3584379](https://github.com/tsyirvo/react-native-starter/commit/3584379684d9377464cb3f8ef3243b65518f0dfa))
* rename app scripts and default APP_ENV to production ([#517](https://github.com/tsyirvo/react-native-starter/issues/517)) ([40cc48c](https://github.com/tsyirvo/react-native-starter/commit/40cc48c720feec721bbfd9a78df899e13e912ee4))
* replace intl-pluralrules with hermes-intl ([#507](https://github.com/tsyirvo/react-native-starter/issues/507)) ([764e687](https://github.com/tsyirvo/react-native-starter/commit/764e687e92d8e788318b27cb3787a77b51eda0d8))
* simpler quality scripts names ([#512](https://github.com/tsyirvo/react-native-starter/issues/512)) ([dee67c9](https://github.com/tsyirvo/react-native-starter/commit/dee67c996d6f6f79d87a5481127340c1634dda48))

## [2.3.0](https://github.com/tsyirvo/react-native-starter/compare/v2.2.0...v2.3.0) (2026-10-31)


### Features

* add agent-device simulator automation for coding agents ([#487](https://github.com/tsyirvo/react-native-starter/issues/487)) ([074c5ac](https://github.com/tsyirvo/react-native-starter/commit/074c5aca3068946e3d09c4492b850d0972960c87))
* add basic Claude Code config and refactor components placement ([#438](https://github.com/tsyirvo/react-native-starter/issues/438)) ([1c44624](https://github.com/tsyirvo/react-native-starter/commit/1c446243ea34c743d3995486a0f230177dc02d8e))
* add mise to manage tooling ([#461](https://github.com/tsyirvo/react-native-starter/issues/461)) ([3efea81](https://github.com/tsyirvo/react-native-starter/commit/3efea81ba4bc141ab7429016a6af2ed605d2f381))
* add utils to refresh stale queries ([#448](https://github.com/tsyirvo/react-native-starter/issues/448)) ([0dda9fd](https://github.com/tsyirvo/react-native-starter/commit/0dda9fdab5b20d48c6ab120ea0f03827605842f3))
* bump eslint version and update config ([#445](https://github.com/tsyirvo/react-native-starter/issues/445)) ([5304e75](https://github.com/tsyirvo/react-native-starter/commit/5304e753ff53e2d00e3bafacf57a2bc355955863))
* bump to expo 57 ([#458](https://github.com/tsyirvo/react-native-starter/issues/458)) ([ca01f3f](https://github.com/tsyirvo/react-native-starter/commit/ca01f3f60e7851173e8f4e0c0d35f818fbe35035))
* change how icons are handled ([#483](https://github.com/tsyirvo/react-native-starter/issues/483)) ([57b7185](https://github.com/tsyirvo/react-native-starter/commit/57b718582f1070f0002a359639bfd02a43e3cdf2))
* custom pressable with debounce and haptics ([#449](https://github.com/tsyirvo/react-native-starter/issues/449)) ([5255b16](https://github.com/tsyirvo/react-native-starter/commit/5255b1648c60747f963e62eeab6b7df547a8841c))
* handle liquid glass and fallback on other platforms/lower iOS version ([#465](https://github.com/tsyirvo/react-native-starter/issues/465)) ([440cd3d](https://github.com/tsyirvo/react-native-starter/commit/440cd3dfc46bc6ec5300c7a65db696f53ecc920e))
* hide the dev client tools button and menu at launch ([#486](https://github.com/tsyirvo/react-native-starter/issues/486)) ([f45ae32](https://github.com/tsyirvo/react-native-starter/commit/f45ae32cbceabfd11a41c08a831d447a5176ced2))
* improve CI workflows and release process ([#469](https://github.com/tsyirvo/react-native-starter/issues/469)) ([197a274](https://github.com/tsyirvo/react-native-starter/commit/197a274a50964f8e90f83b4779499854b7616f1a))
* improve image assets handling ([#477](https://github.com/tsyirvo/react-native-starter/issues/477)) ([a47c6eb](https://github.com/tsyirvo/react-native-starter/commit/a47c6eb7f5bc4eefe03ba85db09e207e3410ac1f))
* improve test speed ([#480](https://github.com/tsyirvo/react-native-starter/issues/480)) ([ac0363d](https://github.com/tsyirvo/react-native-starter/commit/ac0363dd454fb278a60f6c48ac2f9092e6c3b002))
* migrate from FlashList to LegendList ([#470](https://github.com/tsyirvo/react-native-starter/issues/470)) ([fcad223](https://github.com/tsyirvo/react-native-starter/commit/fcad223c8f33f237f7a71a659998bb0abb03f00c))
* migrate git hooks to hk ([#463](https://github.com/tsyirvo/react-native-starter/issues/463)) ([f043157](https://github.com/tsyirvo/react-native-starter/commit/f0431577ee7e2efdeffe40d607ae0a8b9f30578e))
* migrate the global store from Zustand to Legend State ([#484](https://github.com/tsyirvo/react-native-starter/issues/484)) ([000486d](https://github.com/tsyirvo/react-native-starter/commit/000486df27ba4c56cb521b24dcde56428da93224))
* migrate to biome with ultracite config ([#460](https://github.com/tsyirvo/react-native-starter/issues/460)) ([ebbeedb](https://github.com/tsyirvo/react-native-starter/commit/ebbeedb544d922ab09a355fe55874cdc986ced2a))
* migrate to bun as package manager ([#462](https://github.com/tsyirvo/react-native-starter/issues/462)) ([d353b82](https://github.com/tsyirvo/react-native-starter/commit/d353b822713c3860c9ed1809770d3b2b90cc0ac0))
* migrate to HK V2 ([#468](https://github.com/tsyirvo/react-native-starter/issues/468)) ([40fbb7b](https://github.com/tsyirvo/react-native-starter/commit/40fbb7bfe58fd231c551dbedf1dcbfb0f2b86b66))
* migrate to new release process ([#493](https://github.com/tsyirvo/react-native-starter/issues/493)) ([948ae50](https://github.com/tsyirvo/react-native-starter/commit/948ae502ff719b5c632e2cc736847d201c84453f))
* migrate to Storybook 9 ([#437](https://github.com/tsyirvo/react-native-starter/issues/437)) ([8c2f1cf](https://github.com/tsyirvo/react-native-starter/commit/8c2f1cf055e86ba2fb72ca8e89f7cbb9a9196d1d))
* migrate to Unistyles ([#446](https://github.com/tsyirvo/react-native-starter/issues/446)) ([b769312](https://github.com/tsyirvo/react-native-starter/commit/b7693124c68f0c1ba62d9b4284281df8cb03b7fa))
* misc code updates ([#457](https://github.com/tsyirvo/react-native-starter/issues/457)) ([5e526ae](https://github.com/tsyirvo/react-native-starter/commit/5e526ae675b3d748e7e70bac2354be065ab4a081))
* new release ([#436](https://github.com/tsyirvo/react-native-starter/issues/436)) ([fdaf412](https://github.com/tsyirvo/react-native-starter/commit/fdaf412a11760e930c3359df8b7f69463da28a6e))
* optimize Android binaries ([#491](https://github.com/tsyirvo/react-native-starter/issues/491)) ([c33f069](https://github.com/tsyirvo/react-native-starter/commit/c33f069e7b475fe1c58cacb21572f394f39effbd))
* rework how subscriptions are handled ([#454](https://github.com/tsyirvo/react-native-starter/issues/454)) ([4d1aefd](https://github.com/tsyirvo/react-native-starter/commit/4d1aefd91f0ab18bf6578406eb5ca043218a2d15))
* setup codebase with better agent tooling ([#473](https://github.com/tsyirvo/react-native-starter/issues/473)) ([12486f7](https://github.com/tsyirvo/react-native-starter/commit/12486f712fa557f7a4f835b929826a3030f02aa3))
* setup Expo Observe ([#471](https://github.com/tsyirvo/react-native-starter/issues/471)) ([09c1103](https://github.com/tsyirvo/react-native-starter/commit/09c11039964e351d9cf4d1ee42682a85a22521d1))
* setup gitleaks in pre-commit hook ([#474](https://github.com/tsyirvo/react-native-starter/issues/474)) ([fa016c0](https://github.com/tsyirvo/react-native-starter/commit/fa016c0c729a468b54d23ca6f65771d0ce293534))
* setup session replay ([#476](https://github.com/tsyirvo/react-native-starter/issues/476)) ([4927eae](https://github.com/tsyirvo/react-native-starter/commit/4927eae1981af4cb69d7266c7d6bd24247a40bdf))
* simplify env handling ([#479](https://github.com/tsyirvo/react-native-starter/issues/479)) ([1529b9c](https://github.com/tsyirvo/react-native-starter/commit/1529b9cb9d8f2ec6d31bcf38daf672e3f80a323e))
* update all dependencies and migrate to ESM for all files ([#441](https://github.com/tsyirvo/react-native-starter/issues/441)) ([7d6a833](https://github.com/tsyirvo/react-native-starter/commit/7d6a833b0dd8f5359fab198bc08eba8b94359100))
* update biome & ultracite ([#481](https://github.com/tsyirvo/react-native-starter/issues/481)) ([85d2439](https://github.com/tsyirvo/react-native-starter/commit/85d243992f6ff4114490b3676efde10a15093557))
* update builtin skills ([#488](https://github.com/tsyirvo/react-native-starter/issues/488)) ([0f0b73e](https://github.com/tsyirvo/react-native-starter/commit/0f0b73e467e653903e2e04ecfc51e128a0a32e9b))
* update logic related to dates and switching app locale ([#444](https://github.com/tsyirvo/react-native-starter/issues/444)) ([16a5871](https://github.com/tsyirvo/react-native-starter/commit/16a58715bb43c32e5aa739967068b0a38374af62))
* update some styling config ([#452](https://github.com/tsyirvo/react-native-starter/issues/452)) ([47253a4](https://github.com/tsyirvo/react-native-starter/commit/47253a4a56774eca44310f22618cc1d6d9760d17))
* update storybook to the latest version ([#482](https://github.com/tsyirvo/react-native-starter/issues/482)) ([66ebfdb](https://github.com/tsyirvo/react-native-starter/commit/66ebfdbaece4749224131bb05381d9a725c8f0d9))
* update testing library to V14 ([#492](https://github.com/tsyirvo/react-native-starter/issues/492)) ([fba7b06](https://github.com/tsyirvo/react-native-starter/commit/fba7b067fa42f52826e897ffceff12d0bf682c81))
* update to Expo 58 ([#478](https://github.com/tsyirvo/react-native-starter/issues/478)) ([4e16641](https://github.com/tsyirvo/react-native-starter/commit/4e166410f37824a070fb6ed0b55669d498f6e66d))
* update tsconfig and speed up scripts based on context ([#442](https://github.com/tsyirvo/react-native-starter/issues/442)) ([76d7702](https://github.com/tsyirvo/react-native-starter/commit/76d77027d3feaf39200539e4c4c433d2798840fb))
* use kebab-case for Expo Router route files ([#485](https://github.com/tsyirvo/react-native-starter/issues/485)) ([8ef10f8](https://github.com/tsyirvo/react-native-starter/commit/8ef10f836aec5e33edc41027c3024a4d7f5c1aa8))


### Documentation

* add the useffect.sh seal ([#499](https://github.com/tsyirvo/react-native-starter/issues/499)) ([3b25c99](https://github.com/tsyirvo/react-native-starter/commit/3b25c9988083a40027c8c4b746c633df2ebd8bb5))
* cleanup and better organization for the documentation ([#496](https://github.com/tsyirvo/react-native-starter/issues/496)) ([a1753e5](https://github.com/tsyirvo/react-native-starter/commit/a1753e5a33f46180d36542e989677e20aee1bf19))


### Other Changes

* architecture to better follow a pragmatic clean archi ([#472](https://github.com/tsyirvo/react-native-starter/issues/472)) ([ab1f4ce](https://github.com/tsyirvo/react-native-starter/commit/ab1f4cec7cfb82bcea215a26a5a4ca548b3cd984))
* better handling of storybook entrypoint ([#447](https://github.com/tsyirvo/react-native-starter/issues/447)) ([ec593b8](https://github.com/tsyirvo/react-native-starter/commit/ec593b8b2c2e6110709e35dd29147ce89e86330e))
* code restructuring and cleanup ([#453](https://github.com/tsyirvo/react-native-starter/issues/453)) ([dc783cf](https://github.com/tsyirvo/react-native-starter/commit/dc783cff57e9cef09563d6bdc9544bf549eaaea0))
* delete old plans folder ([85718b4](https://github.com/tsyirvo/react-native-starter/commit/85718b4616aa0eb205761f48125a4f7805d250cf))
* dependencies updates ([#456](https://github.com/tsyirvo/react-native-starter/issues/456)) ([700322c](https://github.com/tsyirvo/react-native-starter/commit/700322c17cd475cef731c2baaad1e28c0ca831cd))
* make main the default branch ([#497](https://github.com/tsyirvo/react-native-starter/issues/497)) ([373ced2](https://github.com/tsyirvo/react-native-starter/commit/373ced29a2e3a777f293c6ebbe4fc56dda3dcb49))
* misc code updates ([#443](https://github.com/tsyirvo/react-native-starter/issues/443)) ([9ccafa3](https://github.com/tsyirvo/react-native-starter/commit/9ccafa318770a8060025b72179ce3d758693b69f))
* remove @gorhom/bottom-sheet lib ([#467](https://github.com/tsyirvo/react-native-starter/issues/467)) ([3d54311](https://github.com/tsyirvo/react-native-starter/commit/3d54311e09ef7b330be1dcffb7d2fa5da0edf314))
* remove a few dependencies I don't use anymore ([#459](https://github.com/tsyirvo/react-native-starter/issues/459)) ([9ee1abf](https://github.com/tsyirvo/react-native-starter/commit/9ee1abfce179a41fa43fa89694180c770bad42ca))
* remove dead dependencies ([#475](https://github.com/tsyirvo/react-native-starter/issues/475)) ([f4fc49d](https://github.com/tsyirvo/react-native-starter/commit/f4fc49dd1456ef3bf84812d51e3aa8fbbab31f1f))
* remove graphql logic ([#464](https://github.com/tsyirvo/react-native-starter/issues/464)) ([02adec9](https://github.com/tsyirvo/react-native-starter/commit/02adec99f85424767f5791e958e1a0dcea13eac3))
* remove unused or simple dependencies ([#490](https://github.com/tsyirvo/react-native-starter/issues/490)) ([fe644df](https://github.com/tsyirvo/react-native-starter/commit/fe644dfb86427e8d07dde30d986e14af63e0fa60))
* simplify gitignore and cleanup dead definitions ([#466](https://github.com/tsyirvo/react-native-starter/issues/466)) ([9b22f92](https://github.com/tsyirvo/react-native-starter/commit/9b22f92a9ba260896e5d2e0749db5f5a1ff939c0))
* skip useless CI checks on the release PR ([#495](https://github.com/tsyirvo/react-native-starter/issues/495)) ([c81ba35](https://github.com/tsyirvo/react-native-starter/commit/c81ba35896522f8892d1f5862779b542983a98af))
* tweak coderabbit config ([#455](https://github.com/tsyirvo/react-native-starter/issues/455)) ([47df4b6](https://github.com/tsyirvo/react-native-starter/commit/47df4b62ca596166adc7fd0a72cee10fac2d3395))
* update all dependencies ([#500](https://github.com/tsyirvo/react-native-starter/issues/500)) ([6ef185f](https://github.com/tsyirvo/react-native-starter/commit/6ef185f6833ad2b9cec1e716644b8ce3dd24d0be))
* update dependencies ([#440](https://github.com/tsyirvo/react-native-starter/issues/440)) ([34872eb](https://github.com/tsyirvo/react-native-starter/commit/34872ebdf71d37c90bb9ee3431f399ef1a996266))
* update JSX transform ([#439](https://github.com/tsyirvo/react-native-starter/issues/439)) ([54f70fc](https://github.com/tsyirvo/react-native-starter/commit/54f70fc9902c3a8e7dead0e42a51682f6346c971))
* update some project config ([#451](https://github.com/tsyirvo/react-native-starter/issues/451)) ([1effaad](https://github.com/tsyirvo/react-native-starter/commit/1effaadfddc64c222d08826b234f86a1d7517369))
* update the testing stack ([#489](https://github.com/tsyirvo/react-native-starter/issues/489)) ([22621d4](https://github.com/tsyirvo/react-native-starter/commit/22621d4239cca7afed77d4197c59f2f1d2d02a56))

## [2.2.0](https://github.com/tsyirvo/react-native-starter/compare/v2.1.0...v2.2.0) (2025-06-20)


### Features

* add a default bottom sheet component ([#425](https://github.com/tsyirvo/react-native-starter/issues/425)) ([7c41485](https://github.com/tsyirvo/react-native-starter/commit/7c414856c939233425f32c64c62a7a2873850129))
* add new app icons with color scheme handling ([#426](https://github.com/tsyirvo/react-native-starter/issues/426)) ([c7e5592](https://github.com/tsyirvo/react-native-starter/commit/c7e559249934d98a95e98b5ba026f445b6c13f26))
* add simple Maestro test as example ([#434](https://github.com/tsyirvo/react-native-starter/issues/434)) ([58f6a1d](https://github.com/tsyirvo/react-native-starter/commit/58f6a1d826510ab037e1b428b223b62977235e81))
* implement a basic auth context and related logic ([#431](https://github.com/tsyirvo/react-native-starter/issues/431)) ([b1bdeb8](https://github.com/tsyirvo/react-native-starter/commit/b1bdeb89571d94357d7229cafc340b7be7f6d909))
* integrate a dummy login screen ([#427](https://github.com/tsyirvo/react-native-starter/issues/427)) ([c3e07fc](https://github.com/tsyirvo/react-native-starter/commit/c3e07fc0d82f8b2b40426211e2ca3a45c4d9331d))
* migrate i18n to V4 file format ([#414](https://github.com/tsyirvo/react-native-starter/issues/414)) ([572bb20](https://github.com/tsyirvo/react-native-starter/commit/572bb20597e6d6ee78d9fbc2629653e80a465d30))
* migrate to ESLint V9 ([#419](https://github.com/tsyirvo/react-native-starter/issues/419)) ([1a8080a](https://github.com/tsyirvo/react-native-starter/commit/1a8080a8ff163d69c69b78e0c5f3a5b2848a4b29))
* migrate to expo-router ([#392](https://github.com/tsyirvo/react-native-starter/issues/392)) ([e3cb893](https://github.com/tsyirvo/react-native-starter/commit/e3cb89364688f5d852552c0eb40fde042b55bd31))
* remove husky and lint-staged in favor of lefthook ([#404](https://github.com/tsyirvo/react-native-starter/issues/404)) ([821027f](https://github.com/tsyirvo/react-native-starter/commit/821027f65a2b1dc46e7e840d74f83420421b3400))
* rework app bootstrap and locale initialization ([#403](https://github.com/tsyirvo/react-native-starter/issues/403)) ([8a8ac1b](https://github.com/tsyirvo/react-native-starter/commit/8a8ac1b9ef3650adac9789c41eccd191664c8945))
* setup AppsFlyer SDK ([#394](https://github.com/tsyirvo/react-native-starter/issues/394)) ([5d95523](https://github.com/tsyirvo/react-native-starter/commit/5d9552387716c6c49ceef6b011db44728aeb525e))
* setup generic permission requesting logic ([#395](https://github.com/tsyirvo/react-native-starter/issues/395)) ([4f4450d](https://github.com/tsyirvo/react-native-starter/commit/4f4450dda88a1d84afa8795133b9cc43403b6da1))
* setup RevenueCat SDK ([#393](https://github.com/tsyirvo/react-native-starter/issues/393)) ([633717a](https://github.com/tsyirvo/react-native-starter/commit/633717a1ab39da919ac07f50157186e3b0d0e571))
* setup router with auth flow and tabs with nested routes ([#428](https://github.com/tsyirvo/react-native-starter/issues/428)) ([d65ec30](https://github.com/tsyirvo/react-native-starter/commit/d65ec302e9f375018a4c642ac86f80d991532942))
* setup Storybook 8 ([#405](https://github.com/tsyirvo/react-native-starter/issues/405)) ([7412ab7](https://github.com/tsyirvo/react-native-starter/commit/7412ab7e7728061d1f35dc2d5a10ae238b86668c))
* simplify i18n setup and add more type safety ([#396](https://github.com/tsyirvo/react-native-starter/issues/396)) ([11dc68e](https://github.com/tsyirvo/react-native-starter/commit/11dc68e3ac7f7d127df9073507ad3171b444e809))
* tweak the home screen to provide more context about the starter motivations ([#433](https://github.com/tsyirvo/react-native-starter/issues/433)) ([2ddbf9c](https://github.com/tsyirvo/react-native-starter/commit/2ddbf9caf5e55daf962099e11ff3caba50babea9))
* update app icon config ([#420](https://github.com/tsyirvo/react-native-starter/issues/420)) ([c87e667](https://github.com/tsyirvo/react-native-starter/commit/c87e66729051cb1bad29bcfbe14428ac9c7f499e))
* update design tokens and related UI elements ([#423](https://github.com/tsyirvo/react-native-starter/issues/423)) ([fc32a71](https://github.com/tsyirvo/react-native-starter/commit/fc32a71bbb236db0a2fb1a30349ee050c083d4e9))
* update the input component UI ([#424](https://github.com/tsyirvo/react-native-starter/issues/424)) ([322f468](https://github.com/tsyirvo/react-native-starter/commit/322f468ef1269387ce08ea26e774f2a166096346))
* update to Expo SDK 53 and bump all dependencies ([#418](https://github.com/tsyirvo/react-native-starter/issues/418)) ([e9ffdbf](https://github.com/tsyirvo/react-native-starter/commit/e9ffdbf3b818651bd8f0db8be4faea1a63618053))
* update tooling screens and add store update banner ([#401](https://github.com/tsyirvo/react-native-starter/issues/401)) ([fc2653a](https://github.com/tsyirvo/react-native-starter/commit/fc2653aa6f7cf967cca3a7e797472a17ccd6f665))


### Bug Fixes

* handle wrong path on feature flag logic ([#417](https://github.com/tsyirvo/react-native-starter/issues/417)) ([d860c33](https://github.com/tsyirvo/react-native-starter/commit/d860c3395f1ef0e04b1097feb4675e4ea763de3d))

## [2.1.0](https://github.com/tsyirvo/react-native-starter/compare/v2.0.0...v2.1.0) (2024-04-19)


### Features

* add post merge hook ([#353](https://github.com/tsyirvo/react-native-starter/issues/353)) ([a8d57e2](https://github.com/tsyirvo/react-native-starter/commit/a8d57e23e750bbbbf1a3a2fcfa81bad2fde52484))
* add util to request store review ([#379](https://github.com/tsyirvo/react-native-starter/issues/379)) ([e66a117](https://github.com/tsyirvo/react-native-starter/commit/e66a1170d2adb84ace8435cfa26fc3af4ca63295))
* bump most of the dependencies ([#350](https://github.com/tsyirvo/react-native-starter/issues/350)) ([ee95c24](https://github.com/tsyirvo/react-native-starter/commit/ee95c2430773456689b3ae492a8e6fed2787390d))
* check network state on mount ([#362](https://github.com/tsyirvo/react-native-starter/issues/362)) ([32f146f](https://github.com/tsyirvo/react-native-starter/commit/32f146f13e365ac015f5bb38f5fa53e34ecbee86))
* configure sentry to upload sourcemaps ([#356](https://github.com/tsyirvo/react-native-starter/issues/356)) ([e8aabed](https://github.com/tsyirvo/react-native-starter/commit/e8aabed5884b7ea2b6fb826dfb1cc69f721e3d41))
* indicate if app is running from an OTA update ([#370](https://github.com/tsyirvo/react-native-starter/issues/370)) ([916f164](https://github.com/tsyirvo/react-native-starter/commit/916f164cbc4bedfbd862113434fb85696cdf65fb))
* integrate app icon and splash for each env ([#366](https://github.com/tsyirvo/react-native-starter/issues/366)) ([79aefce](https://github.com/tsyirvo/react-native-starter/commit/79aefce3d996baa079bc9b3a8e87c40f24b02526))
* lazy load the sandbox ([#384](https://github.com/tsyirvo/react-native-starter/issues/384)) ([576d101](https://github.com/tsyirvo/react-native-starter/commit/576d101fb893cb54b9187acb61be059bf290170d))
* migrate from MixPanel to Amplitude ([#378](https://github.com/tsyirvo/react-native-starter/issues/378)) ([47700a5](https://github.com/tsyirvo/react-native-starter/commit/47700a55122cdb4b9e83cc598c30fd8bbd3438bd))
* misc screens UI and logic updates ([#361](https://github.com/tsyirvo/react-native-starter/issues/361)) ([b544f7d](https://github.com/tsyirvo/react-native-starter/commit/b544f7db6c3b72d4625f67c0d214ab9fc68eb8f0))
* plug misc screens to the flags ([#390](https://github.com/tsyirvo/react-native-starter/issues/390)) ([e2bbba8](https://github.com/tsyirvo/react-native-starter/commit/e2bbba87a8569521398814505e0b4ced0ad742ce))
* prepare the config to load fonts on the native with Expo SDK 50 ([#364](https://github.com/tsyirvo/react-native-starter/issues/364)) ([11ec1ad](https://github.com/tsyirvo/react-native-starter/commit/11ec1ad49607ff881b43562e93c93dac8691f24a))
* set up a cache based on the default branch ([#381](https://github.com/tsyirvo/react-native-starter/issues/381)) ([0e9bb98](https://github.com/tsyirvo/react-native-starter/commit/0e9bb9868633a20ce73a65a10140a14aaa5a5238))
* setup a basic graphQL config ([#371](https://github.com/tsyirvo/react-native-starter/issues/371)) ([9b617ea](https://github.com/tsyirvo/react-native-starter/commit/9b617eacb159207f33cc6d8e3f69ae38b94003aa))
* setup a basic handling of JWT tokens ([#374](https://github.com/tsyirvo/react-native-starter/issues/374)) ([57fcadb](https://github.com/tsyirvo/react-native-starter/commit/57fcadb639716f1333d2462305730aff89738cde))
* setup a more fine grained error boundary logic ([#363](https://github.com/tsyirvo/react-native-starter/issues/363)) ([990c42f](https://github.com/tsyirvo/react-native-starter/commit/990c42fc3b4d8a42d01c666bff7ee480c9dd24ea))
* setup a store managed with zustand ([#372](https://github.com/tsyirvo/react-native-starter/issues/372)) ([8eb3491](https://github.com/tsyirvo/react-native-starter/commit/8eb3491ed935e62ca879f55610a5a91923ba5900))
* setup builds in the CI ([#382](https://github.com/tsyirvo/react-native-starter/issues/382)) ([bb3efc7](https://github.com/tsyirvo/react-native-starter/commit/bb3efc747e32e7aacf2a0ead48f561df29754c16))
* setup deeplinks ([#380](https://github.com/tsyirvo/react-native-starter/issues/380)) ([68b1ddf](https://github.com/tsyirvo/react-native-starter/commit/68b1ddfa03b669bdd7dc10078b872c3fefcb367e))
* setup notifications ([#377](https://github.com/tsyirvo/react-native-starter/issues/377)) ([416d75b](https://github.com/tsyirvo/react-native-starter/commit/416d75b7245e89dcc1daee3cb237abc624051f4c))
* setup tooling to handle forms ([#375](https://github.com/tsyirvo/react-native-starter/issues/375)) ([bd27e31](https://github.com/tsyirvo/react-native-starter/commit/bd27e31d6ccab9c47f183a56358cb20bb3908eb4))


### Bug Fixes

* update some mixed up translation keys ([#373](https://github.com/tsyirvo/react-native-starter/issues/373)) ([ae6b2e9](https://github.com/tsyirvo/react-native-starter/commit/ae6b2e97ee7ae2daedf08b803c939e3fa96b8914))

## [2.0.0](https://github.com/tsyirvo/react-native-starter/compare/v1.3.0...v2.0.0) (2022-10-21)


### ⚠ BREAKING CHANGES

* migrate to expo with a custom development build (#341)

### Features

* add support for testing rules in eslint config ([#339](https://github.com/tsyirvo/react-native-starter/issues/339)) ([886147e](https://github.com/tsyirvo/react-native-starter/commit/886147e221a2f9f357d448744a157fba01916750))
* better navigation abstractions ([#338](https://github.com/tsyirvo/react-native-starter/issues/338)) ([f5c2e66](https://github.com/tsyirvo/react-native-starter/commit/f5c2e66db4fed8cdbcd0f95c171b9bc00c529fe5))
* migrate the image import script ([#337](https://github.com/tsyirvo/react-native-starter/issues/337)) ([c4f04df](https://github.com/tsyirvo/react-native-starter/commit/c4f04dffd6fc871a7415417ef92ccd44db10e4ce))
* migrate to expo with a custom development build ([#341](https://github.com/tsyirvo/react-native-starter/issues/341)) ([2c91857](https://github.com/tsyirvo/react-native-starter/commit/2c91857be548f9339f5cf7d74ec8fed2f89ed9cb))
* setup a basic date handling ([#340](https://github.com/tsyirvo/react-native-starter/issues/340)) ([4df8e4f](https://github.com/tsyirvo/react-native-starter/commit/4df8e4fa66384331b919ccf9b2e21d9fb95c0b94))
* setup detox to work with expo ([#342](https://github.com/tsyirvo/react-native-starter/issues/342)) ([e34e581](https://github.com/tsyirvo/react-native-starter/commit/e34e581fe55dd58b727e9e2cb496c737fbd07e04))


### Bug Fixes

* handle codepush updates errors ([#318](https://github.com/tsyirvo/react-native-starter/issues/318)) ([0c5ade4](https://github.com/tsyirvo/react-native-starter/commit/0c5ade4fdaf59afca15e4ab9982cca32db3004a5))
* update bad flipper package name ([#309](https://github.com/tsyirvo/react-native-starter/issues/309)) ([3fab231](https://github.com/tsyirvo/react-native-starter/commit/3fab2313c695396c2b0b30ee6d355f802e4ccbc3))

## [1.3.0](https://github.com/tsyirvo/react-native-starter/compare/v1.2.0...v1.3.0) (2022-01-02)


### Features

* add a logger class to handle errors ([#267](https://github.com/tsyirvo/react-native-starter/issues/267)) ([92793fc](https://github.com/tsyirvo/react-native-starter/commit/92793fc37755360a78156b2affe1bb0fe9f19c8a))
* add a maintenance screen ([#273](https://github.com/tsyirvo/react-native-starter/issues/273)) ([6a75d8c](https://github.com/tsyirvo/react-native-starter/commit/6a75d8c7fc7aaa56979ae7785fec5bc40459795f))
* add an error monitoring tool ([#263](https://github.com/tsyirvo/react-native-starter/issues/263)) ([bbcccf0](https://github.com/tsyirvo/react-native-starter/commit/bbcccf0aa4d4ddb917e7acc490f86e43c62c5d59))
* add app icons ([#271](https://github.com/tsyirvo/react-native-starter/issues/271)) ([8a4cd2c](https://github.com/tsyirvo/react-native-starter/commit/8a4cd2c0b8653cc721d1928fb67bf6fd0dd447ce))
* add useful hooks often needed in projects ([#270](https://github.com/tsyirvo/react-native-starter/issues/270)) ([05ecebd](https://github.com/tsyirvo/react-native-starter/commit/05ecebd97513f3238b108184bbc7f1ba088e83b0))
* better app versioning ([#272](https://github.com/tsyirvo/react-native-starter/issues/272)) ([5c1e973](https://github.com/tsyirvo/react-native-starter/commit/5c1e973cab5dd79edebc403db3e06e6dbcf961cb))
* configure feature flags ([#269](https://github.com/tsyirvo/react-native-starter/issues/269)) ([52a4c64](https://github.com/tsyirvo/react-native-starter/commit/52a4c640e7e2b03673b0b1a7f3610f29ce1c64c4))
* create an analytics abstraction ([#268](https://github.com/tsyirvo/react-native-starter/issues/268)) ([e58fa06](https://github.com/tsyirvo/react-native-starter/commit/e58fa06a2fd76ee636bee551be8fc474b0242787))
* implement a toaster component ([#266](https://github.com/tsyirvo/react-native-starter/issues/266)) ([20cffb0](https://github.com/tsyirvo/react-native-starter/commit/20cffb0f2a4724e4bea2c0e884c23946ceb06790))
* setup performance monitoring ([#265](https://github.com/tsyirvo/react-native-starter/issues/265)) ([18874ae](https://github.com/tsyirvo/react-native-starter/commit/18874aeb1bb56f84b2c1d24bb5591fd0fb48b3c7))


### Bug Fixes

* add missing files for the CI build ([#276](https://github.com/tsyirvo/react-native-starter/issues/276)) ([16d58e3](https://github.com/tsyirvo/react-native-starter/commit/16d58e30e691b1c1a083c7dacbe24f0f3f7db453))
* fix the iOS Firebase config ([#278](https://github.com/tsyirvo/react-native-starter/issues/278)) ([c04ec60](https://github.com/tsyirvo/react-native-starter/commit/c04ec60ad4cac75ea3e10ad7ab48542e57581e3c))
* pass the env variables to the CI scripts ([#277](https://github.com/tsyirvo/react-native-starter/issues/277)) ([be7f797](https://github.com/tsyirvo/react-native-starter/commit/be7f7971c88f8f694cae4d94c205a3b7f4f6fe71))

## [1.2.0](https://github.com/tsyirvo/react-native-starter/compare/v1.1.0...v1.2.0) (2021-12-17)


### Features

* automate svg generation and usage ([#247](https://github.com/tsyirvo/react-native-starter/issues/247)) ([093d8d1](https://github.com/tsyirvo/react-native-starter/commit/093d8d1c23a4e1ad135f938ab0a708b27dce31a1))
* extract ESLint and TS config to an external package ([#242](https://github.com/tsyirvo/react-native-starter/issues/242)) ([8052eb8](https://github.com/tsyirvo/react-native-starter/commit/8052eb853aa998d0b369dac2ce7a582431f1f79f))
* migrate to new i18n lib ([#240](https://github.com/tsyirvo/react-native-starter/issues/240)) ([131704f](https://github.com/tsyirvo/react-native-starter/commit/131704fcc4485c751f4694ecdf0dff435b78755a))
* migrate to Restyle ([#255](https://github.com/tsyirvo/react-native-starter/issues/255)) ([dcae421](https://github.com/tsyirvo/react-native-starter/commit/dcae421dff1b251bbace170e6e87f2a198347282))
* remove storybook in favor of custom sandbox ([#243](https://github.com/tsyirvo/react-native-starter/issues/243)) ([892be69](https://github.com/tsyirvo/react-native-starter/commit/892be69e8a426e2cdefb4f64107f032853331782))
* rework app structure ([#258](https://github.com/tsyirvo/react-native-starter/issues/258)) ([e887350](https://github.com/tsyirvo/react-native-starter/commit/e88735008452052c57503ee4a5ccb132c25e9d5e))
* update eslint/babel/ts configs ([#241](https://github.com/tsyirvo/react-native-starter/issues/241)) ([bcb2902](https://github.com/tsyirvo/react-native-starter/commit/bcb29023b7ad0208c440d74729a8559b4fd21eb0))
* update github actions release flow ([#261](https://github.com/tsyirvo/react-native-starter/issues/261)) ([6ddd87c](https://github.com/tsyirvo/react-native-starter/commit/6ddd87c218f3257797443e89f907ffa25ee5e393))
* update testing strategy ([#257](https://github.com/tsyirvo/react-native-starter/issues/257)) ([979d48d](https://github.com/tsyirvo/react-native-starter/commit/979d48ddb3390e3db0bfabf68a8d7443d4a087f4))

## [1.1.0](https://github.com/tsyirvo/react-native-starter/compare/v1.0.0...v1.1.0) (2021-01-04)


### Features

* migrate to Github Actions ([#140](https://github.com/tsyirvo/react-native-starter/issues/140)) ([64a38f0](https://github.com/tsyirvo/react-native-starter/commit/64a38f0a1268179c2e608261fbd778b03fc65eb8))

## 1.0.0 (2020-12-27)


### Features

* add a basic default fastlane config for Android ([e8c43c3](https://github.com/tsyirvo/react-native-starter/commit/e8c43c3610595e54c1e46ce4317295ae6ffb047d))
* add a basic default fastlane config for iOS ([ec91bed](https://github.com/tsyirvo/react-native-starter/commit/ec91bed04373a783267f2140e3141768c214eafa))
* add a lane to add new testers devices IDs ([6cf88ce](https://github.com/tsyirvo/react-native-starter/commit/6cf88ceedbb24e1e024d9a080252c6b89f7de85c))
* add an utility to handle styling depending on devices sizes ([15fcd62](https://github.com/tsyirvo/react-native-starter/commit/15fcd629f7fce847e2a55d2bc4fec6d66c4fcd6b))
* add automatic version handling for Fastlane iOS ([95527ce](https://github.com/tsyirvo/react-native-starter/commit/95527ce14aa024ff44137e2b4646043c8e84d45e))
* add better locales management ([#129](https://github.com/tsyirvo/react-native-starter/issues/129)) ([4140902](https://github.com/tsyirvo/react-native-starter/commit/4140902db89314bb1c1c5629b1d5777c692a8f3d))
* add commit linting ([996c011](https://github.com/tsyirvo/react-native-starter/commit/996c011a248aa89e50286fe795f7588f4568f0be))
* add dummy firebase config files ([cb9c1d3](https://github.com/tsyirvo/react-native-starter/commit/cb9c1d328d7aac65c8c888d1705910fd1b0d53fc))
* add Fastlane versionning for Android ([245a276](https://github.com/tsyirvo/react-native-starter/commit/245a276e7b9ff3784393e40b9e80d09d7d85734a))
* add multiple envs for android and ios ([9c23ddf](https://github.com/tsyirvo/react-native-starter/commit/9c23ddf6504d50a9d6c6b2566313a7efe1fe828f))
* add new primitives ([#130](https://github.com/tsyirvo/react-native-starter/issues/130)) ([5482b70](https://github.com/tsyirvo/react-native-starter/commit/5482b70addd4e7539a58da3b0a8f21d7ab154f09))
* add screen tracking ([3089dd6](https://github.com/tsyirvo/react-native-starter/commit/3089dd60f06338101617fec18b7b405af33d583d))
* add support for Fastlane push certificates ([a320d87](https://github.com/tsyirvo/react-native-starter/commit/a320d879fecdd9c2d475174ffa00cbf320037b9d))
* add the Android part of the import script ([c9007e0](https://github.com/tsyirvo/react-native-starter/commit/c9007e0afff02b721d610ad5492c91aafed1f608))
* add the ios fastlane config ([caf0070](https://github.com/tsyirvo/react-native-starter/commit/caf007028d3adb6f2c4a2d82ccdfb3d6de17c988))
* add the stories for the theme elements ([c55b7f1](https://github.com/tsyirvo/react-native-starter/commit/c55b7f1dd07849f66e409c2c391527d256159a96))
* autoload all stories files ([52cfd70](https://github.com/tsyirvo/react-native-starter/commit/52cfd700d7297b9fe0ab5c07f40e6760ba9c6a4f))
* better styles on the home page ([c27cf1d](https://github.com/tsyirvo/react-native-starter/commit/c27cf1d340165bfec5a2d1a7f1208fd9cfb60e60))
* better theme file ([7d59227](https://github.com/tsyirvo/react-native-starter/commit/7d592279b765cf7c63595598c77a067688386380))
* configure codepush for android ([014bcc8](https://github.com/tsyirvo/react-native-starter/commit/014bcc8059061eea6975e465c44cdd91a821cb11))
* configure codepush for ios ([52ebb22](https://github.com/tsyirvo/react-native-starter/commit/52ebb22d7fbc38d5523594ee48186db88d4202de))
* configure firebase for android ([fc1dca4](https://github.com/tsyirvo/react-native-starter/commit/fc1dca4c3aadc61b04d6d2782a78f318734a6011))
* configure firebase for ios ([6d617b8](https://github.com/tsyirvo/react-native-starter/commit/6d617b8450ecfebdad2ec31e7c3dc6d71dbc4c00))
* configure storyshots to automate jest testing ([14842b5](https://github.com/tsyirvo/react-native-starter/commit/14842b5d0d6b0b7c3f682eb31f477cbd00cee745))
* create a changelog when releasing iOS builds ([ad1affc](https://github.com/tsyirvo/react-native-starter/commit/ad1affcf1161e192f547f2008d06516f39d8a16a))
* create a new page generator ([cf2980b](https://github.com/tsyirvo/react-native-starter/commit/cf2980b1af392d0d605c26527a7168007ccda948))
* create a wrapper for some stories ([86d7c0c](https://github.com/tsyirvo/react-native-starter/commit/86d7c0c22144076412ebd43a6d1af91df9759399))
* create stories for the built-in components ([39d56e7](https://github.com/tsyirvo/react-native-starter/commit/39d56e7847bbd3f59ea2c520ef44592092bb82e6))
* create targets for each env on ios ([c770bf1](https://github.com/tsyirvo/react-native-starter/commit/c770bf1439528e90dba3279d2f4876659fa54d95))
* fix ios build cache and prettier build output ([0be7efe](https://github.com/tsyirvo/react-native-starter/commit/0be7efe9bf6713db28e7e80e0537db9dd97faeb6))
* integrate crashlytics ([58157b7](https://github.com/tsyirvo/react-native-starter/commit/58157b7c5815f3fc5a589f181c7aa1ee38ff503a))
* lint the commit msg before linting the whole project ([68da934](https://github.com/tsyirvo/react-native-starter/commit/68da934a34931d0596b48c17ade5ea3cb2efe7e1))
* log custom analytic events ([fb8a833](https://github.com/tsyirvo/react-native-starter/commit/fb8a833f7914c9251df53bf8dc516ad143346e08))
* migrate from tslint to eslint ([5c76f87](https://github.com/tsyirvo/react-native-starter/commit/5c76f875bf988913a8c49642528df57ccf9361a5))
* migrate to the latest detox version ([01a8c0f](https://github.com/tsyirvo/react-native-starter/commit/01a8c0fbaf53fca22a4d9cad1bd5f6dc202c3928))
* only disable the necessary ESlint rules ([df29743](https://github.com/tsyirvo/react-native-starter/commit/df29743c0f9132c37c168abfde7cb1be997ec96c))
* only run if file is an image ([b189bf2](https://github.com/tsyirvo/react-native-starter/commit/b189bf25bce493a7171f63a638119648defced14))
* setup dangerjs ([3643eb8](https://github.com/tsyirvo/react-native-starter/commit/3643eb8fa4186745d342224b66d2adefa717062a))
* setup test and ios e2e ([3cbe1c0](https://github.com/tsyirvo/react-native-starter/commit/3cbe1c06cf2ea67fa7123e235cd2452aa278966c))
* start migrating to i18n-next ([c5ba845](https://github.com/tsyirvo/react-native-starter/commit/c5ba8450fc72b7b2635fcda887aff569d71ec8c7))
* start of the android fastlane config ([1f97898](https://github.com/tsyirvo/react-native-starter/commit/1f978989965a732e78f24b7b942fddd40978adac))
* start setting up android e2e testing ([2e0f912](https://github.com/tsyirvo/react-native-starter/commit/2e0f912010c56c7dad4138747c8964563c4b1f36))
* support adding folders without nesting ([987bd94](https://github.com/tsyirvo/react-native-starter/commit/987bd94ba35416ae1d2ed2c5173c6a1154d708b8))
* support folder nesting && filter out bad files ([6a75ecb](https://github.com/tsyirvo/react-native-starter/commit/6a75ecbae579237c753d455fdca9d3c226f94c8e))
* support passing multiple files to the image script ([e304063](https://github.com/tsyirvo/react-native-starter/commit/e304063d77faa6b01571bfe191378c179b206416))
* toggle storybook from the dev menu ([3516764](https://github.com/tsyirvo/react-native-starter/commit/35167645205a28e56d442864fa2ed40128c86e97))
* update README to explain Fastlane usage ([5b1d177](https://github.com/tsyirvo/react-native-starter/commit/5b1d177e29f2f26fa5fb792a58c2da6e09bb6ff5))
* update storybook and add basic addons examples ([b50e654](https://github.com/tsyirvo/react-native-starter/commit/b50e654ff480504c075d003d12df0b1f81448ee7))
* update the Fastlane flows ([#139](https://github.com/tsyirvo/react-native-starter/issues/139)) ([129db04](https://github.com/tsyirvo/react-native-starter/commit/129db04abb2da20049574c4888373f5fa3a240a9))
* update the prettier config ([3534518](https://github.com/tsyirvo/react-native-starter/commit/3534518c1c9a6537c114b7ca114ac74c0c4f97b0))
* update the versionning handling for iOS ([f694b0c](https://github.com/tsyirvo/react-native-starter/commit/f694b0c7e782accc9bff576c7c9a815f9f2813e8))
* use testing-library for better tests utilities ([b9a0ecd](https://github.com/tsyirvo/react-native-starter/commit/b9a0ecdd87991653fcbe65b068a7503799e6bdb1))
* wip of adding a link to the storybook from the dev menu ([a2b678e](https://github.com/tsyirvo/react-native-starter/commit/a2b678e1a7372a2004890fcb643fb514553202fd))


### Bug Fixes

* cleanup of the elision function ([0273b95](https://github.com/tsyirvo/react-native-starter/commit/0273b956bad4f2f7b9dcb5f1ecd33dbff55dcfff))
* fix crashing while getting the locales on iOS13 ([7837d39](https://github.com/tsyirvo/react-native-starter/commit/7837d39cc14c1f458272d01256b04d1b6609e550))
* fix some bad danger js config ([2bcb3ec](https://github.com/tsyirvo/react-native-starter/commit/2bcb3ecf68d332de2a60c34830006f13e3735578))
* fix spacing units ([f4b5a3f](https://github.com/tsyirvo/react-native-starter/commit/f4b5a3fec4a588f90948c6fa547cb2e9fabc568f))
* fix the `test:staged` command ([cb8ee04](https://github.com/tsyirvo/react-native-starter/commit/cb8ee04ff821ff48346f4979590f4ac1d8bc2318))
* make the pod install for all targets and enable flipper for the dev one ([b4090ee](https://github.com/tsyirvo/react-native-starter/commit/b4090eeb6cebf3e9d3fcd784935fea8debd88b20))
* make the scheme shared ([41343b3](https://github.com/tsyirvo/react-native-starter/commit/41343b3968666111fe0ca4994f3a9045af55ec8b))
* remove deleted target from podfile ([0a20dd1](https://github.com/tsyirvo/react-native-starter/commit/0a20dd1ab0699109c5f2f5dc9c08ee0d174dec68))
* remove the useless android permissions added by rn ([8d5223d](https://github.com/tsyirvo/react-native-starter/commit/8d5223d9e73f2e0dd1de3776d820a0578edf9729))
* update detox script ([aa4def4](https://github.com/tsyirvo/react-native-starter/commit/aa4def4677fa7da1178978211a555305b6f76837))
* update the plist file ([ac2d865](https://github.com/tsyirvo/react-native-starter/commit/ac2d86538cd9d3aa3362e6995310e33a1d57d154))
