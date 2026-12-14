# Architecture

How the card works. Names are the ones used in the code.

## Overview

The card defines two custom elements: `kairos-card` and `kairos-card-editor`.
Both render into a Shadow DOM. The chart is hand-written SVG. There are no
runtime dependencies.

## Source and build

- The source is in `src/`: plain scripts without `import` or `export` that share
  one scope. `.github/scripts/build.py` joins them in the order of
  `src/build_order.txt` into `dist/kairos_card.js`, the file that Home Assistant
  loads. Each part starts with a comment `// --- src/<path> ---`, so a line in
  the built file leads back to its source file.
- Load order: `core/` (version, constants, helpers), `api/resources.js`,
  `core/shared.js`, `i18n/<language>/card.js` and `i18n/card.js`, `assets/`,
  `core/helpers.js`, `styles/card_css.js`, `card/` with `card/assemble.js`, the
  editor texts, `editor/` with `editor/assemble.js`, and `register.js` last. A
  file may use a name of a later file inside a function, but not while it is
  loaded.
- `KairosCard` is defined in `card/kairos_card.js` (constructor, card API,
  timers, shell). Its other methods are in mixin classes, one per topic:
  `format`, `settings`, `update`, `controls`, `dates`, `api/history`, `ranges`,
  `calendar`, `model`, `render`, `chart`, `selection`, `input`, and `zoom`.
  `card/assemble.js` copies them onto `KairosCard.prototype` with `kairosMix`
  (`core/helpers.js`), which throws when a name already exists.
- `KairosCardEditor` is split the same way: `editor/kairos_card_editor.js`,
  `form_build.js`, `form_sync.js`, and `resource_update.js`, added in
  `editor/assemble.js`.
- Texts: `KAIROS_I18N` (card) and `KAIROS_ED` (editor) are put together from
  `src/i18n/en/` and `src/i18n/nl/`.

## Data

- The price sensor provides the attributes `today` and `tomorrow` as lists of
  `{start, end, energy_price}` (15-minute slots, EUR/kWh).
- The history sensor provides past days and ranges through recorder statistics
  (`recorder/statistics_during_period`) and the history WebSocket
  (`history/history_during_period`). Data older than the quarter-hour history
  window is hourly.

## State and ranges

- `_eff()` returns the effective view state: style, view, period, heat, vat,
  day, and range.
- `_rangeSpec(key, off)` returns `{key, kind, res, start, end}` for a range:
  kind is hours, days, or months; res is hour, day, week, or month.
- The custom range key is `custom`, with `_ui.custom = {from, to}`.
- `_periodChoices(range)` and `_rangeRes(key)` define the resolution options and
  defaults. The start day of the configuration uses the configured `period` when
  it applies.
- `_ui` holds what the user changed at runtime (`res`, `period`, `day`, `range`,
  `view`); the configuration holds the defaults.
- Day keys are `today`, `yesterday`, `tomorrow`, or `YYYY-MM-DD`. Always
  normalize through `_key(_dayParts(x))` before comparing.
- Weeks start on Monday (`_weekStart`, `_weekNo`, `_bucketEnd`).

## Calendar

Two taps select a period (`_calAnchor`, `_pickCalDay`). The selected custom
period is tinted with the `.inr` class. `_pickRange` resets `res` and `period`.

## Zoom

`this._zoom = {a, b}` holds the visible fractions of the full time span and is
reset when the signature (`_zoomSig`) changes. `_chart` computes the visible
window, a clip path `#kairos-view`, and `inView()`. `_redrawChart` redraws the
SVG in place. Gestures: wheel, ctrl+wheel and trackpad pinch, sideways scroll,
mouse drag, keys `+ - 0`, touch double tap, and two-finger pan. The primary
pointer is detected with `matchMedia("(pointer:coarse)")` in `_coarse()`.

## Layout

`_measure()` picks the display mode from the host width: compact below 720 px,
otherwise regular. On a card marked as kiosk (the `kiosk` option), `auto` goes
on to large above 1024 px and kiosk above 1600 px. The controls are
`.bar > .dgrp (calendar button, stepper) + .tools (view, period, chart type)`.

## Editor

`KAIROS_FORM` defines the sections and rows (`seg`, `select`, `num`, `bool`,
`text`, `list`, `entity`, `bands`, with `dep` for dependent rows). `KAIROS_ED`
provides the text in English and Dutch: labels, hints, option names, section
titles, and buttons and messages. The editor builds its rows again when Home
Assistant reports another language. `_sync()` writes the values into the
controls; `_syncPeriod()` shows only the periods that apply to the start day.
Units in number rows sit in a fixed-width column so the inputs align.
