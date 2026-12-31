# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.5.4] - 2026-12-31

### Fixed

- fix(deps): update js-yaml and Renovate config [1182fa0](https://github.com/homelab-alpha/kairos/commit/1182fa09409248c26614e1a50f815aaea3742b88) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.5.3] - 2026-12-26

### Changed

- ci(workflows): use shell variables in smoke test [352050c](https://github.com/homelab-alpha/kairos/commit/352050c14009e89c331c0fe69af808c08a7b0b72) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: correct outdated documentation [cbbeeae](https://github.com/homelab-alpha/kairos/commit/cbbeeae6f385e014f96a0fdf6b1835d12a7250f0) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: correct the remaining references [d173844](https://github.com/homelab-alpha/kairos/commit/d17384426f962c817cbb5cbaebb433d82975c9ef) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(workflows): keep PRs open, check dev branches [46d214e](https://github.com/homelab-alpha/kairos/commit/46d214ef801c8bd7405049766f6449aa2f9e91b3) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(workflows): repair workflows and docs [bca0ba9](https://github.com/homelab-alpha/kairos/commit/bca0ba94d2f8a40f8ac453a7f96230d682b0176d) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(workflows): add HACS Validation to the switch [9a59245](https://github.com/homelab-alpha/kairos/commit/9a592456e147ae0b40102b4ae0b839d2fc152911) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(workflows): support pull requests from forks [d2f0f2d](https://github.com/homelab-alpha/kairos/commit/d2f0f2d4ed55bcaa07c239684b285d9fbb717e73) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.5.2] - 2026-12-24

### Changed

- docs: sync documentation with the code [901bc7c](https://github.com/homelab-alpha/kairos/commit/901bc7c7314044c2e888a13c8095476674c5f9b4) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: correct the build comment and the status [e7eff10](https://github.com/homelab-alpha/kairos/commit/e7eff109d9357782dc2ca7268a47cfa4edb729e1) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.5.1] - 2026-12-22

### Added

- feat(release): post the announcement as a form [9111143](https://github.com/homelab-alpha/kairos/commit/9111143d83b174b62d8374ca5159cb61526c4cfb) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs: update the status for v0.5.0 [e1c0331](https://github.com/homelab-alpha/kairos/commit/e1c033127402908a0216c24e0be9b74e20cad35f) by [@homelab-alpha](https://github.com/homelab-alpha)
- build(node): move dev tooling to Node.js 26 LTS [d628354](https://github.com/homelab-alpha/kairos/commit/d6283542de9e90fe1b061b75be32388eb6161735) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(renovate): prevent broken npm lockfiles [6c01deb](https://github.com/homelab-alpha/kairos/commit/6c01debedb4d71934a09a0e114dbabf6e845316f) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.5.0] - 2026-12-15

### Breaking Changes

- refactor!: remove the ENTSO-E source [1f15d88](https://github.com/homelab-alpha/kairos/commit/1f15d88e3f320c4b03f66db00ea2380853aeffaf) by [@homelab-alpha](https://github.com/homelab-alpha)

### Added

- feat(changelog): skip integration branch merges [54e8f80](https://github.com/homelab-alpha/kairos/commit/54e8f80f1cf78b46de129d1731c071f655cc0d88) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(brand): add Home Assistant brand images [aac1892](https://github.com/homelab-alpha/kairos/commit/aac18923f26f60f4c608d446fc9e056a6f8cb0f7) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs(claude): add the bump to release a prerelease [10f5329](https://github.com/homelab-alpha/kairos/commit/10f53293437d0de3fd0eb7fe018ab83768a12c77) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): fall back to the dark logo [c67f905](https://github.com/homelab-alpha/kairos/commit/c67f905c1c9880737fc68ffece6c72b98c0a4420) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): show a logo that follows the theme [8e418aa](https://github.com/homelab-alpha/kairos/commit/8e418aaabc4226a8b42b30dae045dedc4960c2e2) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): show the logo as a Markdown image [aff7652](https://github.com/homelab-alpha/kairos/commit/aff7652bbb13c4a0b1068070991b886d17edeaab) by [@homelab-alpha](https://github.com/homelab-alpha)
- revert(readme): restore the picture logo [bd5749a](https://github.com/homelab-alpha/kairos/commit/bd5749ae2733be275b0afa33b428d0b7ea9ade6b) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(status): add v0.5.0-rc.1 [b698f6e](https://github.com/homelab-alpha/kairos/commit/b698f6e0b9546b8d2911ac965f73f0538824d69e) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(release): compare a release with the last one [535d36a](https://github.com/homelab-alpha/kairos/commit/535d36a625e73b8f119033653b8f71aa69407b59) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.4.0] - 2026-12-14

### Changed

- chore(hacs): set country and hide default branch [873e4e7](https://github.com/homelab-alpha/kairos/commit/873e4e77136b0e72b7589bdf3b842750b26e032c) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(status): record the Marketplace update [95b9db8](https://github.com/homelab-alpha/kairos/commit/95b9db85263b799e22b29d7ddf0d8d39516846c7) by [@homelab-alpha](https://github.com/homelab-alpha)
- build: move the card to src and build dist [8b1b5c6](https://github.com/homelab-alpha/kairos/commit/8b1b5c61b6b90fa8433723d238763b745a49fca2) by [@homelab-alpha](https://github.com/homelab-alpha)
- refactor: split i18n and api from the card [e4280ea](https://github.com/homelab-alpha/kairos/commit/e4280ea5d9805c7931515513424c3c624a7c0cd3) by [@homelab-alpha](https://github.com/homelab-alpha)
- refactor: split assets, styles, and form [6dacd3e](https://github.com/homelab-alpha/kairos/commit/6dacd3ea272675ea9a14365c693a28511ce267ed) by [@homelab-alpha](https://github.com/homelab-alpha)
- refactor: split the card class into mixins [1d5c053](https://github.com/homelab-alpha/kairos/commit/1d5c053e2124daa3c297b522e11dc418b8a083c3) by [@homelab-alpha](https://github.com/homelab-alpha)
- refactor: split the editor class into mixins [c14de04](https://github.com/homelab-alpha/kairos/commit/c14de04df7506c7238b6dac14b8cf2c3f9a7a268) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(release): set the card version in src and build [045b39b](https://github.com/homelab-alpha/kairos/commit/045b39b489a3f6145e1827b778f62981831aa085) by [@homelab-alpha](https://github.com/homelab-alpha)
- refactor(i18n): split the texts per language [59ec916](https://github.com/homelab-alpha/kairos/commit/59ec916cab2a34ad5f896e2d8094f17d26082a9e) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: document the source layout and build [a7481ff](https://github.com/homelab-alpha/kairos/commit/a7481ffb75197b0d6401e83417250fea7fc4ab6a) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(release): commit the version for prereleases [dbacaef](https://github.com/homelab-alpha/kairos/commit/dbacaefd86acf4e272ec77c7583b8ba1375634e4) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(changelog): add a base branch input [b8d0a3a](https://github.com/homelab-alpha/kairos/commit/b8d0a3a17285d79375a09d13b3b94aadff53bc76) by [@homelab-alpha](https://github.com/homelab-alpha)
- refactor: split the card source into files [40dce84](https://github.com/homelab-alpha/kairos/commit/40dce849abe5c42f727bca9388181de394b7c66d) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): update description and status [ad32c34](https://github.com/homelab-alpha/kairos/commit/ad32c3465b9473c36c66a740719b75baab7d2bf6) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.3.1] - 2026-12-14

### Added

- feat(editor): hide update button for Marketplace [36a1831](https://github.com/homelab-alpha/kairos/commit/36a1831e050b0c6c8744ca0eb6738c305fab6d8a) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs(status): record the Marketplace install [ee410ad](https://github.com/homelab-alpha/kairos/commit/ee410adf080cac3116390239471cc6cc2725ffca) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(hacs): add render_readme [ef52594](https://github.com/homelab-alpha/kairos/commit/ef525949ebe34b8b1213f309a24ddfb031acea63) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.3.0] - 2026-12-13

### Added

- feat: add Home Assistant Marketplace support [da7b01e](https://github.com/homelab-alpha/kairos/commit/da7b01ed365ebeb6dcf17f06dce7dbd4805bfeb6) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.2.1] - 2026-12-04

### Added

- feat(ci): add yearly copyright year update [92cfaea](https://github.com/homelab-alpha/kairos/commit/92cfaea62893061a701c8cb82837ffbd9df114c8) by [@homelab-alpha](https://github.com/homelab-alpha)
- feat(release): add hotfix, coldfix and breaking [caeadbc](https://github.com/homelab-alpha/kairos/commit/caeadbc5e3567f3ebc0a7745e87162cb3bd158e6) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- docs(status): record the v0.2.0 release [31a7805](https://github.com/homelab-alpha/kairos/commit/31a7805561b4587e3ddaaf36817955f273f9c433) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(tests): fix a comment in the mock [5486245](https://github.com/homelab-alpha/kairos/commit/54862450b49dacb6b18256e5da3c41dc8424db05) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore: sync code comments [05be84b](https://github.com/homelab-alpha/kairos/commit/05be84b525f5b9c0f72f3c8eac2cfa39085a616e) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(card): review code comments [9dfcaa0](https://github.com/homelab-alpha/kairos/commit/9dfcaa0ab90ce61294d18e0d1b5e4a724377f3b9) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(ci): align setup-node pin with v7.2.0 in smoke_test [5c19599](https://github.com/homelab-alpha/kairos/commit/5c1959915908e5c523b1054345a46055dd3aaa93) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.2.0] - 2026-12-01

### Changed

- docs(status): record the v0.1.1 release [8609bf8](https://github.com/homelab-alpha/kairos/commit/8609bf88515660306d5201c752825a0f03a0bc8a) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): ignore bot and owner commits [b56a1f8](https://github.com/homelab-alpha/kairos/commit/b56a1f8b6b2d54a794fe16b9d7dd49216912257e) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(release): tag version commit, fix mentions [9ffb942](https://github.com/homelab-alpha/kairos/commit/9ffb9422cd85218c8021a18bf19adcce74673588) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(policy): fix timeout-minutes indentation [6a74b34](https://github.com/homelab-alpha/kairos/commit/6a74b3446da3032eef17b7bdcaa186b69ea930c8) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(release): set the card version on release [202cd75](https://github.com/homelab-alpha/kairos/commit/202cd757e5972360950b06596ef2888ec94e4b92) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: record the Kairos card checks [1b74df6](https://github.com/homelab-alpha/kairos/commit/1b74df634e807601ec9d0751f13d81044088ad4d) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(status): record the VoiceOver check [ae68930](https://github.com/homelab-alpha/kairos/commit/ae6893006726e6fe8b80ed195bb4960fa3602f62) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(card): fix accessibility audit findings [5781e2e](https://github.com/homelab-alpha/kairos/commit/5781e2ebbf6b071dfb91e18de889f23d66c8db4d) by [@homelab-alpha](https://github.com/homelab-alpha)

## [0.1.1] - 2026-11-27

### Added

- feat(github): add accessibility checks [680a080](https://github.com/homelab-alpha/kairos/commit/680a080c05387d857d053c4e7ca4d15308104080) by [@homelab-alpha](https://github.com/homelab-alpha)

### Changed

- Move the brand assets from `branding/` to `.github/branding/` and drop the
  `kairos_` prefix from the filenames.
- Replace the third-party README badges with self-hosted SVG badges, rendered
  by the new `badges.yml` workflow and `.github/scripts/generate_badges.py` to the
  `badges` branch.
- Sync the repository with the shared template: the label sync retries and
  skips unchanged labels, the dependency review comments on a pull request only
  on failure, Prettier and the lint script also check `.mjs` files, and the
  Terms of Service, the policies, and the style guide describe the current
  lint, pinning, and license rules.
- Move the repository tooling (`lint.sh`, `generate_badges.py`, `setup_gpg.sh`,
  and `verify_signatures.sh`) from `scripts/` to `.github/scripts/`, and the code
  style guide from `docs/` to `.github/docs/`. `docs/` keeps the project
  documentation.
- Add a 20 px protective border to the logo SVGs and show the logo in
  `README.md` at a fixed height of 100 px.
- Update the badges only after Lint Repository and CodeQL ran and passed for the
  same commit: remove the `push` trigger from `badges.yml` and add the
  `check-workflows` job.
- Replace the deprecated `deny-licenses` option in `dependency_review.yml` with
  an `allow-licenses` list of permissive licenses and CC BY-NC-SA 4.0, so GPL
  and LGPL stay blocked.
- Check development dependencies too in `dependency_review.yml`, by setting
  `fail-on-scopes` to `runtime, development`.
- docs(status): record the v0.1.0 release [c281c1e](https://github.com/homelab-alpha/kairos/commit/c281c1e0222aeb33105bb9138d06b8ac48f6dadb) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(branding): add the social preview [70181af](https://github.com/homelab-alpha/kairos/commit/70181afb98be862d79cc1cb5a8ea5eb6a54482e4) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(branding): update social preview text [49e7945](https://github.com/homelab-alpha/kairos/commit/49e794536afaa9e2c185fb90a4de5b92847f1a20) by [@homelab-alpha](https://github.com/homelab-alpha)
- test(smoke): fix the clock in the scroll test [a81c2d5](https://github.com/homelab-alpha/kairos/commit/a81c2d5111b61e6ff4672be76b12f6923977f5b1) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(status): record the fixed smoke test clock [c8b7b86](https://github.com/homelab-alpha/kairos/commit/c8b7b866665882e20ab6cfd6a94263ad351cb122) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore: adopt the shared template updates [31c404d](https://github.com/homelab-alpha/kairos/commit/31c404dc024efef9125722471e27e26be443918a) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(repo): sync the latest shared updates [1ad0d13](https://github.com/homelab-alpha/kairos/commit/1ad0d1300bd0048c698e81ea987027a19b245dcd) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(workflows): replace deny-licenses with allow-licenses [2e594e5](https://github.com/homelab-alpha/kairos/commit/2e594e51c8fc67db9d5d11f8cd0dd5a7d29057c2) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(repo): sync with the shared standard [404a89c](https://github.com/homelab-alpha/kairos/commit/404a89cb690b0cfe6bd738532885fa75e43eb59a) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(workflows): request a reviewer on bot PRs [02bfacc](https://github.com/homelab-alpha/kairos/commit/02bfacc7c0e18c3d1ea978a94c12f09e2e3b5e13) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(github): sync Hugo and Dart Sass rules [44598b7](https://github.com/homelab-alpha/kairos/commit/44598b7dbfd9a0e0a53731bbba460198b05ec2b9) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(github): sync runners, Renovate, and linters [d4c42ac](https://github.com/homelab-alpha/kairos/commit/d4c42ac64f46746b330837e4286bdd3300ebe06c) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(workflows): run workflows for bots [0b18235](https://github.com/homelab-alpha/kairos/commit/0b182357f9a3bcab60608d77c1e723a1e1020805) by [@homelab-alpha](https://github.com/homelab-alpha)
- ci(workflows): allow BlueOak-1.0.0 license [3fcf5c2](https://github.com/homelab-alpha/kairos/commit/3fcf5c26da87db241c7108720c72d94dfa011efd) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(labels): add dependency update labels [6bf7e72](https://github.com/homelab-alpha/kairos/commit/6bf7e728f753f8b64a81274c4107289406db5448) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): remove default assignees [d5acd48](https://github.com/homelab-alpha/kairos/commit/d5acd48c103f3a61f0a5fa3874cc49f826c9abe6) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): group and automerge updates [fcea743](https://github.com/homelab-alpha/kairos/commit/fcea7434611ff433b6bed78011771624cc37068f) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(roadmap): update status and milestones [65b7420](https://github.com/homelab-alpha/kairos/commit/65b7420da18811c02e64790a049fc6399367b8f1) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(sync): sync shared files [c11e856](https://github.com/homelab-alpha/kairos/commit/c11e85611328e2267df93a4284da06300980a178) by [@homelab-alpha](https://github.com/homelab-alpha)
- test(smoke): fix the clock in the summary test [9719c2d](https://github.com/homelab-alpha/kairos/commit/9719c2d63fb7aada2ea2b72fa80fae43ecda4cb2) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: add AI contribution policy [99f333f](https://github.com/homelab-alpha/kairos/commit/99f333f7340309002503951f58f0bddb3fc505d8) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): link AI contribution policy [246abda](https://github.com/homelab-alpha/kairos/commit/246abdac6368286e2d5e447665348cef409740f6) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore: sync files with the shared standard [f0c1827](https://github.com/homelab-alpha/kairos/commit/f0c1827b4c2678a3f23e3fd6622ea6ec72c7b5dd) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(workflows): allow the PSF-2.0 license [e8b9d61](https://github.com/homelab-alpha/kairos/commit/e8b9d61895909640e78f68813badba7a7b1e53a7) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(workflows): allow more MIT-like licenses [b3f611f](https://github.com/homelab-alpha/kairos/commit/b3f611f6f9cc4a75ec57fe5cc2c73d2a984d6e02) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): group npm updates in one pr [0eee888](https://github.com/homelab-alpha/kairos/commit/0eee888158982fd80259132c05622c251f5b9c7a) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(renovate): group docker compose images [814d84e](https://github.com/homelab-alpha/kairos/commit/814d84e6b6bd55fa0a676418c17c5fd7644dc79f) by [@homelab-alpha](https://github.com/homelab-alpha)
- chore(labels): add renovate dependency labels [4e04705](https://github.com/homelab-alpha/kairos/commit/4e047050648e8b9483ec60080b3edd862a5af224) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: add conventional commits cheatsheet [065d78b](https://github.com/homelab-alpha/kairos/commit/065d78b9f9cf4e718aa25a0989d8343eaddf67c0) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): sync the status with project status [91ebcb5](https://github.com/homelab-alpha/kairos/commit/91ebcb565cbdf2f3f233d312cc306e7cd35e7040) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs(readme): add values to badge alt text [8685f77](https://github.com/homelab-alpha/kairos/commit/8685f77bcff0687cca44648f6a13bbe60aa7cfc3) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: add accessibility statement [7283a3f](https://github.com/homelab-alpha/kairos/commit/7283a3f24277ca30716a5995f76057447904151f) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: link the accessibility statement [26d452c](https://github.com/homelab-alpha/kairos/commit/26d452cbbc32ebffec7e92890e95160d3ac270d2) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: document NO_COLOR support [9c906e1](https://github.com/homelab-alpha/kairos/commit/9c906e177a6e7b738bd3c08c25349f438360b972) by [@homelab-alpha](https://github.com/homelab-alpha)
- docs: update the accessibility statement [623552c](https://github.com/homelab-alpha/kairos/commit/623552c382edf52f4a3e867fd0da738a92b6c7cc) by [@homelab-alpha](https://github.com/homelab-alpha)

### Fixed

- fix(workflow): do not draft Renovate PRs [0c9a9ad](https://github.com/homelab-alpha/kairos/commit/0c9a9ade53600da8ac7e53940aace805a4326161) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(renovate): remove invalid security rule that disabled grouping [d008379](https://github.com/homelab-alpha/kairos/commit/d008379269e9b1125c982ae3d7bbf6eeaff4e239) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(renovate): label all updates in a group [37c27d8](https://github.com/homelab-alpha/kairos/commit/37c27d8b02de2aaeac293e52db91709ec4dac5d7) by [@homelab-alpha](https://github.com/homelab-alpha)
- fix(card): fix four accessibility findings [9b0f300](https://github.com/homelab-alpha/kairos/commit/9b0f3001b0e20a3efeba09abe60fd4bf2436e9b2) by [@homelab-alpha](https://github.com/homelab-alpha)

### Security

- Override the transitive dev dependencies `glob` (14.0.3) and `minimatch`
  (11.0.3) to fix Dependabot alerts, which textlint pulls in.

## [0.1.0] - 2026-10-27

### Added

- Add Kairos, a Home Assistant Lovelace card for day-ahead electricity prices.
  It reads the Nord Pool integration (Netherlands, 15-minute prices) and is
  installed by hand.
- Add the price, heatmap, and breakdown views with bar and line charts.
- Add the ranges week, month, year, quarter, and custom periods, with a
  resolution per range and week numbers.
- Add zoom with separate options for desktop and touch, and for the buttons.
- Add the cheapest summary with a countdown in the heatmap view.
- Add display modes for desktop and laptop, tablet and smartphone, and kiosk,
  and a compact layout below 720 px.
- Add the visual editor with grouped sections, validation, and English and Dutch
  translations.
- Add the `source` option (`custom`, `nord_pool`, or `entsoe`) for the header.
  The default header shows the Kairos logo and the title `Kairos`.
- Add an experimental edit button and an experimental dashboard resource button
  (Check, Update, Reload).
- Add the Kairos brand: the name, the slogan `Charge at the right moment.`, and
  the logo, app icons, and favicon as SVG files in `assets/branding/`, with a brand
  guide.
