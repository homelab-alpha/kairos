# Decisions

Newest first. Add a dated entry for every decision that is not obvious from the
code. The sections under "Foundations" describe how the project works today.

## 2026-12-26: The smoke test may use npx

- The workflow policy does not allow `npx`. `smoke_test.yml` needs it to install
  the Chromium that belongs to the locked version of `playwright-core`, so it is
  an approved exception in `README.md`.
- `--no-install` makes `npx` use only the package from `package-lock.json`; it
  downloads no other package.

## 2026-12-22: Renovate waits for the release age and installs twice

- `internalChecksFilter` is `strict`: Renovate proposes the newest version that
  is at least 3 days old and opens no pull request before that. This replaces
  `none` of 2026-11-17. With `none`, Renovate proposed younger releases while it
  asked npm for older ones only, so the first lockfile update failed. Security
  updates do not wait.
- `postUpdateOptions` has `npmInstallTwice`: a Renovate pull request missed
  packages of the npm `overrides` in `package-lock.json`, and `npm ci` failed. A
  second `npm install` completed the lockfile.

## 2026-12-15: ENTSO-E is out of scope

- Kairos does not read data from the ENTSO-E Transparency Platform. It is
  removed from the roadmap and listed under Out of Scope.
- Reasons: every user needs a personal API token, requested by email. Day-ahead
  prices (article 12.1.D) are not on the list of data available for free re-use,
  so Kairos may not host, cache, or share them. A token in the card
  configuration is visible to every dashboard user. Reading the data safely
  needs a Home Assistant integration, and this project does not build or
  maintain one.
- The `entsoe` source, its title, and its mark are removed from the card. A
  configuration with `source: entsoe` is no longer valid.

## 2026-12-14: Brand images in brand/

- `brand/` in the root holds the brand images in the format of Home Assistant
  2026.3 and later: `icon.png` (256×256), `logo.png` (shortest side 256 px),
  their `@2x` versions, and `dark_` versions. They are rendered from the SVG
  files in `.github/branding/`, trimmed, with a transparent background.
- The Marketplace does not show them yet: it shows brand images only for
  integrations, and the category icon for a dashboard card. Issue
  home-assistant/core#193324 asks for icons for dashboard cards. The folder is
  there for when that is added, and is a test of whether the Marketplace already
  picks it up. It does not affect `dist/` or the installation.
- The `@2x` filenames break the lowercase-with-underscores rule, because Home
  Assistant requires those names.

## 2026-12-14: Only releases are offered

- `hacs.json` sets `hide_default_branch` to `true`. The Marketplace and HACS
  then offer only releases, not a download of `main`. `main` can hold changes
  that are not released yet, and its `KAIROS_VERSION` does not always match a
  release.

## 2026-12-14: Source in src/, one built file in dist/

- The card is split into source files in `src/` to keep 6,700+ lines
  maintainable. `.github/scripts/build.py` (Python standard library only) joins
  them in the order of `src/build_order.txt` into `dist/kairos_card.js`, the one
  file that Home Assistant loads. There is no bundler: no new npm dependency,
  and the output is the source code itself, readable.
- The source files are plain scripts without `import` or `export` and share one
  scope. The class `KairosCard` is split with mixins
  (`Object.assign(KairosCard.prototype, ...)`).
- `dist/kairos_card.js` is committed. The tag of a release then holds a working
  file, the Marketplace finds it in `dist/`, a branch can be tested without a
  build, and a release does not depend on an upload. The lint check of a pull
  request fails when `dist/` does not match `src/`.
- The work for v0.4.0 happens on the integration branch
  `dev/v0.4.0/split-source`, with one pull request per step.

## 2026-12-14: Kairos is for the Netherlands

- `hacs.json` sets `country` to `NL`. Kairos stays a card for the Netherlands,
  also when ENTSO-E is added. The Marketplace and HACS use the country to filter
  by the country of the user, so users in other countries do not see the card in
  the catalog.

## 2026-12-14: Hide the Dashboard resource button for the Marketplace

