// Shared helpers and settings: SVG paths, text formatting, ranges and periods, sources, defaults, heatmap and layer
// settings, and the design tokens.

/**
 * Closed bar outline with rounded outer corners; `yv` is the value end, `yz` the baseline. A bar is at least 2 px
 * long, so a price close to zero stays visible; a negative price draws the bar below the baseline.
 */
function kairosBarPath(x, w, yv, yz, k) {
  let top = yv;
  if (Math.abs(yz - yv) < 2) top = yv <= yz ? yz - 2 : yz + 2;
  const up = top <= yz;
  const h = Math.abs(yz - top);
  const r = Math.max(0, Math.min(3 * k, w / 2, h));
  return up
    ? `M${x},${yz}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${yz}Z`
    : `M${x},${yz}V${top - r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top - r}V${yz}Z`;
}

/**
 * Smooth monotone cubic path through the points; `move = false` continues an existing path. The tangent at a point is
 * the harmonic mean of the slopes on both sides, and 0 at a peak or dip (Fritsch-Butland), so the curve never
 * overshoots a price between two points.
 */
function kairosCurve(pts, move = true) {
  const n = pts.length;
  let d = move ? `M${pts[0][0]},${pts[0][1]}` : "";
  if (n < 2) return d;
  const dx = [];
  const sl = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0] || 1e-9;
    sl[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  const t = [sl[0]];
  for (let i = 1; i < n - 1; i++) t[i] = sl[i - 1] * sl[i] <= 0 ? 0 : (2 * sl[i - 1] * sl[i]) / (sl[i - 1] + sl[i]);
  t[n - 1] = sl[n - 2];
  for (let i = 0; i < n - 1; i++) {
    const hh = dx[i];
    d +=
      ` C${pts[i][0] + hh / 3},${pts[i][1] + (t[i] * hh) / 3} ` +
      `${pts[i + 1][0] - hh / 3},${pts[i + 1][1] - (t[i + 1] * hh) / 3} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return d;
}

/** Fills `{name}` placeholders in a text. */
function kairosFmt(text, vars) {
  return vars ? String(text).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : String(text);
}
/** An error with an English message and the editor message key, so the editor can show it in its own language. */
function kairosUiError(key, vars) {
  const err = new Error(kairosFmt(KAIROS_ED.en.ui[key], vars));
  err.kairosKey = key;
  err.kairosVars = vars;
  return err;
}
/** Time of an edit button press that still waits for the dashboard edit mode (0 = none); see `_openEditor`. */
let kairosEditorPending = 0;
const KAIROS_RANGES = ["week", "month", "year", "q1", "q2", "q3", "q4"];

/** Periods that apply to a start day, with the default first; a single day offers quarter hours and hours. */
function kairosPeriodsFor(day) {
  if (day === "week") return { o: ["hour", "day"], d: "hour" };
  if (day === "month") return { o: ["day", "week"], d: "day" };
  if (day === "year") return { o: ["week", "month"], d: "week" };
  if (/^q[1-4]$/.test(day)) return { o: ["day", "week", "month"], d: "week" };
  return { o: ["15min", "hour"], d: "15min" };
}
/**
 * The data sources the header can brand. `title` is the default title; the logo is the mark in KAIROS_MARKS for the
 * source key (see BRAND MARKS), or the `mdi` icon of the source when it has no mark. `custom` shows the Kairos
 * title and logo unless the configuration sets `title` or `icon`. Credentials for a source that needs them
 * (username, password, API key) will be listed here as `fields`, and the editor will show them for the selected
 * source.
 */
const KAIROS_SOURCES = {
  custom: { title: "Kairos" },
  nord_pool: { title: "Nord Pool \u00B7 Day-Ahead Market" },
  entsoe: { title: "ENTSO-E \u00B7 Day-Ahead Market" },
};

/** Default configuration, in the order of the visual editor; the header comment describes every option. */
const KAIROS_DEFAULTS = {
  // Entity
  entity: "sensor.nord_pool_the_netherlands_prices",
  history_entity: "sensor.nord_pool_the_netherlands_current_price",
  history_quarter_days: 7,
  // Header
  source: "custom",
  show_header: true,
  title: "",
  icon: "",
  // Data and view
  day: "today",
  auto_advance_tomorrow: false,
  view: "price",
  period: "15min",
  chart_style: "bars",
  // Prices and VAT
  vat: true,
  vat_rate: 21,
  energy_tax: 0,
  surcharge: 0.0,
  fixed_price: 0,
  fixed_label: "",
  // Units and formatting
  unit: "auto",
  decimals: null,
  currency: "EUR",
  currency_display: "symbol",
  time_format: "24",
  axis_am_pm: false,
  axis_minutes: false,
  // Highlights
  cheapest_quarters: 10,
  best_window_hours: 0,
  price_bands: "auto",
  // Chart elements
  heat_gradient: "horizontal",
  show_chart: true,
  show_hour_grid: true,
  show_now_marker: true,
  show_extremes: false,
  zoom_desktop: false,
  zoom_touch: false,
  zoom_buttons_desktop: true,
  zoom_buttons_touch: true,
  show_average_line: false,
  average_line_size: "medium",
  fixed_line_size: "medium",
  show_fixed_line: false,
  // Summary sections
  show_stats: true,
  show_legend: true,
  // Controls
  show_controls: true,
  show_day_button: true,
  show_period_button: true,
  show_chart_type_button: true,
  show_price_button: true,
  show_heatmap_button: true,
  show_breakdown_button: true,
  show_cheapest_stepper: false,
  // Opacity
  price_bar_opacity: 75,
  price_line_opacity: 60,
  heatmap_bar_opacity: 75,
  heatmap_line_opacity: 60,
  breakdown_bar_opacity: 75,
  breakdown_line_opacity: 60,
  // Appearance
  color_scheme: "auto",
  display_mode_desktop: "auto",
  display_mode_touch: "auto",
  kiosk: false,
  display_mode_kiosk: "auto",
  pixel_shift: false,
  editor_expand_sections: true,
  // Experimental
  edit_button: false,
  edit_button_icon: "sliders",
  edit_link: false,
  update_menu: false,
};

/** Heat scale and layer colors per color scheme (all >= 3:1 against the card surface). */
const KAIROS_HEAT = {
  light: {
    cheap: "#7d3c98",
    dgreen: "#1e8449",
    yellow: "#b88a00",
    mid: "#d4600a",
    dred: "#b3261e",
    txt: "#6e6e73",
  },
  dark: {
    cheap: "#bf6fe0",
    dgreen: "#32b562",
    yellow: "#f4d03f",
    mid: "#ff9f0a",
    dred: "#ff5b50",
    txt: "#98989d",
  },
};
const KAIROS_LAYERS = {
  light: {
    e: "#6b7280",
    t: "#2f6fb0",
    sc: "#c0105a",
    v: "#005a9c",
    fixed: "#c0105a",
    vatOff: "#6b7280",
  },
  dark: {
    e: "#9ca3af",
    t: "#5aa9f0",
    sc: "#ff6aa2",
    v: "#8cc8ff",
    fixed: "#ff6aa2",
    vatOff: "#9ca3af",
  },
};

/** Apple-style semantic color tokens (light and dark). */
const KAIROS_TOK = {
  light: {
    label: "#000000",
    label2: "#5c5c61",
    label3: "#8e8e93",
    sep: "rgba(60,60,67,0.29)",
    fill: "rgba(120,120,128,0.12)",
    fill2: "rgba(120,120,128,0.2)",
    bg: "#f2f2f7",
    group: "#f2f2f7",
    surface: "#ffffff",
    thumb: "#ffffff",
    accent: "#0062cc",
    onaccent: "#ffffff",
    green: "#1b7a34",
    orange: "#b34700",
    red: "#c4161c",
  },
  dark: {
    label: "#ffffff",
    label2: "#aeaeb2",
    label3: "#8e8e93",
    sep: "rgba(84,84,88,0.65)",
    fill: "rgba(120,120,128,0.24)",
    fill2: "rgba(120,120,128,0.36)",
    bg: "#000000",
    group: "#2c2c2e",
    surface: "#1c1c1e",
    thumb: "#636366",
    accent: "#4da3ff",
    onaccent: "#000000",
    green: "#30d158",
    orange: "#ff9f0a",
    red: "#ff6961",
  },
};
const KAIROS_HA_VARS = {
  label: "--primary-text-color",
  label2: "--secondary-text-color",
  surface: "--card-background-color",
};

/** Token stylesheet; Home Assistant theme variables override text and surface colors in `auto` mode. */
function kairosTokens(scheme, auto) {
  const t = KAIROS_TOK[scheme] || KAIROS_TOK.light;
  const val = (k) => (auto && KAIROS_HA_VARS[k] ? `var(${KAIROS_HA_VARS[k]},${t[k]})` : t[k]);
  return `.kairos,.ed{${Object.keys(t)
    .map((k) => `--${k}:${val(k)}`)
    .join(";")};color-scheme:${scheme}}`;
}
