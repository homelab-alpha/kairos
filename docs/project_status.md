# Project Status

Last updated: 2026-12-24. Card version: 0.5.1.

## State

The card is feature complete for the Nord Pool Netherlands source. Versions
below 1.0.0 may change options and behavior without a migration path. This
repository starts with a clean history. The first release, `v0.1.0`, was
published on 2026-10-27 with the Release Manager. Release `v0.3.0` (2026-12-13)
is the first that installs through the Home Assistant Marketplace. Release
`v0.4.0` has the source in files. Release `v0.5.0` was published on 2026-12-15,
after the prerelease `v0.5.0-rc.1`. The latest release, `v0.5.1`, was published
on 2026-12-22.

Done:

- Price, heatmap, and breakdown views with bar and line charts.
- Ranges: week, month, year, quarter, and custom periods from the calendar, with
  per-range resolution (15 min, hour, day, week, month) and week numbers.
- Zoom with separate options for desktop and touch gestures and for the buttons.
- Visual editor with grouped sections, validation, an option to open all
  sections, and period options that follow the start day.
- Cheapest summary (heatmap view) with a countdown.
- Min/max labels show the price only, without the time.
- Display mode per device type: desktop/laptop, tablet/smartphone, and kiosk.
- Compact layout below 720 px, which is how the card looks in the Home Assistant
  card configuration dialog.
- Kairos brand: name, slogan, logo, icons, favicon, and brand guide in
  `.github/branding/`.
- Home Assistant Marketplace support (v0.3.0): `hacs.json` (minimum Home
  Assistant 2026.12.2), the HACS Validation workflow, the Dashboard resource
  button that is hidden for a Marketplace install, and the installation through
  the Marketplace in `README.md`.
- Source in files (v0.4.0, on the integration branch `dev/v0.4.0/split-source`):
  `src/` with core, api, i18n per language, assets, styles, the card and editor
  split into mixins, and `.github/scripts/build.py`, which builds the committed
  `dist/kairos_card.js`. CI checks that `dist/` matches `src/`; the Release
  Manager sets the version in `src/` and builds.
- ENTSO-E removed (v0.5.0): out of scope, and the `entsoe` header source is gone
  (see `docs/decisions.md`, 2026-12-15).

## Verified

- Chromium with a mocked Home Assistant (`npm run test:smoke` and manual
  scripts).
- DST days (92 slots on 2026-03-29, 100 slots on 2026-10-25) and the states
  `unavailable`, `unknown`, malformed rows, and missing tomorrow data, in the
  same mock.
- Real devices, reported by the maintainer (Home Assistant app = the official
  Home Assistant app). This check was made before the rename to Kairos, with the
  same code.

  | Device                             | Browsers and app                              |
  | :--------------------------------- | :-------------------------------------------- |
  | Desktop: Fedora                    | Brave, Firefox                                |
  | Laptop: MacBook Air M4             | Brave, Safari; Home Assistant app on macOS 27 |
  | Smartphone: iPhone 17 Pro Max      | Safari; Home Assistant app on iOS 27          |
  | Tablet: iPad Air (3rd generation)  | Safari; Home Assistant app on iPadOS 26       |
  | Kiosk: ultrawide monitor (34 inch) | Wall display reported OK                      |

  Checked: the 25-hour day of 2026-10-25 (bars, axis, min/max, cheapest
  summary), all history ranges including the recorder `week` statistics period,
  display modes (also on a real wall display and with the `kiosk` switch), touch
  gestures and zoom buttons on a real iPhone and iPad (also an iPad with a
  mouse), the countdown of the cheapest summary, light and dark mode with
  `prefers-reduced-motion`, the experimental edit button (sections view and
  other views), the dashboard resource button (Check, Update, Reload) with the
  `update_menu` option, and the edit link in the footer. Firefox was not part of
  the last check.

- The code of version 0.1.0 in Home Assistant (2026-10-27, reported by the
  maintainer), installed by hand with `/local/kairos_card.js` and
  `custom:kairos-card`: it works as expected. Devices: desktop, laptop, tablet,
  smartphone, and the ultrawide monitor (kiosk). Browsers: Brave, Safari, and
  Firefox, and the Home Assistant app.

- Page scroll over the breakdown tables no longer stalls (resize loop fixed;
  reproduced and checked with wheel events in Chromium).

- Version 0.1.1 (2026-11-27, reported by the maintainer): works as expected on
  real devices. Devices: desktop, laptop, tablet, smartphone, and the ultrawide
  monitor (kiosk). Browsers: Brave, Safari, and Firefox.

- The Release Manager in this repository (2026-10-27): a dry run passed, then
  the real run (bump `minor`, release type `final`) published `v0.1.0` as the
  latest release, with a verified tag and an announcement in GitHub Discussions.
  The changelog pull request was merged.

- The release of `v0.1.1` (2026-11-27): a dry run passed, then the real run
  (bump `patch`, release type `release`) published `v0.1.1` as the latest
  release, with an announcement in GitHub Discussions. The changelog pull
  request was merged.

- The release of `v0.2.0` (2026-12-01): a dry run passed, then the real run
  (bump `minor`, release type `release`) published `v0.2.0` as the latest
  release, with an announcement in GitHub Discussions. The tag points to the
  verified release commit, which sets `KAIROS_VERSION` to `0.2.0`. The release
  pull request was merged.

