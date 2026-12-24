# Development

How to set up and continue on any computer, without a previous session.

## Set up

```bash
git clone https://github.com/homelab-alpha/kairos.git
cd kairos
npm ci
npx playwright-core install chromium
npm run test:smoke
```

Requirements: Git, Node.js 26 (LTS).

## Continue with Claude Code

1. Open the repository folder in Claude Code.
2. Claude reads `CLAUDE.md` automatically. Ask it to read
   `docs/project_status.md` and continue.
3. At the end of a session Claude updates `docs/project_status.md` and
   `docs/decisions.md`. Commit them with the work.

Shared permissions are in `.claude/settings.json`. Personal overrides go in
`.claude/settings.local.json`, which is ignored by Git.

## Work flow

1. Branch from `main`: `git switch -c feat/short-description`.
2. Change the card in `src/`. Bump `KAIROS_VERSION` in `src/core/base.js` (on a
   `dev/` branch the fourth number, for example `0.2.5.1`; the final version has
   three numbers). Run `npm run build` and commit `dist/kairos_card.js` with the
   change in `src/`.
3. Write the pull request title as a conventional commit. Update Changelog makes
   the `[Unreleased]` entry from it after the merge.
4. Run `npm run test:smoke` and Super Linter (see below).
5. Commit with a Conventional Commit message and open a pull request.

## Try the card in Home Assistant

Run `npm run build`, copy `dist/kairos_card.js` to `/config/www/`, and add the
resource `/local/kairos_card.js?v=<version>` as a JavaScript module. Change the
`v` parameter after each change, or the browser keeps the old file. The card is
installed by hand.

## Linting

Linting has two parts, to save Actions minutes.

- **Pull requests** to `main` or a `dev/**` branch run `npm run lint` against
  their base branch (workflow `lint_pull_request.yml`, script
  `.github/scripts/lint.sh`). It checks the changed files with Prettier (JS,
  JSON, Markdown, YAML), textlint terminology (`.github/linters/.textlintrc`),
  and merge conflict markers. Run `npm run lint` to check every file. It uses
  the same configuration as Super Linter, so the results match for these checks.
  Every problem is shown with its file and line, as an annotation on the pull
  request, and in the job summary. `npm run lint:fix` repairs formatting,
  wrapping, and the terminology that textlint can fix; check `git diff` before
  you commit.
- **Pushes to `main`** run the full Super Linter, configured in
  `.github/super_linter.env`. It adds actionlint, Gitleaks, Checkov, the ENV
  linter, and the others. A problem in a workflow file or a secret is only found
  there, after the merge, so run the Docker command below before a pull request
  that changes a workflow.

```bash
docker run --rm -e RUN_LOCAL=true -e USE_FIND_ALGORITHM=true \
  -e VALIDATE_ALL_CODEBASE=true --env-file .github/super_linter.env \
  -v "$PWD":/tmp/lint ghcr.io/super-linter/super-linter:v9.0.0
```

For one file, `npx prettier --write <file>` uses the same `.prettierrc`.

## Tests

`tests/helpers/mock_hass.cjs` mounts the card or the editor with a mocked Home
Assistant. `tests/smoke.cjs` uses it. Add a check for every fixed bug. Anything
that cannot be checked in Chromium (Home Assistant, real touch devices) goes in
the "Not verified" list of `docs/project_status.md`.

## Releases

Releases are made by hand with the Release Manager workflow (Actions, Release
Manager, Run workflow). Before the first run:

- Turn on **Allow GitHub Actions to create and approve pull requests** in
  Settings, Actions, General, Workflow permissions. It is off by default, and
  without it the workflow cannot open the changelog pull request.
- Check that `[Unreleased]` in `CHANGELOG.md` has the changes of the release.
  Update Changelog adds them every 8 hours. Start it by hand before every
  release and prerelease. For a prerelease from an integration branch, set its
  input `base` to that branch: it then reads the pull requests merged into that
  branch and writes to its `CHANGELOG.md`.

How it works:

1. Run it first with the simulation (dry run) on. It shows the version, the
   release notes, and the changelog without changing anything.
2. The workflow checks that the tag does not exist and that no changelog pull
   request is open.
3. It moves the text of `[Unreleased]` into a new `## [version] - date` section,
   keeps an empty `[Unreleased]` above it, and uses that text as the release
   notes. When `[Unreleased]` is empty, it uses the commit list instead.
4. For release type `release`, it makes one commit with the changelog, the
   package version, `KAIROS_VERSION` in `src/core/base.js`, and the built
   `dist/kairos_card.js` on `chore/changelog-<tag>`, and opens a pull request
   for it. A prerelease (`alpha`, `beta`, or `rc`) makes a commit with only the
   version files on the temporary branch `chore/prerelease-<tag>`, so the card
   shows the version of the prerelease (for example `0.4.0-rc.1`). The changelog
   does not change, and the branch is deleted after the release.
5. It publishes the release, tagged on that commit, and posts an announcement.
6. Merge the changelog pull request after the release is published.

If the changelog pull request cannot be created, the release is still published.
The changelog commit is on the branch `chore/changelog-<tag>`: open the pull
request from there. A branch left over from an earlier run is reset on the next
run.

## Supply chain

The dev tooling comes from npm, so the install is locked down:

- `.npmrc` turns off install scripts (`ignore-scripts=true`), so no dependency
  runs code when it is installed. None of the current packages needs one. CI
  also passes `--ignore-scripts` to `npm ci`, so a pull request cannot turn the
  scripts back on by changing `.npmrc`.
- Every dependency has an exact version in `package.json`, and
  `package-lock.json` holds the integrity hash of each package. Always install
  with `npm ci`, which fails when the lockfile and `package.json` disagree. Use
  `npm install` only to add or update a package, and review the lockfile diff.
- `engine-strict=true` and `engines` keep installs on Node.js 26.
- The pull request lint runs `npm audit --audit-level=high` and
  `npm audit signatures`, which checks the registry signatures.
- Renovate opens a pull request for a new release only when the release is 3
  days old, so a hijacked release is usually found and pulled first. Security
  updates are not delayed.
- Every workflow job gets only the permissions that it needs. The workflows do
  not keep credentials after checkout, and use actions pinned to a commit SHA.
- Browsers: Playwright downloads Chromium with
  `npx playwright-core install chromium`, from its own host. That is the only
  download outside npm.