- For a card that the Marketplace manages, the Dashboard resource button is
  hidden instead of disabled: a disabled Check button looked broken. The row
  keeps its title and the note "Installed through the Marketplace, which updates
  this card."
- The button stays hidden until the first check knows how the card was
  installed, so it does not show for a moment on a Marketplace install. An error
  in the check shows the button, so the user can try again.

## 2026-12-13: No release asset for now

- The Release Manager does not attach `kairos_card.js` to a release. Without an
  asset, the Marketplace installs the file from the repository at the tag of the
  release, and that tag is on the release commit, which already has the right
  `KAIROS_VERSION`.
- An asset would make a manual download easier and would keep the Marketplace
  working if the file moves (for example to `dist/`). This is to be looked at
  again later; it is in the backlog of `ROADMAP.md`.

## 2026-12-13: The Dashboard resource button and the Marketplace

- The button finds the resource by its filename, `kairos_card.js`, in any
  folder, and reads the file at that path. A card installed by hand in another
  folder than `/local/` now works as well.
- A resource under `/local/community/` or `/hacsfiles/` belongs to the
  Marketplace (or HACS), which installs the card there and updates the resource
  itself. The button is then off and says so; the file is not fetched and the
  resource is not changed.
- The path comes from the resource list, not from `import.meta.url`: the smoke
  test loads the card as a classic script, where `import.meta` is a syntax
  error.

## 2026-12-13: `hacs.json` and the minimum Home Assistant version

- `hacs.json` sets `filename` to `kairos_card.js`. Without it, the Marketplace
  and HACS look for `kairos.js`, named after the repository, and the validation
  fails on the repository structure.
- The minimum Home Assistant version is 2026.12.2, the critical security update
  of 2026-12-10. The Marketplace does not offer the card to an older version.
  The update is not about the card itself; the card asks for a safe version of
  Home Assistant.
- `render_readme` is `true` for HACS installs that still read it. The
  Marketplace ignores keys it does not know, so it changes nothing there.
- `content_in_root` is not set. The Marketplace then uses a release asset named
  `kairos_card.js` when a release has one, and the file in the root otherwise.

## 2026-12-13: Home Assistant Marketplace support on an integration branch

- The work for the Home Assistant Marketplace (v0.3.0) happens on the
  integration branch `dev/v0.3.0/marketplace-support`. Each step is a pull
  request into that branch from a branch named `dev/v0.3.0/marketplace-<topic>`.
  When everything is done and tested, the integration branch goes to `main` in
  one pull request.
- The pull request checks (lint, smoke test, CodeQL, dependency review) also run
  for pull requests into `dev/**`, so every step is checked. The lint step
  compares against the base branch of the pull request instead of `main`.
- `hacs/action` is an approved exception to the GitHub Actions policy,
  documented in `README.md`. The HACS catalog, which feeds the Marketplace,
  requires a passing run of it. It is pinned to a commit of its `main` branch:
  HACS recommends `main`, and its last tag (22.5.0) is from 2022.

## 2026-12-01: The Release Manager sets the card version

- For release type `release`, the Release Manager also sets `KAIROS_VERSION` in
  `kairos_card.js` to the release version, in the same commit as the changelog
  and the package version. The tag, `CHANGELOG.md`, `package.json`, and the card
  then always have the same version. A prerelease changes no file.
- This step exists only in this repository, so it is a deliberate difference
  from the `release_manager.yml` of the other repositories. The run stops when
  the file does not have exactly one `KAIROS_VERSION` line.

## 2026-12-01: Accessibility audit of the card (WCAG 2.2 AA)

- A check with the keyboard, focus, target sizes, contrast, color use, and the
  accessibility tree in Chromium led to these changes in 0.1.2: arrow keys in
  every radio group (one tab stop per group, in the card and the editor), zoom
  around the selected slot (a single-pointer way to move a zoomed chart), Escape
  hides a hover callout wherever the focus is, a legend for the breakdown
  layers, the tile group is named "Summary", and the badge background is 12%
  instead of 14% so its text reaches 4.5:1.