- The repository settings after the clean start (2026-10-27, checked by the
  maintainer and through the GitHub API): the `main` ruleset is active; squash
  merge is the only merge method; the Actions allow list, pinning to a full
  commit SHA, read-only workflow permissions, and pull requests created by
  Actions are set; secret scanning, push protection, Dependabot alerts, malware
  alerts, security updates, and private vulnerability reporting are on; code
  scanning (CodeQL) ran and has no alerts.

- The Smoke Test no longer depends on the run date (2026-10-31): the scroll test
  uses a fixed clock. It had failed on the last day of the month. Checked in
  Chromium, 165 checks pass.
- The Smoke Test no longer depends on the time of day (2026-11-13): the cheapest
  summary test uses a fixed clock. It had failed in the evening, when every
  cheap window of the mock had ended. Checked in Chromium, 165 checks pass.

- The accessibility fixes of 0.1.2.0 (2026-12-01) in Chromium with the mock:
  keyboard order and focus in the card, the date picker, and the editor; arrow
  keys in the radio groups; zoom around the selected slot; Escape and the hover
  callout; the breakdown legend; text contrast in light and dark; an axe-core
  scan of 38 states with no new findings. The smoke test passes.

- Version 0.1.2.0 (2026-12-01, reported by the maintainer): works as expected on
  real devices. Devices: desktop, laptop, tablet, smartphone, and the ultrawide
  monitor (kiosk). Browsers: Brave, Safari, and Firefox.

- Names, roles, and states of version 0.1.2 with VoiceOver on macOS (2026-12-01,
  reported by the maintainer): work as expected.

- Version 0.3.0 installed through the Home Assistant Marketplace (2026-12-13,
  reported by the maintainer): the repository was added by link, the Marketplace
  installed the card and added the dashboard resource, the card works, the
  editor shows v0.3.0, and the Dashboard resource button is off with the
  Marketplace note (in the Update section and under Experimental). Devices:
  desktop, laptop, tablet, and smartphone. Browsers: Brave, Safari, and Firefox.
- Version 0.3.1 updated through the Home Assistant Marketplace from 0.3.0
  (2026-12-14, reported by the maintainer): the editor shows v0.3.1, and the
  Dashboard resource row shows the Marketplace note without a button. Devices:
  desktop, laptop, tablet, and smartphone. Browsers: Brave, Safari, and Firefox.

- Version 0.4.0-rc.2 (source split into `src/`, built `dist/kairos_card.js`)
  installed through the Home Assistant Marketplace as a prerelease (2026-12-14,
  reported by the maintainer): the Marketplace finds the file in `dist/`, the
  card and the editor work, and the editor shows v0.4.0-rc.2. Devices: desktop,
  laptop, tablet, and smartphone. Browsers: Brave, Safari, and Firefox.
- `v0.5.0-rc.1` in Home Assistant, reported by the maintainer: the editor shows
  the version, and the source list has only Custom and Nord Pool. Devices:
  desktop, laptop, tablet, and smartphone. Browsers: Brave, Safari, and Firefox.
- Version 0.5.1 in Home Assistant (reported by the maintainer on 2026-12-24):
  works as expected. Devices: desktop, laptop, tablet, and smartphone. Browsers:
  Brave, Safari, and Firefox.
- The Release Manager on GitHub: a prerelease commits its version on
  `chore/prerelease-<tag>`, tags it, and deletes the branch; Update Changelog
  with `base` adds the pull requests of an integration branch.

## Not verified

- Version 0.1.1 was not tested with a screen reader or voice control.
- Version 0.1.2 was not tested with voice control or with screen readers other
  than VoiceOver on macOS.
- The cleanup made after the Home Assistant check (dead VAT switch code removed,
  seven long lines split, `kairos-card` named in the architecture notes) was
  checked with the smoke test and a comparison of the rendered HTML for 12
  configurations (identical), not in Home Assistant.
- The failure paths of the Release Manager (an existing tag, an open changelog
  pull request, a leftover branch, a failing pull request step) were tested with
  a stubbed `gh` only.
- The escaping of `@mentions` (2026-11-28) was not run on GitHub with a pull
  request title that has a mention.

## Open items

- Submit the repository to the HACS catalog (`hacs/default`), which feeds the
  Marketplace, with version 1.0.0 (see `ROADMAP.md`). The maintainer opens that
  pull request from a personal account. Until then, users add the repository by
  link.
- The README logo is hard to read in the Marketplace: it ignores the
  `prefers-color-scheme` source and shows the light logo on a dark background.
- `brand/` has the Home Assistant brand images. Check whether the Marketplace
  shows them for the card; it does not yet (home-assistant/core#193324).
- The release announcement that the Release Manager posts in GitHub Discussions
  does not follow `.github/DISCUSSION_TEMPLATE/announcements.yml` (fields and
  labels). The announcement of `v0.5.0` was posted by hand with the form.
- Decide later whether the Release Manager attaches `dist/kairos_card.js` as a
  release asset (see `docs/decisions.md`, 2026-12-13).

- Native Home Assistant sensor with the cheapest time blocks, for automations
  such as charging a home battery (see `ROADMAP.md` backlog). The card cannot do
  this itself: it only runs while a dashboard is open.
- Version 1.0.0 is the first stable release; contributions open then.

## Next step

Bring the Release Manager and Update Changelog changes to
`homelab-alpha/blueprint`. Then continue with additional endpoints. ENTSO-E is
out of scope (see `docs/decisions.md`, 2026-12-15).
