/**
 * Kairos
 *
 * Home Assistant custom card (Lovelace) that shows day-ahead electricity prices from a template sensor with the
 * attributes `today` and `tomorrow` (lists of { start, end, energy_price }). Yesterday and older come from the
 * recorder history of `history_entity`.
 *
 * Rendering: hand-written SVG inside a Shadow DOM. No runtime dependencies, no web fonts. `.github/scripts/build.py`
 * joins the files of `src/` into `dist/kairos_card.js`.
 * Layout: a ResizeObserver measures the host (display mode) and the chart cell (SVG pixel width); the host is also a
 * CSS size container (`container-type: inline-size`), and the fluid price size uses container units (`cqi`).
 *
 * APIs that need a fallback: ResizeObserver (window resize), `color-mix()` (flat colors), `backdrop-filter` (opaque
 * callout), `:dir(rtl)` (LTR thumb), `cqi` units (`clamp()` minimum), Pointer Events (required, widely supported).
 *
 * Configuration (all options are also available in the visual editor, in the same order):
 *   Entity
 *     entity, entities         Sensor entity id; `entities` is an optional fallback list (first usable entity wins).
 *     history_entity           Sensor with the bare price per slot (EUR/kWh); its long-term statistics give the
 *                              history for the calendar (days, months, years) and for past days in the chart.
 *     history_quarter_days     Days back (0-10) that show quarter-hour prices from the recorded states of the history
 *                              entity (needs the recorder to keep that many days); older days show hourly averages.
 *   Header
 *     source                   custom (default) | nord_pool. nord_pool shows its own title and logo.
 *     show_header, title, icon Card title ({day} placeholder, default `Kairos`) and an `ha-icon` (default the Kairos
 *                              logo; false for none). Only the custom source uses them; the other sources ignore
 *                              them. The editor hides them for those.
 *   Data and view
 *     day                      today | tomorrow | yesterday | week | month | year | q1 | q2 | q3 | q4 | YYYY-MM-DD.
 *     auto_advance_tomorrow    Switch to tomorrow automatically when its prices are published.
 *     view                     price | heatmap | breakdown.
 *     period                   Follows `day`: day 15min | hour; week hour | day; month day | week; year week | month;
 *                              quarter day | week | month.
 *     chart_style              auto | bars | line; auto picks by available width.
 *
 *   Prices and VAT
 *     vat, vat_rate, energy_tax, surcharge, fixed_price, fixed_label  Price build-up. Neutral by default: no energy
 *                              tax or surcharge, and no fixed rate (fixed_price 0 hides it).
 *   Units and formatting
 *     unit, decimals, currency, currency_display  `auto` | `ct/kWh` | `EUR/kWh` | `SEK/kWh`; rounding; symbol or code.
 *     time_format              auto (Home Assistant profile) | 12 | 24 hour clock.
 *     axis_am_pm, axis_minutes Time axis labels: with or without AM/PM, "02:00" or "02".
 *
 *   Highlights
 *     cheapest_quarters        Number of cheapest slots highlighted in the heatmap view.
 *     best_window_hours        Highlight the cheapest contiguous window of N hours (0 = off).
 *     price_bands              auto (percentiles), [low, high], or { low, high } in EUR/kWh as displayed.
 *
 *   Chart elements
 *     show_chart, show_hour_grid, show_now_marker, show_extremes, show_average_line, show_fixed_line,
 *     average_line_size,       small | medium (default) | large: stroke width of the average line and of the
 *     fixed_line_size          fixed rate line.
 *     heat_gradient            horizontal (default: one color gradient over the chart height) | vertical (one solid
 *                              color per bar, by its price).
 *     zoom_desktop             Zoom the time axis on desktop and laptop: wheel over the chart, drag, keys, buttons.
 *     zoom_touch               Zoom the time axis on iPhone and iPad: double tap, two-finger pan, buttons.
 *     zoom_buttons_desktop     Show the -, +, and reset buttons on desktop and laptop (true by default).
 *     zoom_buttons_touch       Show the reset button while zoomed on iPhone and iPad (true by default).
 *
 *   Summary sections
 *     show_stats, show_legend  Tiles; the breakdown legend and the cheapest summary (total time, average, windows).
 *
 *   Controls
 *     show_controls, show_day_button, show_period_button, show_chart_type_button, show_price_button,
 *     show_heatmap_button, show_breakdown_button, show_cheapest_stepper
 *
 *   Opacity (0..100)
 *     price_bar_opacity, price_line_opacity, heatmap_bar_opacity, heatmap_line_opacity,
 *     breakdown_bar_opacity, breakdown_line_opacity
 *
 *   Appearance
 *     color_scheme (auto | light | dark), pixel_shift,
 *     display_mode_desktop     Display mode on desktop and laptop: auto | compact | regular. Auto is compact below
 *                              720 px card width and regular above.
 *     display_mode_touch       Display mode on tablet and smartphone (touch screens), same values as above.
 *     kiosk                    This card is on a kiosk or wall display (false by default). It then uses
 *                              display_mode_kiosk instead of the two options above, whatever the pointer.
 *     display_mode_kiosk       Display mode on a kiosk: auto | compact | regular | large | kiosk. Auto picks by the
 *                              card width: compact below 720 px, regular to 1024, large to 1600, kiosk above.
 *     editor_expand_sections (true by default: every section of the visual editor starts open).
 *
 *   Experimental (can stop working after a Home Assistant update)
 *     edit_button              A button in the header that opens the card editor (false by default; admins only).
 *     edit_button_icon         Icon of the edit button: sliders (default) | gear | pencil | pencil_square.
 *     edit_link                An Edit text link at the right of the footer line that opens the card editor
 *                              like the edit button does (false by default; admins only).
 *     update_menu              Show the Dashboard resource button in an Update section at the top of the editor
 *                              (false by default).
 *     (button) Dashboard resource  One smart button, also at the top of the editor (see update_menu): Check (is
 *                              there a newer file?), then Update when there is one (sets the Dashboard Resource to
 *                              <path of the file>?v=<version of that file>), then Reload (saves the card, leaves
 *                              the dashboard edit mode, and reloads the page). Hidden for a card that the Home
 *                              Assistant Marketplace installed: the Marketplace updates it.
 */