- The chart design stays: the veil over past slots and the default bar opacity
  of 75% keep past bars, and yellow and orange in the light heatmap, below 3:1
  (WCAG 1.4.11). The maintainer chose this after comparing three variants. The
  prices are also in the data table. `ACCESSIBILITY.md` lists it as a known
  limitation.
- The names of the day buttons in the date picker and of the `15 min` and `1 h`
  buttons contain the visible text in the same order, so they are kept.

## 2026-11-28: The release is tagged on the version commit

- The workflows are synced with the shared standard. For release type `release`,
  the Release Manager first makes the commit with `CHANGELOG.md` and the package
  version on `chore/changelog-<tag>`, and tags that commit. The tag and the
  release then have the new version. A pull request brings the commit to `main`.
- Release Manager and Update Changelog put a bare `@name` in a code span, so a
  title does not mention an account.

## 2026-11-17: Renovate groups npm updates and no longer automerges

- Renovate opened several npm pull requests and stepped through older releases
  (1.2.3, 1.2.4, and so on) before the newest one. The shared configuration now
  puts all non-major npm updates in one `npm (non-major)` pull request. Major
  updates stay separate.
- `internalChecksFilter` is `none`: Renovate opens the pull request for the
  newest version at once, and its check stays pending until the release is old
  enough. `minimumReleaseAge` is 3 days instead of 7, which still covers the
  72-hour window in which npm allows a package to be unpublished.
- Automerge is removed. A maintainer reviews and merges every update. This
  replaces the automerge rules of 2026-11-12.

## 2026-11-13: Workflows are checked by zizmor and managed in one place

- The workflows are synced with the shared standard. Super Linter now runs
  zizmor on `.github/workflows/` (configuration in
  `.github/linters/zizmor.yml`), so a workflow must pass it before it is merged.
  Values from `github` and `matrix` go through `env`, not into the script, and
  every job asks for its own permissions.
- `codeql.yml` follows the shared standard, with the language list of this card
  (`actions` and `javascript-typescript`).
- The Manage Workflows workflow (`manage_workflows.yml`) switches the other
  workflows on or off. It has one checkbox for each workflow in this repository,
  including `smoke_test.yml`.

## 2026-11-12: Renovate pull requests are not drafted

- Pull Request Automation (`pull_request.yml`) put every new pull request back
  to draft, including the ones of Renovate. A draft cannot automerge, so the
  automerge rules never applied.
- The draft step now skips new and reopened pull requests of `renovate[bot]`. It
  still runs when a maintainer asks for changes. The condition is on that step
  only; the other steps still run for Renovate.

## 2026-11-12: Renovate groups updates and automerges the small ones

- Renovate opened too many separate pull requests. The shared configuration now
  groups updates per ecosystem and update type, for example
  `github actions (minor)`. Major updates stay separate.
- Patch, pin, and digest updates of GitHub Actions, pre-commit hooks, and npm
  dev dependencies are grouped and automerged (squash) once the required checks
  pass. Minor, major, and security updates are never automerged.
- The `main` ruleset lets the Renovate app bypass it for pull requests only, and
  the repository allows auto-merge. `:rebaseStalePrs` is removed.

## 2026-10-31: Repository files move to `.github/`

- The repository tooling (`lint.sh`, `generate_badges.py`, `setup_gpg.sh`, and
  `verify_signatures.sh`), the brand files, and the code style guide moved from
  `scripts/`, `assets/branding/`, and `docs/` to `.github/scripts/`,
  `.github/branding/`, and `.github/docs/`, as in the other repositories. The
  root stays for the card (`kairos_card.js`), `docs/` (the project
  documentation), and `tests/`.
- `docs/` stays in the root on purpose: it holds the project memory (status,
  decisions, architecture, design guidelines), not only the style guide.
- The logo SVGs have a 20 px protective border and the README shows the logo at
  a fixed height of 100 px, so it looks the same in every repository.
