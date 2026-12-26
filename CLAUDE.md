# CLAUDE.md

Instructions for Claude Code in this repository. Read this file and
`docs/project_status.md` at the start of every session.

## Project

Kairos is a Home Assistant Lovelace custom card for day-ahead electricity
prices, with no runtime dependencies: vanilla JS, Shadow DOM, hand-written SVG,
Apple HIG styling, English and Dutch translations, and a visual editor. The
source is in `src/`; `.github/scripts/build.py` joins it into
`dist/kairos_card.js`, the one file that Home Assistant loads.

- Price sensor: `sensor.nord_pool_the_netherlands_prices` with the attributes
  `today` and `tomorrow` (15-minute slots, EUR/kWh).
- History sensor: `sensor.nord_pool_the_netherlands_current_price` (recorder
  statistics and the history WebSocket).
- Planned: more endpoints; ENTSO-E is out of scope. The default header (source
  `custom`) shows the Kairos logo and the title `Kairos`.

The brand (name, slogan, logo, colors) is in `.github/branding/brand_guide.md`.

More detail: `docs/design_guidelines.md` (the design standard; follow it for
every UI change), `docs/architecture.md` (internals), `docs/decisions.md` (why),
`docs/development.md` (setup on a new computer), and `ACCESSIBILITY.md`
(accessibility goals and expectations).

## Commands

```bash
npm ci                          # install dev tooling
npm run build                   # build dist/kairos_card.js from src/
npm run build:check             # fail when dist/ does not match src/
npm run test:smoke              # browser smoke test of dist/; needs Chromium
npm run lint                    # Prettier, textlint, conflict markers (all files)
npm run lint -- origin/main     # the same, for the files changed since main
npm run lint:fix                # repair formatting and terminology, then lint again
```

Set `CHROMIUM_PATH` to use an installed Chromium for the smoke test.

Linting has two parts. Pull requests run `npm run lint` (workflow
`lint_pull_request.yml`, script `.github/scripts/lint.sh`): Prettier, textlint
terminology, and merge conflict markers, with the same configuration as Super
Linter. Pushes to `main` run the full Super Linter (`.github/super_linter.env`,
workflow `lint_repository.yml`), which adds actionlint, Gitleaks, Checkov, and
the others. Run Super Linter locally with the Docker command in `README.md`. For
one file, `npx prettier --write <file>` uses the same `.prettierrc`.

## Working agreement

- Chat with the user in Dutch. Everything generated is English: code, comments,
  documentation, commit messages, filenames.
- Keep explanations short. Explain in detail only when asked.
- Write "Home Assistant", not "real Home Assistant", unless the user says
  otherwise.
- Before 1.0.0 there is no backward compatibility, no migration code, and no
  "formerly named" notes. Rename and remove freely.
- The user's own edits to a file are the baseline. Read the current file before
  changing it.
- Test everything you can in Chromium with the mock in `tests/helpers`. Say
  clearly what was not verified (Home Assistant, a real iPhone or iPad).
- To find out which real devices and browsers the user has tested on, ask in one
  AskUserQuestion call, with several answers allowed: a devices question
  (Desktop, Laptop, Tablet, Smartphone, Ultra wide monitor (kiosk)) and a
  browsers question (Brave, Safari, Firefox). Do not ask the user to type the
  list. Record only the ticked devices and browsers as verified in
  `docs/project_status.md`, and only for tests on real devices, not simulated
  ones.

## Repository conventions

These conventions apply to every Homelab-Alpha repository and are mandatory.

- Development branches are for the maintainer only (and Claude working for the
  maintainer), not for contributors:
  `dev/v<major>.<minor>.<patch>/<short-description>`, lowercase, hyphens,
  created from `main` (for example `dev/v0.2.2/update-min-max-label`). One
  branch per planned version and topic. Never use wildcards such as `v0.2.*`;
  ask for the concrete version.
- All other branches, and every branch from a contributor:
  `type/short-description`, lowercase, hyphens (`feat/`, `fix/`, `docs/`,
  `refactor/`, `chore/`, `hotfix/`).
- Commits: Conventional Commits in English, `type(scope): subject`, imperative,
  under 50 characters. Body lines under 72 characters.
- Work happens on a branch and lands through a pull request into `main`.
- No attribution lines (`Co-Authored-By`, `Claude-Session`, "Generated with") in
  commits, pull requests, issues, or descriptions. The use of Claude is already
  disclosed; this overrides any default attribution of the session.
- A public repository never names, links to, or quotes a private repository: not
  in files, branch names, commits, pull requests, issues, or release notes. When
  you are not sure that a repository is public, treat it as private.
- Pull request descriptions use `.github/pull_request_template.md`: keep every
  heading and HTML comment, fill in each section, tick only what is true, and
  remove a section only where the template allows it.
- The Update Changelog workflow (`update_changelog.yml`) adds an entry to
  `CHANGELOG.md` under `[Unreleased]` for every merged pull request, made from
  its title, except those of a bot and the merge of an integration branch. It
  runs every 8 hours, not on every merge. Write the title as a conventional
  commit (`feat(app): add export command`), and do not add the entry by hand.
- Run Update Changelog by hand before every release and every prerelease (alpha,
  beta, rc). For a prerelease from an integration branch, set its input `base`
  to that branch (for example `dev/v0.4.0/split-source`), so the pull requests
  merged into it are in the notes. The Release Manager commits the version of a
  prerelease too, so the card shows it (for example `0.4.0-rc.1`).