const PERIOD_KEYS = {
  "15min": ["t_15", "n_15"],
  hour: ["t_60", "n_60"],
  day: ["t_d", "n_d"],
  week: ["t_w", "n_w"],
  month: ["t_m", "n_m"],
};
const KAIROS_VERSION = "0.5.3";
/** A Home Assistant entity id: domain and object id, lowercase letters, digits, and underscores. */
const KAIROS_ENTITY_ID = /^[a-z0-9_]+\.[a-z0-9_]+$/;

/** Escapes text for HTML content and double- or single-quoted attributes. Every dynamic value goes through it. */
function kairosEsc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
const KAIROS_IDLE_MS = 30000;
const KAIROS_CHART_STYLES = ["auto", "bars", "line"];
const KAIROS_VIEWS = ["price", "heatmap", "breakdown"];
const KAIROS_MODES = ["auto", "compact", "regular", "large", "kiosk"];
/** Modes for desktop, laptop, tablet, and smartphone; large and kiosk are only for a kiosk. */
const KAIROS_MODES_SMALL = ["auto", "compact", "regular"];
/** Icons for the edit button (keys of KAIROS_ICONS). */
const KAIROS_EDIT_ICONS = ["sliders", "gear", "pencil", "pencil_square"];

/** Finds the first element that matches `sel`, looking through all shadow roots below `root`. */
function kairosDeepQuery(root, sel) {
  const hit = root.querySelector(sel);
  if (hit) return hit;
  for (const el of root.querySelectorAll("*")) {
    if (el.shadowRoot) {
      const found = kairosDeepQuery(el.shadowRoot, sel);
      if (found) return found;
    }
  }
  return null;
}

/** Presses Done in the dashboard toolbar (the only text button of the edit mode bar). True when it was pressed. */
function kairosPressDone() {
  const root = kairosDeepQuery(document, "hui-root");
  const bar = root && root.shadowRoot;
  if (!bar) return false;
  const scope = bar.querySelector(".edit-mode") || bar;
  const done = [...scope.querySelectorAll("ha-button, mwc-button")].find((b) => !b.disabled);
  if (!done) return false;
  done.click();
  return true;
}

const KAIROS_EXIT_EDIT_KEY = "kairos_exit_edit";

/**
 * Experimental: right after a Reload from the dashboard edit mode, Home Assistant can bring the edit mode back
 * (the browser history still holds the `?edit=1` entry from before). While the flag set by the Reload is at most 20
 * seconds old, this checks the address every 250 ms for up to `ms` (10 seconds) and presses Done again while it still
 * has `edit`, at most once every 1.5 seconds, so the dashboard ends outside the edit mode.
 */
function kairosGuardEditMode(flag, getHref, ms = 10000) {
  if (!flag || Date.now() - flag > 20000) return;
  const end = Date.now() + ms;
  let last = 0;
  const tick = () => {
    if (Date.now() > end) return;
    let editing = false;
    try {
      editing = new URL(getHref()).searchParams.has("edit");
    } catch (e) {
      editing = false;
    }
    if (editing && Date.now() - last > 1500 && kairosPressDone()) last = Date.now();
    setTimeout(tick, 250);
  };
  tick();
}