- `badges.yml` runs only after Lint Repository and CodeQL ran and passed for the
  same commit. The comment in `kairos_card.js` that names the brand guide has
  the new path; `KAIROS_VERSION` is not raised, because the behavior is the
  same.
- `glob` and `minimatch` are overridden (exact versions) because `textlint`
  pulls in versions with Dependabot alerts and has no newer release.

## 2026-10-31: Smoke tests use a fixed clock

- The scroll test clicked a calendar day after today. The mock only has prices
  for today, so on the last day of a month no such day exists and the Smoke Test
  failed on every pull request (found on the Node.js update, #7).
- A smoke test that depends on the current date gets a fixed clock with the
  `now` option of `installMock`, so the result does not depend on the run date.

## 2026-10-27: Clean start and the first release

- Kairos starts in a clean repository with one commit that holds the code at
  version 0.1.0. The first release, `v0.1.0`, is a final release made with the
  Release Manager (bump `minor`, release type `final`).
- There is no `v0.0.0` tag. The Release Manager treats a missing tag as
  `v0.0.0`.
- Versions below 1.0.0 may change options and behavior without a migration path.
  Version 1.0.0 is the first stable release; contributions open then.
- The card is installed by hand. Home Assistant is building its own marketplace
  (HACS is becoming that marketplace), so the card moves there when it is ready.

## Foundations

### Card

- No runtime dependencies. Shadow DOM and hand-written SVG. The source is split
  in `src/` and joined into one file, `dist/kairos_card.js`, without a bundler
  (see 2026-12-14).
- No backward compatibility and no migration code before 1.0.0.
- Brand: the name **Kairos** (Greek καιρός, the right moment), the slogan
  "Charge at the right moment.", and a logo of a price line with quarter-hour
  steps and one highlighted dip. The style follows the Apple HIG. The logo text
  is converted to outlines (Inter, SIL Open Font License).
- The logo accent is teal (`#30B0C7` light, `#40CBE0` dark). The card uses blue
  (Now marker, links), purple (cheapest slots), and the green to red heat
  colors, so teal is never mistaken for a data color. Brand colors are for brand
  assets only; the card keeps its own tokens.
- The card type is `custom:kairos-card` and the file is `kairos_card.js` (in
  `dist/`). The resource path is `/local/kairos_card.js` for a card installed by
  hand, and `/local/community/kairos/kairos_card.js` for a card from the
  Marketplace. The code prefix is `KAIROS_`.
- The default header (`source: custom`) shows the Kairos logo on a neutral tile
  and the title `Kairos`. `title` and `icon` belong to the custom source and
  override them; the other sources show their own title and logo and ignore both
  options (the editor hides the rows).
- `source` (`custom`, `nord_pool`) picks the title and logo. The mark of Nord
  Pool is drawn as inline SVG. `KAIROS_SOURCES` is the place for source specific
  settings. When a source needs a username, password, or API key, list those
  fields there and show them in the editor for the selected source. Keys in a
  dashboard configuration are visible to everyone who can edit the dashboard, so
  prefer a Home Assistant secret or the integration itself.
- Display mode per device type: `display_mode_desktop` (mouse),
  `display_mode_touch` (tablet and smartphone), and `display_mode_kiosk`. The
  first two offer `auto`, `compact`, and `regular`; the kiosk offers all five
  modes. The browser cannot tell a wall display from a desktop, so a `kiosk`
  switch marks the card. Touch is found with `pointer: coarse`, so an iPad with
  a mouse may count as touch.
- `auto` reads the width of the card, not the screen: compact below 720 px, then
  regular. On a kiosk it goes on to `large` above 1024 px and `kiosk` above 1600
  px. This keeps the card readable in the narrow editor preview.
- `period` follows the start day: a day offers 15 min and hour, a week hour and
  day, a month day and week, a year week and month, a quarter day, week, and
  month. Calendar periods are chosen with two taps.
- Zoom is off by default. Desktop and touch gestures and the buttons are four
  separate options. On touch only a reset button is shown, and only while
  zoomed. The zoom buttons sit inside the chart at the top right and have no
  backdrop blur (it left white artifacts on iOS).
- The cheapest summary (heatmap view) replaces a list of cheapest windows. The
  selection readout below the chart is removed; the callout shows the selected
  slot and its breakdown. The chart keeps a fixed height per display mode.
- The min/max labels show only the price, with one decimal in ct units (or the
  `decimals` option).
- Price defaults are neutral: `energy_tax` and `fixed_price` are `0` and
  `fixed_label` is empty, so a new install shows the market price plus VAT. An
  empty `fixed_label` shows the translated name of the energy company. VAT is on
  at 21 percent, because the only source is Dutch.
- The card reads no `yesterday` attribute. Yesterday and older days come only
  from the recorder history of `history_entity`.
- `chart_style` (`auto`, `bars`, `line`) is the only chart option; it defaults
  to `bars`. `chart_type` stays as the name of the on-screen control and the
  internal state.
- On the day the clock goes back, the repeated hour is written `02A` (summer
  time) and `02B` (winter time), like the power market. The mark comes from the
  clock itself, so the card needs no list of DST dates.
- The visual editor has English and Dutch text next to the card text. It follows
  the language of Home Assistant and falls back to English. A smoke test checks
  that both languages have the same keys and that every row has a text.
- Every translation placed in HTML goes through `_th`, the escaped version of
  `_t`. `_t` stays unescaped because its result is also used as plain text.
  `fixed_label`, `unit`, and `currency` are validated as text in `setConfig`.
- The card has no line over 120 characters. Long HTML and SVG strings are split
  into `+` concatenations at tag or attribute boundaries.

### Experimental options

- All experimental options sit in an `Experimental` section at the end of the
  visual editor, so they are easy to find and to remove. They use internal Home
  Assistant behavior that can change.
- Edit button (`edit_button`, off by default; icon `edit_button_icon`) and edit
  link (`edit_link`, an `Edit` text link in the footer, in the accent color).
  Home Assistant has no public API for opening a card editor, so the first press
  turns on the dashboard edit mode with `?edit=1`, waits up to five seconds for
  the card path, and fires `ll-edit-card` once. Only administrators see them.
- Dashboard resource button (Check, Update, Reload): one smart button that shows
  the next step. Check reads the version from the file on the server (fetched
  without cache) and compares it with the resource URL. The path comes from the
  resource that ends with `/kairos_card.js`. Update sets the resource to
  `<path>?v=<version>` with the admin WebSocket commands `lovelace/resources`
  and `lovelace/resources/update`; it does not create a resource and does not
  work with YAML mode. Reload saves or cancels the card dialog, presses Done in
  the dashboard toolbar, removes `?edit=1`, and reloads; if the dialog does not
  close, the page is not reloaded, so no changes are lost. A `sessionStorage`
  flag makes the new page press Done again while `?edit=1` is in the address.
  The `update_menu` option (off by default) shows the same row in an `Update`
  section at the top of the editor.

### Versioning and releases

- On a `dev/v<major>.<minor>.<patch>/...` branch `KAIROS_VERSION` has a fourth
  number (`0.2.5.0`, `0.2.5.1`, ...) that goes up with every update. It makes
  every test build recognizable and busts the browser cache without using up the
  real version. Before the merge the version is set to the final three-number
  version, and only that version reaches `main`.
- Branches for a planned version are `dev/v<major>.<minor>.<patch>/<topic>`, for
  the maintainer only. All other branches use `type/short-description`.
  Wildcards such as `v0.2.*` are never used in a branch name.
- Every pull request description is built from
  `.github/pull_request_template.md`.
- The Release Manager checks before it starts that the tag does not exist and
  that no changelog pull request is open. It resets a leftover changelog branch.
  The changelog pull request does not block the release: when it fails, the
  release is still published and the job summary says what to check. The
  repository setting that lets GitHub Actions create pull requests must be on;
  the error message and `docs/development.md` name it.
- The changelog follows Keep a Changelog. The text in `[Unreleased]` moves to a
  `## [version] - date` section and becomes the release notes, and an empty
  `[Unreleased]` stays on top. The commit list is only the fallback.
- Workflows read `inputs.*` through job-level variables (`env`), not straight
  into `run:` scripts.

### Linting and tests

- Pull requests run `npm run lint` (`.github/scripts/lint.sh`): Prettier,
  textlint terminology, and merge conflict markers, on the files changed in the
  pull request, with the configuration of Super Linter (`.prettierrc`,
  `.prettierignore`, `.github/linters/.textlintrc`). It also checks `npm audit`
  (high and critical) and the registry signatures. `npm run lint:fix` repairs
  simple problems; check `git diff` afterwards, because textlint rewrites words.
- Super Linter runs only on pushes to `main` and by hand. It adds actionlint,
  Gitleaks, Checkov, and the others, so a workflow error or a secret is found
  after the merge. Run it locally before a pull request that changes a workflow.
- CI fixes nothing: a commit pushed by a workflow does not start the required
  checks again and cannot be pushed to a fork.
- `CONTRIBUTORS.md` is generated and is in `.prettierignore`. ESLint is not set
  up.
- The smoke test runs on a pull request only when the card, `tests/`,
  `package.json`, `package-lock.json`, or `smoke_test.yml` changed. The workflow
  still starts on every pull request and the job reports success when it skips
  the slow steps, because a `paths` filter would leave the required check
  waiting forever.
- Which real devices and browsers the maintainer tested on is asked as one
  multiple-choice call (Desktop, Laptop, Tablet, Smartphone, Ultra wide monitor
  (kiosk); Brave, Safari, Firefox). Only ticked items on real devices are
  recorded as verified in `docs/project_status.md`.

### Dependencies

- Node.js 26 LTS (`engines` is `^26.15.1`, and CI reads it). Renovate keeps
  Node.js on major version 26.
- `ignore-scripts=true` in `.npmrc`, and CI uses `npm ci --ignore-scripts`. All
  dependencies are exact. Renovate pins npm ranges and waits 7 days
  (`minimumReleaseAge`) before a non-security update; security updates skip the
  wait.

### Repository

- The repository is public. Files are written as public: no personal data,
  credentials, or private entity names.
- The author and owner name is Homelab-Alpha, and the license is Apache-2.0. The
  public contact address is the one already used in the other public
  repositories of the maintainer.
- The shared repository rules apply: Conventional Commits, branches with pull
  requests, `[Unreleased]` in the changelog, releases through the release
  workflow.
- Contributions are not accepted until release v1.0.0 is published; from then on
  they are very welcome.
- `docs/design_guidelines.md` is the fixed design standard. Every UI change
  follows it, and a changed rule is updated there in the same pull request.
- Project state and rules live in the repository (`CLAUDE.md`, `docs/`) so work
  can continue on any computer.
- Security settings: Dependabot alerts, malware alerts, and security updates on;
  version updates stay with Renovate. Ruleset for `main`: pull request required
  (0 approvals, squash only), required checks `GitGuardian Security Checks`,
  `Run Browser Smoke Test`, and `Perform npm Linting`, signed commits, no force
  pushes, no deletion; repository admins, Renovate, and Dependabot may bypass
  it. "Require branches to be up to date" is off. Actions use an allow list
  (`actions/*`, `github/codeql-action/*`, `super-linter/super-linter@*`,
  `super-linter/super-linter/*`, `eps1lon/actions-label-merge-conflict@*`,
  `hacs/action@*`) with pinning to a full-length commit SHA, read-only workflow
  permissions, and only squash merging.
- Workflows run on `ubuntu-26.04` instead of `ubuntu-latest`, and the pre-commit
  hooks are pinned to a commit SHA with a `# frozen:` comment. Renovate groups
  updates by kind, with all non-major npm updates in one pull request, and never
  automerges. A maintainer reviews every update.