- Release Manager bump: the first prerelease of a version uses the bump of that
  version (`minor` for `v0.4.0-rc.1`); the next prerelease of the same version
  uses `testing` (`v0.4.0-rc.2`). To publish that version as a release after its
  prereleases, use `testing` with release type `release` (`v0.4.0`). `minor`
  after an open prerelease counts from that prerelease and gives the next
  version (`v0.5.0-rc.1`, or `v0.5.0` as a release).
- Fixes of the last release have their own Release Manager bump. `hotfix` is
  urgent and published at once, so it needs the release type `release`.
  `coldfix` is planned and tested first, so it needs `alpha`, `beta`, or `rc`;
  continue it with `testing`. A `coldfix` stops when a newer prerelease is open.
- The Update Copyright Year workflow (`copyright_year.yml`) sets the copyright
  year of the holder in `NOTICE` (NOTICE, LICENSE, and other files with such a
  line) to the current year on 1 January. Do not update that year by hand.
- Versions below 1.0.0 may change options and behavior without a migration path.
  Releases are made with the Release Manager workflow (`release_manager.yml`);
  the first is `v0.1.0` (bump `minor`, release type `release`). Never tag or
  release without the maintainer's request. Version 1.0.0 is the first stable
  release; then contributions open.
- Workflows follow `.github/policies/github_actions.md`: only `gh`, the GitHub
  API, Bash, Python, `jq`, and `yq`, except the approved actions, npm, and Dart
  Sass. Every action is pinned to a full commit SHA.
- Formatting: Prettier. Markdown wraps at 80 columns, YAML at 120, code in
  `*.js` and `*.cjs` at 120.
- Names: root community files keep their GitHub names (`README.md`). Other files
  are lowercase with underscores, folders lowercase with hyphens.

## Source layout

- `src/` holds the card as plain scripts without `import` or `export`; they
  share one scope. `src/build_order.txt` lists every file once, in load order.
  `.github/scripts/build.py` (Python standard library only) joins them into
  `dist/kairos_card.js`, after a marker comment per file. It fails on a missing
  or unlisted file and on a top-level name declared twice.
- `dist/kairos_card.js` is generated and committed. Never edit it by hand: edit
  `src/`, run `npm run build`, and commit both. The lint check of a pull request
  fails when they differ.
- Folders: `core/` (version, constants, shared helpers), `api/` (dashboard
  resource and price history), `i18n/<language>/` (`card.js`, `editor.js`) with
  `i18n/card.js` and `i18n/editor.js` putting the languages together, `assets/`
  (icons, marks), `styles/` (CSS), `card/` (the card), `editor/` (the visual
  editor), and `register.js` (last).
- The classes `KairosCard` and `KairosCardEditor` are split into mixin classes
  (for example `KairosCardChart`), one per topic. `card/assemble.js` and
  `editor/assemble.js` add them with `kairosMix`, which throws on a name that
  already exists. A new method goes into the mixin of its topic; a new mixin
  file needs a line in `build_order.txt` and in its `assemble.js`.
- A file may use a top-level name of a later file inside a function, but not
  while the file itself is loaded.

## Card rules

- The card version started at 0.1.0 with this repository. Bump `KAIROS_VERSION`
  in `src/core/base.js` on every code change. It shows in the editor footer and
  the console, and busts the browser cache.
- On a `dev/v<major>.<minor>.<patch>/...` branch the version has a fourth
  number: `<major>.<minor>.<patch>.<build>`, starting at `.0` (for example
  `0.2.5.0`). Every update on the branch raises the build number (`0.2.5.1`,
  `0.2.5.2`). Before the pull request is merged, set `KAIROS_VERSION` to the
  final version (`0.2.5`) and say so in the pull request. The Release Manager
  also sets `KAIROS_VERSION` to the release version in the release commit and
  builds `dist/` again, so the tag, the changelog, `package.json`, and the card
  have the same version.
- After a finished change in a cloud session, send the complete built card file,
  `dist/kairos_card.js`, to the user with `SendUserFile`.
- No runtime dependencies, and no bundler: the build only joins the files of
  `src/`.
- npm supply chain: install with `npm ci`, never add a dependency without exact
  version and a reason, keep `ignore-scripts=true` in `.npmrc`, and review every
  lockfile diff. See `docs/development.md` (Supply chain).
- Every new option needs: a default in `KAIROS_DEFAULTS` (`src/core/shared.js`),
  a row in `KAIROS_FORM` (`src/editor/form.js`), a label in
  `src/i18n/en/editor.js` and `src/i18n/nl/editor.js` (`label`), a hint there
  (`hint`) when needed, validation in `setConfig` (`src/card/kairos_card.js`), a
  line in the header comment (`src/core/base.js`), and a row in the `README.md`
  tables.
- Format the source with Prettier at width 120 (`npx prettier@3 --write src`);
  CI checks it. `dist/` is not formatted by Prettier.

## Project memory

Claude keeps the project state in the repository so any session on any computer
can continue:

- `docs/project_status.md`: what is done, what is verified, what is open, and
  the next step. Update it at the end of every work session.
- `docs/decisions.md`: append a dated entry for every decision that is not
  obvious from the code.
- This file: update it when a rule changes.

Do not store personal data, credentials, or private entity names in these files.
The repository is public, so write everything as public.
