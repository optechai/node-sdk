# Changelog

## 3.1.0 (2026-12-08)

Full Changelog: [v3.0.1...v3.1.0](https://github.com/optechai/node-sdk/compare/v3.0.1...v3.1.0)

### Features

* **config:** typed methods for the configuration API: `concierges`, `outcomes`, `apis`, `authConfigs`, `tools`, `guardrails`, `channels`, `brands`, `skills`, `simulations` and `simulationBatches`. Methods are `list`, `create`, `get`, `update`, `delete`, and where the API has them `publish`, `discardDraft`, `listVersions`, `restore` and `cancel`. `get` takes `{ version: 'live' | 'draft' | n }`.
* **config:** `simulationBatches.poll(batchId)` waits until a batch is completed.
* **conversation:** `conversation.streamEvents(conversationId)` opens the v2 event stream (`GET /v1/conversation/{id}/events`). It resolves once the stream is open, yields typed events with their IDs, and resumes after a reconnect.
* **client:** every POST, PATCH, PUT and DELETE sends an `Idempotency-Key` header. A retry reuses the key.

## 3.0.1 (2026-12-07)

Full Changelog: [v3.0.0...v3.0.1](https://github.com/optechai/node-sdk/compare/v3.0.0...v3.0.1)

### Bug Fixes

* **chat:** `streamUpdates()` reads Concierge 2 replies. `new-message` events now carry `messageId`, `createdAt`, `content` and `messageType` (they were `undefined`). `message-chunk` events now carry `sortOrder` and `replace`. Events that arrive together are no longer held until the next event. ([df748dd](https://github.com/optechai/node-sdk/commit/df748ddf90cff132fa1f9aa5877f484b9a336876))

## 3.0.0 (2026-11-09)

Full Changelog: [v2.4.0...v3.0.0](https://github.com/optechai/node-sdk/compare/v2.4.0...v3.0.0)

### ⚠ BREAKING CHANGES

* **ingest:** `ingest.submit()` now requires `data` and sends it as the request body. The previous version sent no body, so the server could not accept a real tool response from it.
* **customer:** `ProfileSyncResponse` values are now typed `unknown`. Narrow them before use.

### Features

* **api:** api update ([670bf83](https://github.com/optechai/node-sdk/commit/670bf83884c8744c97e8c13000936577070bfc10))
* **api:** api update ([1a93739](https://github.com/optechai/node-sdk/commit/1a93739d68a55632b1b38f51eab96c1e3a3a237e))
* **api:** api update ([f4e6330](https://github.com/optechai/node-sdk/commit/f4e63307ae2671bbcfce2c4660a653295369a35a))
* **api:** api update ([09d598d](https://github.com/optechai/node-sdk/commit/09d598d4aa1e0f4023df8a085d471936a47223e5))
* **api:** api update ([c774020](https://github.com/optechai/node-sdk/commit/c77402047daf6c08aa4c058cfd724418bd91c590))
* **api:** api update ([041b6c8](https://github.com/optechai/node-sdk/commit/041b6c80bfc122cbd6889ee17614f530ecc6890f))
* **api:** api update ([01e6d73](https://github.com/optechai/node-sdk/commit/01e6d73aeabd191e460f6e9cff030e693b4f3c3b))
* **customer-events:** add ingestion method ([dbce505](https://github.com/optechai/node-sdk/commit/dbce505ce51de570f00eb7268efedbc8f12cd386))
* **conversation:** add voice web create method ([1d9b730](https://github.com/optechai/node-sdk/commit/1d9b7306df5899b51c761a25272b85d1e09753a2))
* **customer:** add consent update method ([9685bf0](https://github.com/optechai/node-sdk/commit/9685bf04c816683e3f708a6c50661e6c4305b012))


### Bug Fixes

* **stlc:** stop hand-edited CI workflows from blocking seals and builds ([5477a95](https://github.com/optechai/node-sdk/commit/5477a9581cca13f8d3f86f6169559bd0cfa5c952))


### Chores

* **internal:** allow the mock server port to be set with STAINLESS_MOCK_PORT ([9b3f390](https://github.com/optechai/node-sdk/commit/9b3f3905c8e20bb2f0620ac8f91f96a4a35fc75d))
* **internal:** codegen related update ([a76c11f](https://github.com/optechai/node-sdk/commit/a76c11fc26710e512686793815f1259cbc2c3f29))

## 2.4.0 (2026-07-27)

Full Changelog: [v2.3.0...v2.4.0](https://github.com/optechai/node-sdk/compare/v2.3.0...v2.4.0)

### Features

* **api:** api update ([db24e88](https://github.com/optechai/node-sdk/commit/db24e88653bdd90f914d8b52e5eddbfc9240e38f))
* **api:** api update ([9a3f7ec](https://github.com/optechai/node-sdk/commit/9a3f7ec296fa929a467983cf56e4362a4691b0cb))
* **api:** api update ([04aaaa1](https://github.com/optechai/node-sdk/commit/04aaaa1ac374f1e8e28c154174310466cebdf533))
* **api:** manual updates ([4d2f8f1](https://github.com/optechai/node-sdk/commit/4d2f8f1ff673a316d158fb311386aab947a3ca1e))
* **stlc:** configurable CI runner and private-production-repo support in workflow templates ([9e0258e](https://github.com/optechai/node-sdk/commit/9e0258e95bff96d6b4d8967fe1ea6de131b829a6))


### Bug Fixes

* **chat:** send auth headers on streamUpdates() SSE connection ([30488a7](https://github.com/optechai/node-sdk/commit/30488a71646c49401500ac56fbeedfb36048e40a))
* **ci:** bump @arethetypeswrong/cli to ^0.18.0 and run CI workflows on Node 24 ([62ffe93](https://github.com/optechai/node-sdk/commit/62ffe93532530891d07b7aec21c193e4f6220b96))
* **client:** send content-type header for requests with an omitted optional body ([625109f](https://github.com/optechai/node-sdk/commit/625109f11900de23fd999bfafd8772e354ed20cb))
* **deps:** bump flatted to 3.4.2 (GHSA-rf6f-7fwh-wjgh) ([#212](https://github.com/optechai/node-sdk/issues/212)) ([77ed056](https://github.com/optechai/node-sdk/commit/77ed056c7bd1ac25ac8bc67db2e00f4836f7344f))
* **deps:** patch picomatch, js-yaml, @babel/core dev-transitive vulns ([#213](https://github.com/optechai/node-sdk/issues/213)) ([89943a1](https://github.com/optechai/node-sdk/commit/89943a1a896902a4542c154fae8dcb75321507ff))
* **typescript:** upgrade tsc-multi so that it works with Node 26 ([44ff898](https://github.com/optechai/node-sdk/commit/44ff8987485023f532891d248ccdf2bad9d81a8f))


### Chores

* **format:** run eslint and prettier separately ([0b7c963](https://github.com/optechai/node-sdk/commit/0b7c963854359dc1e1daf6eb9c743fdb620cc4c1))
* **internal:** codegen related update ([d41ff29](https://github.com/optechai/node-sdk/commit/d41ff2952a7ad0f84c40fa09f2c4504be20c82d3))
* redact api-key headers in debug logs ([6ab209a](https://github.com/optechai/node-sdk/commit/6ab209adbb2246757659bfc345278f75c029aaf8))
* **tests:** remove redundant File import ([3114619](https://github.com/optechai/node-sdk/commit/3114619d7b7b68e796f2eb9b1cd94655b8061327))

## 2.3.0 (2026-04-28)

Full Changelog: [v2.2.0...v2.3.0](https://github.com/optechai/node-sdk/compare/v2.2.0...v2.3.0)

### Features

* **api:** api update ([dfa7190](https://github.com/optechai/node-sdk/commit/dfa7190f839f0abac73cf4bbef4c2cc8ea936f3b))
* **api:** api update ([e28be9c](https://github.com/optechai/node-sdk/commit/e28be9cb0d0668c2ea24da9241338760bd0354ab))
* **api:** api update ([b5f00f0](https://github.com/optechai/node-sdk/commit/b5f00f04f51c86c01713d264436387c3cf3860f6))
* **api:** api update ([dfa39af](https://github.com/optechai/node-sdk/commit/dfa39af95504d9951bd7cb12a3d5597f3bcd4b2c))
* **api:** api update ([e5c3ec1](https://github.com/optechai/node-sdk/commit/e5c3ec163d8b241e1fb1ef2a91195f9666347f5f))
* **api:** api update ([915f13a](https://github.com/optechai/node-sdk/commit/915f13ad93a4120bd247655864e13072e7552ad8))
* support setting headers via env ([d9c6d9b](https://github.com/optechai/node-sdk/commit/d9c6d9b2955c59365463bcae47bafb69bec14435))


### Bug Fixes

* **client:** improve parameter names ([a1d28db](https://github.com/optechai/node-sdk/commit/a1d28db85ee52ebc7552771016d51fb2fccf0409))
* **client:** preserve URL params already embedded in path ([5f67b01](https://github.com/optechai/node-sdk/commit/5f67b01397c02910ff21bff9fe96f09b3f2f9003))
* **internal:** gitignore generated `oidc` dir ([8f3796e](https://github.com/optechai/node-sdk/commit/8f3796eeeebd06366fd760c9ac0214426db30daf))


### Chores

* **ci:** skip lint on metadata-only changes ([bb1aa54](https://github.com/optechai/node-sdk/commit/bb1aa54be6503de9c75b60c8fc092b40d2b395b5))
* **ci:** skip uploading artifacts on stainless-internal branches ([6439a14](https://github.com/optechai/node-sdk/commit/6439a14e41de14bd0aa8a4363ecdef818189e29b))
* **internal:** codegen related update ([8fdbf36](https://github.com/optechai/node-sdk/commit/8fdbf36ab8faef197b7f4fae2fb404e900db4451))
* **internal:** codegen related update ([f7f2898](https://github.com/optechai/node-sdk/commit/f7f28986723bb24eb1c78175e5f6abcdb0510894))
* **internal:** codegen related update ([4b2d4f9](https://github.com/optechai/node-sdk/commit/4b2d4f9531c42d315b296be71bc32fdfc201d2cb))
* **internal:** codegen related update ([e231e7b](https://github.com/optechai/node-sdk/commit/e231e7b039ae5d3db070ef9655fc0bdad133b70f))
* **internal:** codegen related update ([08b00a6](https://github.com/optechai/node-sdk/commit/08b00a63d0a9379365d39ee176c3b5c83e0bc90e))
* **internal:** codegen related update ([198b801](https://github.com/optechai/node-sdk/commit/198b801b443d69aabf23a94b2b53846a623f9b98))
* **internal:** more robust bootstrap script ([6848e3e](https://github.com/optechai/node-sdk/commit/6848e3ee1950202b129efee3ad6ae84bd1808607))
* **internal:** move stringifyQuery implementation to internal function ([1100b04](https://github.com/optechai/node-sdk/commit/1100b04a0f604b92db8dd08d34367cf4fb03942a))
* **internal:** tweak CI branches ([b57d2d7](https://github.com/optechai/node-sdk/commit/b57d2d7b3a60f571fdc389edd9df3e17be95ecd9))
* **internal:** update dependencies to address dependabot vulnerabilities ([b58b421](https://github.com/optechai/node-sdk/commit/b58b421b221d3d607e4986f676caaeb570f2c9c6))
* **internal:** update gitignore ([109b498](https://github.com/optechai/node-sdk/commit/109b4986f7792bb305b686f2a1cebd5eaf77596b))
* **internal:** update multipart form array serialization ([82a7c3a](https://github.com/optechai/node-sdk/commit/82a7c3a4c83fbc55960b70367c7ac78a9c9333ce))
* **test:** do not count install time for mock server timeout ([287d899](https://github.com/optechai/node-sdk/commit/287d899d5ee67602167a5e9c1978b7db4d89b734))
* **tests:** bump steady to v0.19.4 ([4b429e8](https://github.com/optechai/node-sdk/commit/4b429e87a69b7724254ecec67eca2015202bea6e))
* **tests:** bump steady to v0.19.5 ([e9d2f1d](https://github.com/optechai/node-sdk/commit/e9d2f1da9a7e311a6f84414a4ed1080782da4a90))
* **tests:** bump steady to v0.19.6 ([6335b3c](https://github.com/optechai/node-sdk/commit/6335b3c75e55df7b1198048c37678c2fc950df13))
* **tests:** bump steady to v0.19.7 ([7b3dc43](https://github.com/optechai/node-sdk/commit/7b3dc433f5b070af1d19a703eae2cbe9436a496a))
* **tests:** bump steady to v0.20.1 ([b5c528a](https://github.com/optechai/node-sdk/commit/b5c528aaec446757007c47fe88b0628ca171ce83))
* **tests:** bump steady to v0.20.2 ([aff3df9](https://github.com/optechai/node-sdk/commit/aff3df9474d7d98a47d50d36ff4bc52d7dbb1161))
* **tests:** bump steady to v0.22.1 ([466e4b8](https://github.com/optechai/node-sdk/commit/466e4b8359ed3ee909813b22866c7ad82494ea93))


### Refactors

* **tests:** switch from prism to steady ([96642b0](https://github.com/optechai/node-sdk/commit/96642b0d93c7c95a19b79e072b62e5d15c82d659))

## 2.2.0 (2026-02-25)

Full Changelog: [v2.1.0...v2.2.0](https://github.com/optechai/node-sdk/compare/v2.1.0...v2.2.0)

### Features

* **api:** manual updates ([fb6f86a](https://github.com/optechai/node-sdk/commit/fb6f86aeaa9ef182297c3cff0180b50c6a3a8ce7))

## 2.1.0 (2026-02-25)

Full Changelog: [v0.1.0...v2.1.0](https://github.com/optechai/node-sdk/compare/v0.1.0...v2.1.0)

### Chores

* update SDK settings ([e207c4a](https://github.com/optechai/node-sdk/commit/e207c4a0f935d40b79fb30584b22e0303b8eeb27))
* update SDK settings ([f359b1f](https://github.com/optechai/node-sdk/commit/f359b1f53ce498599b903a2a7e809df033165c4a))
* update SDK settings ([64b66be](https://github.com/optechai/node-sdk/commit/64b66becba11270688b6c72a844c7a639a1eb9f9))

## 0.1.0 (2026-02-25)

Full Changelog: [v0.0.1...v0.1.0](https://github.com/optechai/node-sdk/compare/v0.0.1...v0.1.0)

### Features

* add chat.streamUpdates ([#195](https://github.com/optechai/node-sdk/issues/195)) ([01f0652](https://github.com/optechai/node-sdk/commit/01f065250ade174d27895de0d09588f76a75fbcf))
* add SKIP_BREW env var to ./scripts/bootstrap ([#163](https://github.com/optechai/node-sdk/issues/163)) ([51a5407](https://github.com/optechai/node-sdk/commit/51a5407f36aea6fd0195cf93191b19596cfa6cd2))
* **api:** add customer update endpoint ([#107](https://github.com/optechai/node-sdk/issues/107)) ([e7d6625](https://github.com/optechai/node-sdk/commit/e7d66251001a5dd4e175b9b08bf62ecd0b6bdd8d))
* **api:** api update ([d1bfc51](https://github.com/optechai/node-sdk/commit/d1bfc51b12b8c8a6ce862563512e21a96df8e626))
* **api:** api update ([bbda9f4](https://github.com/optechai/node-sdk/commit/bbda9f4e42e593b0dea5201964220f898ab339f5))
* **api:** api update ([340e9f9](https://github.com/optechai/node-sdk/commit/340e9f93d9ae15221e6b2743999057aba9ae3f1d))
* **api:** api update ([e27110f](https://github.com/optechai/node-sdk/commit/e27110ffd5829c8af150d93b5f0056623b74b69e))
* **api:** api update ([3baa2a2](https://github.com/optechai/node-sdk/commit/3baa2a2d66d1cfcf8f39b42998e56dec8e782181))
* **api:** api update ([ab00f2a](https://github.com/optechai/node-sdk/commit/ab00f2ac46881fe6cf90f33260ec8c3bead55867))
* **api:** api update ([e7e32db](https://github.com/optechai/node-sdk/commit/e7e32db89f223bb856bf3079a0362e3b58378f88))
* **api:** api update ([73b9c14](https://github.com/optechai/node-sdk/commit/73b9c14deb2722ec7625c7887b80cb6fd13e6ec2))
* **api:** api update ([34ae930](https://github.com/optechai/node-sdk/commit/34ae930c551c5f115aed57dc596d618ca0481b3e))
* **api:** api update ([5426fce](https://github.com/optechai/node-sdk/commit/5426fce971eca94c086ddee3d48b9dab40cc6edf))
* **api:** api update ([9f00cc4](https://github.com/optechai/node-sdk/commit/9f00cc4dface803579093fd9097bf42a82216344))
* **api:** api update ([7e63c9f](https://github.com/optechai/node-sdk/commit/7e63c9fbe5a495c8601ed10e16028f27c717818b))
* **api:** api update ([30b1e32](https://github.com/optechai/node-sdk/commit/30b1e32c03ea5819f53540cc4817f9b5788e81be))
* **api:** api update ([f5ee8a6](https://github.com/optechai/node-sdk/commit/f5ee8a65a45c1db69c0a0249d52a9a8ca982adc2))
* **api:** api update ([d5e7d62](https://github.com/optechai/node-sdk/commit/d5e7d625ca938f84f6336396edc5dc524b805bb9))
* **api:** api update ([87c38c0](https://github.com/optechai/node-sdk/commit/87c38c005217778ddef326351a88e5dbef29b677))
* **api:** api update ([c8e6d7f](https://github.com/optechai/node-sdk/commit/c8e6d7f4f07ebfbc6d2da77e5d467b2ae53c9900))
* **api:** api update ([6300101](https://github.com/optechai/node-sdk/commit/63001018f8064c354204b3422c36a2066e9ab016))
* **api:** api update ([0e0e7aa](https://github.com/optechai/node-sdk/commit/0e0e7aa36649d44b9090a019161ff9f6e8ccee94))
* **api:** api update ([5bc91e2](https://github.com/optechai/node-sdk/commit/5bc91e24f56e107b836b36728053aef401cbf95e))
* **api:** api update ([a404530](https://github.com/optechai/node-sdk/commit/a4045304e2b2db4d5349712d73923f60fd59e0bb))
* **api:** api update ([4dc27e2](https://github.com/optechai/node-sdk/commit/4dc27e248829cb96ec0fcb85afafb22e694e4855))
* **api:** api update ([f55e849](https://github.com/optechai/node-sdk/commit/f55e8494e37549537b5e7f5b518c7ff18a384548))
* **api:** api update ([0686788](https://github.com/optechai/node-sdk/commit/0686788782b8ee34e9d6192d62d332ecb9801285))
* **api:** api update ([1bcbc2b](https://github.com/optechai/node-sdk/commit/1bcbc2b21d4e7ae68e44a2458ba797f38808a1a5))
* **api:** api update ([55c8d72](https://github.com/optechai/node-sdk/commit/55c8d7216e51ca78ea3deddd5d34e7e768c39f13))
* **api:** api update ([99e41d8](https://github.com/optechai/node-sdk/commit/99e41d8014a2d5f8cfdd34c6776e88d3b0bd1681))
* **api:** api update ([d58730e](https://github.com/optechai/node-sdk/commit/d58730ed9481c311395a306a447ee0df344d6d39))
* **api:** api update ([38c66cd](https://github.com/optechai/node-sdk/commit/38c66cd0d0be79736c0debc1c479ab82b78134c5))
* **api:** api update ([#103](https://github.com/optechai/node-sdk/issues/103)) ([8d13189](https://github.com/optechai/node-sdk/commit/8d13189d8e121cd012358ad6d91f24113d5ba12e))
* **api:** api update ([#109](https://github.com/optechai/node-sdk/issues/109)) ([5f2835c](https://github.com/optechai/node-sdk/commit/5f2835c1fc9583190e913b7d9e91685d059e406b))
* **api:** api update ([#114](https://github.com/optechai/node-sdk/issues/114)) ([feb19dc](https://github.com/optechai/node-sdk/commit/feb19dc361072483bbdf0a7aa7470493bce136bd))
* **api:** api update ([#120](https://github.com/optechai/node-sdk/issues/120)) ([16500dd](https://github.com/optechai/node-sdk/commit/16500dd356f213a64749895a870ee17f7085e359))
* **api:** api update ([#122](https://github.com/optechai/node-sdk/issues/122)) ([101a2d4](https://github.com/optechai/node-sdk/commit/101a2d42c31c8b73711801e585590901875fd64a))
* **api:** api update ([#123](https://github.com/optechai/node-sdk/issues/123)) ([183ccab](https://github.com/optechai/node-sdk/commit/183ccab00fb2ebfe8fab9a4fe4de7effb2edec23))
* **api:** api update ([#130](https://github.com/optechai/node-sdk/issues/130)) ([231084a](https://github.com/optechai/node-sdk/commit/231084a7d2d3ac077e5518d58bb836e878580c2c))
* **api:** api update ([#138](https://github.com/optechai/node-sdk/issues/138)) ([7b994e3](https://github.com/optechai/node-sdk/commit/7b994e3b0f6d4a382246122d528bb88a6cfcfd9a))
* **api:** api update ([#142](https://github.com/optechai/node-sdk/issues/142)) ([2c26d40](https://github.com/optechai/node-sdk/commit/2c26d409466e11c0921ae58066fdf603f269ed78))
* **api:** api update ([#148](https://github.com/optechai/node-sdk/issues/148)) ([b69e96d](https://github.com/optechai/node-sdk/commit/b69e96d847b130418c4c8cd7826089f2e4ffccbe))
* **api:** api update ([#155](https://github.com/optechai/node-sdk/issues/155)) ([8dfa34b](https://github.com/optechai/node-sdk/commit/8dfa34bf5bde64ea5ff93aa9053848ae357e9aa7))
* **api:** api update ([#157](https://github.com/optechai/node-sdk/issues/157)) ([1a99697](https://github.com/optechai/node-sdk/commit/1a99697aac37e75c479f7935f17a935dc58b4980))
* **api:** api update ([#160](https://github.com/optechai/node-sdk/issues/160)) ([fe2e559](https://github.com/optechai/node-sdk/commit/fe2e5591f18fdfa0ded655ee906266fc457c65b8))
* **api:** api update ([#162](https://github.com/optechai/node-sdk/issues/162)) ([e3d8dfb](https://github.com/optechai/node-sdk/commit/e3d8dfb7ab81ba8f2ea15b78313a6c3ff350909d))
* **api:** api update ([#98](https://github.com/optechai/node-sdk/issues/98)) ([860fd1e](https://github.com/optechai/node-sdk/commit/860fd1ec25a9b85f856fe27ba2a704091c6412ab))
* **api:** manual updates ([54b0f3d](https://github.com/optechai/node-sdk/commit/54b0f3dff9810b5be04baa67cfbfd292bda42984))
* **api:** manual updates ([fe77492](https://github.com/optechai/node-sdk/commit/fe774920dcd66e48974ad9b99aa6807df2d0dea0))
* **api:** manual updates ([e3fe8e8](https://github.com/optechai/node-sdk/commit/e3fe8e899e20164c28ff1502a2e4deb0dcc222d6))
* **api:** manual updates ([9c716ef](https://github.com/optechai/node-sdk/commit/9c716ef1faa17cddce7d47870af21fcb7aee6bb2))
* **api:** manual updates ([df27064](https://github.com/optechai/node-sdk/commit/df27064f02f516388c0e095594a56fd71e965b48))
* **api:** manual updates ([ea26119](https://github.com/optechai/node-sdk/commit/ea261192b64b5ada9e88aae8d75ef1ccbea36096))
* **api:** manual updates ([dccd155](https://github.com/optechai/node-sdk/commit/dccd1552c9cb30b29d457c1177dbff99de04b8c8))
* **api:** manual updates ([8b77873](https://github.com/optechai/node-sdk/commit/8b7787303f26e79ef339ff27c4321c359125e854))
* **api:** manual updates ([0070a9b](https://github.com/optechai/node-sdk/commit/0070a9bc039d3c8f58aa2a4bca596cef9c2b5f80))
* **api:** manual updates ([8e21404](https://github.com/optechai/node-sdk/commit/8e214048428d567412f1a88b0bf6b58a16c48a17))
* **api:** manual updates ([947a719](https://github.com/optechai/node-sdk/commit/947a7192cfd0da368e0f1782301996117a9b9da4))
* **api:** manual updates ([5b116a9](https://github.com/optechai/node-sdk/commit/5b116a9203e47b8dab7141ac1232ddebc1caa676))
* **api:** manual updates ([20d8d40](https://github.com/optechai/node-sdk/commit/20d8d40e3d90318e4bce5d63ffa24728d3d6ca1a))
* **api:** manual updates ([9c670c9](https://github.com/optechai/node-sdk/commit/9c670c9790050208369fafdeced8b3feb33188dd))
* **api:** move to typescript ([19bc138](https://github.com/optechai/node-sdk/commit/19bc138caa875bfec17c88daf2d4e7550d9a8e44))
* chore: rework examples to include events ([8fd630f](https://github.com/optechai/node-sdk/commit/8fd630ffac661e6c9b3278460fb4d76b4b052d48))
* **client:** accept RFC6838 JSON content types ([#164](https://github.com/optechai/node-sdk/issues/164)) ([a4074cb](https://github.com/optechai/node-sdk/commit/a4074cb2241b701a4514d2592c221cdfaefe3b4e))
* **client:** add support for endpoint-specific base URLs ([5821bca](https://github.com/optechai/node-sdk/commit/5821bcad776835de82caced0dc7fc50e553baa7f))
* **client:** send `X-Stainless-Timeout` header ([#146](https://github.com/optechai/node-sdk/issues/146)) ([d608779](https://github.com/optechai/node-sdk/commit/d608779a9476f22aec184e959c394c3071e9492d))
* feat: opt-7145 poll every second ([8d26f49](https://github.com/optechai/node-sdk/commit/8d26f492f08694506c68f9eed504ba4dc0f0bf88))
* fix: update to better include escalation cases ([432c240](https://github.com/optechai/node-sdk/commit/432c2408b64530c9f2cf19b06dfb614041696fb3))
* improved example for customer-profile ([0a5a5aa](https://github.com/optechai/node-sdk/commit/0a5a5aa7b094382e2eb1c062e64fbf8f514ffe64))
* **internal:** make git install file structure match npm ([#101](https://github.com/optechai/node-sdk/issues/101)) ([3870c33](https://github.com/optechai/node-sdk/commit/3870c334741c6e805070d2c150d14d0351f69537))
* opt-7145 poll every second ([544520d](https://github.com/optechai/node-sdk/commit/544520d9935b70721f1594267c8db6dbb03e4b05))


### Bug Fixes

* add minimal example for customer profile testing ([fa06b99](https://github.com/optechai/node-sdk/commit/fa06b99a626d5e862003597d94120752ef1ca449))
* add pending responsing to poll abort case ([3909145](https://github.com/optechai/node-sdk/commit/390914521d79581b8de7f232a0950969b4427ecd))
* **api:** improve type resolution when importing as a package ([#178](https://github.com/optechai/node-sdk/issues/178)) ([18f5358](https://github.com/optechai/node-sdk/commit/18f5358bcfa82f3e5fd9c9b0e6366cbed04c5e67))
* avoid type error in certain environments ([#172](https://github.com/optechai/node-sdk/issues/172)) ([4531f6f](https://github.com/optechai/node-sdk/commit/4531f6fb26bb73697b786df4f3598b34671c005f))
* **ci:** release-doctor — report correct token name ([dc5e3e8](https://github.com/optechai/node-sdk/commit/dc5e3e80153923bba529ce52b5b3bf35491cc8ab))
* **client:** don't send `Content-Type` for bodyless methods ([5790bea](https://github.com/optechai/node-sdk/commit/5790bea1b49bd4eb53defc682390907fe390b3cb))
* **client:** fix export map for index exports ([#150](https://github.com/optechai/node-sdk/issues/150)) ([b907b3c](https://github.com/optechai/node-sdk/commit/b907b3c5d45e9ecf89b4d6b4330f430b23130b49))
* **client:** normalize method ([#124](https://github.com/optechai/node-sdk/issues/124)) ([5322c3a](https://github.com/optechai/node-sdk/commit/5322c3a9dff3fd9f738654595588a096a54d375d))
* **client:** send `X-Stainless-Timeout` in seconds ([#176](https://github.com/optechai/node-sdk/issues/176)) ([28805d0](https://github.com/optechai/node-sdk/commit/28805d064e05209c9b6779985277bd651ede188e))
* coerce nullable values to undefined ([160837c](https://github.com/optechai/node-sdk/commit/160837c580daa194a6bb7e84c27a2316fe6d06cb))
* crypto import via named import ([b0fe33c](https://github.com/optechai/node-sdk/commit/b0fe33cbe100f7265efbc22e278c88b431099cbb))
* **docs/contributing:** correct pnpm link command ([8ca026c](https://github.com/optechai/node-sdk/commit/8ca026c9d946200b74167a4978b6f06b1135d819))
* **exports:** ensure resource imports don't require /index ([#168](https://github.com/optechai/node-sdk/issues/168)) ([2ff56f7](https://github.com/optechai/node-sdk/commit/2ff56f7f21c2b25d87aa56d78912c159dd2789d3))
* further conflicts ([1c40f9c](https://github.com/optechai/node-sdk/commit/1c40f9cc3188e818709e36f88949cb69df025c40))
* **internal:** work around https://github.com/vercel/next.js/issues/76881 ([#173](https://github.com/optechai/node-sdk/issues/173)) ([f6b7617](https://github.com/optechai/node-sdk/commit/f6b76174d6af0626865ec727dcff701cc2973901))
* **mcp:** remove unused tools.ts ([#179](https://github.com/optechai/node-sdk/issues/179)) ([e677b9d](https://github.com/optechai/node-sdk/commit/e677b9d58e75ba2a028cd9170ffe8eec4207fbc5))
* pass through timeout options on requests ([329f35a](https://github.com/optechai/node-sdk/commit/329f35a5a0dbcefdbf9a23e5343fa9685fb49d8a))
* publish script — handle NPM errors correctly ([0758a1e](https://github.com/optechai/node-sdk/commit/0758a1ef36cffa7956e546d8858c7e811f9cb375))
* remove admin resource ([006dcaf](https://github.com/optechai/node-sdk/commit/006dcafb2b119270ce39f671930178e3db7bcae1))
* remove duplicate signature in SDK ([44da2bc](https://github.com/optechai/node-sdk/commit/44da2bc5e2fc8b7a90d8311527bca37100cb0a4a))
* remove sig ([e5e38b7](https://github.com/optechai/node-sdk/commit/e5e38b7ba20edec71ee5f30d53f8f9a5fe9dfd07))
* remove slack ([43c728a](https://github.com/optechai/node-sdk/commit/43c728ad4976685a2d7ae34f025bb357b5de6e19))
* tests ([01e95b5](https://github.com/optechai/node-sdk/commit/01e95b526f307caa7e693acf86925effb5928e07))
* update / resolve old dead files ([c77c20d](https://github.com/optechai/node-sdk/commit/c77c20d970297582e4b8569e7f13e7590d8e17cf))
* update to better include escalation cases ([0d7a920](https://github.com/optechai/node-sdk/commit/0d7a9201c17f3ed2beb180c9c9e116ee7e1c649b))
* update version ([8ae9065](https://github.com/optechai/node-sdk/commit/8ae906516a8a5d3d4d4fdbc188c2109ad7a58287))


### Performance Improvements

* faster formatting ([58731ec](https://github.com/optechai/node-sdk/commit/58731eca80bcff46bba873a1452f11fdb26a4968))


### Chores

* break long lines in snippets into multiline ([5fcd0e8](https://github.com/optechai/node-sdk/commit/5fcd0e801c3bdbe003d509ff1d97d7666b88be85))
* ci build action ([f1307b7](https://github.com/optechai/node-sdk/commit/f1307b7ae2da44702b6393b9fa78ddc1da128752))
* **ci:** add timeout thresholds for CI jobs ([09823a2](https://github.com/optechai/node-sdk/commit/09823a27632df7501f41bad38b65664da3cf22ac))
* **ci:** enable for pull requests ([f397f83](https://github.com/optechai/node-sdk/commit/f397f83f863b443f4ad901fcea5050a99110a9b6))
* **ci:** only run for pushes and fork pull requests ([0d7c8d5](https://github.com/optechai/node-sdk/commit/0d7c8d5cfc7cd4c5cb2792114566700d82b75afe))
* **ci:** only use depot for staging repos ([0085329](https://github.com/optechai/node-sdk/commit/0085329eeabd660b56d32260f12908689f9d1520))
* **ci:** upgrade `actions/github-script` ([03d6fad](https://github.com/optechai/node-sdk/commit/03d6fad63891042ff279190bb15e650c9858554d))
* **client:** do not parse responses with empty content-length ([81bb697](https://github.com/optechai/node-sdk/commit/81bb697a22a2db389fba1879fe213aa8cae9beca))
* **client:** minor internal fixes ([f662080](https://github.com/optechai/node-sdk/commit/f662080d5c86aac5408d0c5541f16d9b94c6c70a))
* delete dead tests ([e537c9e](https://github.com/optechai/node-sdk/commit/e537c9e12e01076f51f02aedb1aa8e55aa630628))
* do not install brew dependencies in ./scripts/bootstrap by default ([6b8c3d1](https://github.com/optechai/node-sdk/commit/6b8c3d161c8b5ff91273a013affb91b2c5de859d))
* docs fix ([26b32f8](https://github.com/optechai/node-sdk/commit/26b32f8399cce4066b3d26424d1733c3b96eea8e))
* **docs:** grammar improvements ([ca2c669](https://github.com/optechai/node-sdk/commit/ca2c669cf37cfa44fe82fc85c1d7dfd496f24093))
* **docs:** use top-level-await in example snippets ([99e9a35](https://github.com/optechai/node-sdk/commit/99e9a35105db405e92253e5d28ba25a2e2a7de25))
* **exports:** cleaner resource index imports ([#170](https://github.com/optechai/node-sdk/issues/170)) ([0caeba2](https://github.com/optechai/node-sdk/commit/0caeba23fd3863bbcd7231a80f924cf2d1f60182))
* **exports:** stop using path fallbacks ([#171](https://github.com/optechai/node-sdk/issues/171)) ([4f82b30](https://github.com/optechai/node-sdk/commit/4f82b30de97adf204441916e7383352e7097e89a))
* fix typo in descriptions ([06a5435](https://github.com/optechai/node-sdk/commit/06a543577ec71ef4835fe822566587b952d03c4f))
* improve publish-npm script --latest tag logic ([a463d3e](https://github.com/optechai/node-sdk/commit/a463d3ed516a92a30ceb93882bc715ca446c0765))
* include initial message ([ff0a560](https://github.com/optechai/node-sdk/commit/ff0a560221469d121015435bb56c9d6a8f7eef82))
* **internal:** add aliases for Record and Array ([#177](https://github.com/optechai/node-sdk/issues/177)) ([31660f2](https://github.com/optechai/node-sdk/commit/31660f2081beadacf9cf9898128690ffcb48a6ed))
* **internal:** codegen related update ([a824fe9](https://github.com/optechai/node-sdk/commit/a824fe93c31ef9c7de86bf577a07a765fe657757))
* **internal:** codegen related update ([01d9699](https://github.com/optechai/node-sdk/commit/01d96997a9ff61f3155be70cba2cb1bb21316356))
* **internal:** codegen related update ([16519bd](https://github.com/optechai/node-sdk/commit/16519bd4f2e1c52f1a887bcb9e172b197cceb8b3))
* **internal:** codegen related update ([#116](https://github.com/optechai/node-sdk/issues/116)) ([743e222](https://github.com/optechai/node-sdk/commit/743e222028c225f85732862e73a29296de0b6790))
* **internal:** codegen related update ([#125](https://github.com/optechai/node-sdk/issues/125)) ([a4102dc](https://github.com/optechai/node-sdk/commit/a4102dcfd5cb9198ec107cae96fe0a39b730fdd2))
* **internal:** codegen related update ([#128](https://github.com/optechai/node-sdk/issues/128)) ([7f49512](https://github.com/optechai/node-sdk/commit/7f4951278344f7a7b614cf6a089c1ca9e4c1e11d))
* **internal:** codegen related update ([#129](https://github.com/optechai/node-sdk/issues/129)) ([4fab784](https://github.com/optechai/node-sdk/commit/4fab784307d3b38fa248a0ee0ef5b1a71f02dfb4))
* **internal:** codegen related update ([#136](https://github.com/optechai/node-sdk/issues/136)) ([554c219](https://github.com/optechai/node-sdk/commit/554c219849d9b1c718c9c4148dd918c33c6e73b6))
* **internal:** codegen related update ([#137](https://github.com/optechai/node-sdk/issues/137)) ([ebbb7ea](https://github.com/optechai/node-sdk/commit/ebbb7eaffb055271ae5a3ccc0252016ae4f1b283))
* **internal:** fix devcontainers setup ([#153](https://github.com/optechai/node-sdk/issues/153)) ([c0b34bb](https://github.com/optechai/node-sdk/commit/c0b34bb780a7438413fc0b0627fa28eacd3dfaa6))
* **internal:** fix incremental formatting in some cases ([d0e5443](https://github.com/optechai/node-sdk/commit/d0e54432863ed5e2cfd234da821f32f6d066545c))
* **internal:** fix some typos ([#121](https://github.com/optechai/node-sdk/issues/121)) ([da09487](https://github.com/optechai/node-sdk/commit/da094874f675024cb18bc0a6f1f0a32ddb909faf))
* **internal:** ignore .eslintcache ([d2bd2a9](https://github.com/optechai/node-sdk/commit/d2bd2a97be03acd677e5e93df2cd73c0c401031f))
* **internal:** make base APIResource abstract ([357ceff](https://github.com/optechai/node-sdk/commit/357ceff9573f17cdfec91b2984532569f790ced0))
* **internal:** reduce CI branch coverage ([cc3e9c0](https://github.com/optechai/node-sdk/commit/cc3e9c0f85dcf0a5157286268325e55b5eb6ca2d))
* **internal:** remove deprecated `compilerOptions.baseUrl` from tsconfig.json ([a21b2f7](https://github.com/optechai/node-sdk/commit/a21b2f7ff523782d66b0e9cdc698dea4d5d49fa2))
* **internal:** remove unnecessary getRequestClient function ([#115](https://github.com/optechai/node-sdk/issues/115)) ([58fe3ae](https://github.com/optechai/node-sdk/commit/58fe3ae26058bd94eca16ca8513fd06d6850bfe7))
* **internal:** update `actions/checkout` version ([8c51643](https://github.com/optechai/node-sdk/commit/8c51643885693683b085883234286281b71f6be0))
* **internal:** update isAbsoluteURL ([#119](https://github.com/optechai/node-sdk/issues/119)) ([d1020ed](https://github.com/optechai/node-sdk/commit/d1020ed87895b4b145fb389155e6bf80aec7fc69))
* **internal:** upgrade babel, qs, js-yaml ([6f7660d](https://github.com/optechai/node-sdk/commit/6f7660d318c7fbb00609d1b8a323c0f6811a8acf))
* **internal:** upload builds and expand CI branch coverage ([692e92e](https://github.com/optechai/node-sdk/commit/692e92e7a5a6f24f3c9bd41bd970d6a2f76dcaa0))
* **internal:** use npm pack for build uploads ([739c566](https://github.com/optechai/node-sdk/commit/739c56602dd8a50c47ca312c3302ccbf34d2961b))
* make some internal functions async ([cc81572](https://github.com/optechai/node-sdk/commit/cc81572884870d451f7230093a44c85039becabc))
* mention unit type in timeout docs ([1b04e8a](https://github.com/optechai/node-sdk/commit/1b04e8a6c534f45e8951c930d976b9419f2487a5))
* rework examples to include events ([d8a4365](https://github.com/optechai/node-sdk/commit/d8a4365dd498cd5a0624138c486e26f9bc5c363b))
* sync repo ([7fbafe7](https://github.com/optechai/node-sdk/commit/7fbafe7c11a9a8aef5e24312bb17b02d1f4c72bb))
* this should be correct ([c07034d](https://github.com/optechai/node-sdk/commit/c07034ded81dccffd35253f75ebed2aeae95aee4))
* tweak example ([12ec35d](https://github.com/optechai/node-sdk/commit/12ec35da4e904654b2bd8c71846f64d23715b909))
* **types:** nicer error class types + jsdocs ([#118](https://github.com/optechai/node-sdk/issues/118)) ([371255e](https://github.com/optechai/node-sdk/commit/371255e9bb0ac71b11f14c2c2a23a1b3753102f2))
* update CI script ([3e47567](https://github.com/optechai/node-sdk/commit/3e47567d38a31ce1e98a43f6d63df0c6a8c301d3))
* update mock server docs ([1086b28](https://github.com/optechai/node-sdk/commit/1086b2818b2758b2fb2d16c60a6ec9898a6013a2))


### Documentation

* add examples to tsdocs ([f295f45](https://github.com/optechai/node-sdk/commit/f295f45abe967a18ef1ac6690b9810856b05b4f6))
* **readme:** fix typo ([11068f9](https://github.com/optechai/node-sdk/commit/11068f9ff3522141b8ae1f5e161ae757d40ae80e))
* update URLs from stainlessapi.com to stainless.com ([#156](https://github.com/optechai/node-sdk/issues/156)) ([93920fa](https://github.com/optechai/node-sdk/commit/93920fa830b33f4d8e522accda6fc2ece62296ca))
