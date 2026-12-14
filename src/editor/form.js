// The form of the visual editor (KAIROS_FORM): sections and rows.

/**
 * Visual editor rows, in the same logical order as the options in KAIROS_DEFAULTS. Row types: entity, list, text,
 * num (u = unit, min, max, int), bool, select, seg, bands. `dep` greys a row out while that option is off;
 * `only: [option, value]` hides a row unless the option has that value; `open` sections start expanded.
 */
const KAIROS_FORM = [
  {
    title: "Update",
    open: true,
    rows: [{ k: "update_resource_top", t: "action", act: "update_resource" }],
  },
  {
    title: "Entity",
    open: true,
    rows: [
      { k: "entity", t: "entity" },
      { k: "entities", t: "list" },
      { k: "history_entity", t: "entity" },
      {
        k: "history_quarter_days",
        t: "num",
        u: "days",
        min: 0,
        max: 10,
        int: true,
      },
    ],
  },
  {
    title: "Header",
    rows: [
      { k: "show_header", t: "bool" },
      { k: "source", t: "select", o: Object.keys(KAIROS_SOURCES), dep: "show_header" },
      { k: "title", t: "text", dep: "show_header", only: ["source", "custom"] },
      { k: "icon", t: "text", dep: "show_header", only: ["source", "custom"] },
    ],
  },
  {
    title: "Data and view",
    open: true,
    rows: [
      {
        k: "day",
        t: "select",
        o: ["today", "tomorrow", "yesterday", ...KAIROS_RANGES],
      },
      { k: "auto_advance_tomorrow", t: "bool" },
      { k: "view", t: "seg", o: ["price", "heatmap", "breakdown"] },
      { k: "period", t: "seg", o: ["15min", "hour"], d: "15min" },
      { k: "chart_style", t: "seg", o: ["auto", "bars", "line"] },
    ],
  },
  {
    title: "Prices and VAT",
    rows: [
      { k: "vat", t: "bool" },
      { k: "vat_rate", t: "num", u: "%", min: 0, max: 100 },
      { k: "energy_tax", t: "num", u: "EUR/kWh", min: 0 },
      { k: "surcharge", t: "num", u: "EUR/kWh", min: 0 },
      { k: "fixed_price", t: "num", u: "EUR/kWh", min: 0 },
      { k: "fixed_label", t: "text" },
    ],
  },
  {
    title: "Units and formatting",
    rows: [
      { k: "unit", t: "text" },
      { k: "decimals", t: "num", min: 0, max: 6, int: true, ph: "Auto" },
      { k: "currency", t: "text" },
      { k: "currency_display", t: "select", o: ["symbol", "code", "none"] },
      { k: "time_format", t: "seg", o: ["auto", "12", "24"] },
      { k: "axis_am_pm", t: "bool" },
      { k: "axis_minutes", t: "bool" },
    ],
  },
  {
    title: "Highlights",
    rows: [
      {
        k: "cheapest_quarters",
        t: "num",
        u: "slots",
        min: 0,
        max: 96,
        int: true,
      },
      { k: "best_window_hours", t: "num", u: "h", min: 0, max: 24 },
      { k: "price_bands", t: "bands" },
    ],
  },
  {
    title: "Chart elements",
    rows: [
      { k: "show_chart", t: "bool" },
      { k: "show_hour_grid", t: "bool", dep: "show_chart" },
      { k: "show_now_marker", t: "bool", dep: "show_chart" },
      { k: "show_extremes", t: "bool", dep: "show_chart" },
      { k: "zoom_desktop", t: "bool", dep: "show_chart" },
      { k: "zoom_touch", t: "bool", dep: "show_chart" },
      { k: "zoom_buttons_desktop", t: "bool", dep: "zoom_desktop" },
      { k: "zoom_buttons_touch", t: "bool", dep: "zoom_touch" },
      { k: "show_average_line", t: "bool", dep: "show_chart" },
      { k: "average_line_size", t: "seg", o: ["small", "medium", "large"], dep: "show_average_line" },
      { k: "show_fixed_line", t: "bool", dep: "show_chart" },
      { k: "fixed_line_size", t: "seg", o: ["small", "medium", "large"], dep: "show_fixed_line" },
      { k: "heat_gradient", t: "seg", o: ["horizontal", "vertical"], dep: "show_chart" },
    ],
  },
  {
    title: "Summary sections",
    rows: [
      { k: "show_stats", t: "bool" },
      { k: "show_legend", t: "bool" },
    ],
  },
  {
    title: "Controls",
    rows: [
      { k: "show_controls", t: "bool" },
      { k: "show_day_button", t: "bool", dep: "show_controls" },
      { k: "show_period_button", t: "bool", dep: "show_controls" },
      { k: "show_chart_type_button", t: "bool", dep: "show_controls" },
      { k: "show_price_button", t: "bool", dep: "show_controls" },
      { k: "show_heatmap_button", t: "bool", dep: "show_controls" },
      { k: "show_breakdown_button", t: "bool", dep: "show_controls" },
      { k: "show_cheapest_stepper", t: "bool", dep: "show_controls" },
    ],
  },
  {
    title: "Opacity",
    rows: [
      { k: "price_bar_opacity", t: "num", u: "%", min: 0, max: 100, int: true },
      {
        k: "price_line_opacity",
        t: "num",
        u: "%",
        min: 0,
        max: 100,
        int: true,
      },
      {
        k: "heatmap_bar_opacity",
        t: "num",
        u: "%",
        min: 0,
        max: 100,
        int: true,
      },
      {
        k: "heatmap_line_opacity",
        t: "num",
        u: "%",
        min: 0,
        max: 100,
        int: true,
      },
      {
        k: "breakdown_bar_opacity",
        t: "num",
        u: "%",
        min: 0,
        max: 100,
        int: true,
      },
      {
        k: "breakdown_line_opacity",
        t: "num",
        u: "%",
        min: 0,
        max: 100,
        int: true,
      },
    ],
  },
  {
    title: "Appearance",
    rows: [
      { k: "color_scheme", t: "seg", o: ["auto", "light", "dark"] },
      { k: "display_mode_desktop", t: "select", o: KAIROS_MODES_SMALL },
      { k: "display_mode_touch", t: "select", o: KAIROS_MODES_SMALL },
      { k: "kiosk", t: "bool" },
      { k: "display_mode_kiosk", t: "select", o: KAIROS_MODES, dep: "kiosk" },
      { k: "pixel_shift", t: "bool" },
      { k: "editor_expand_sections", t: "bool" },
    ],
  },
  {
    title: "Experimental",
    rows: [
      { k: "edit_button", t: "bool", dep: "show_header" },
      { k: "edit_button_icon", t: "select", o: KAIROS_EDIT_ICONS, dep: "edit_button" },
      { k: "edit_link", t: "bool" },
      { k: "update_menu", t: "bool" },
      { k: "update_resource", t: "action", act: "update_resource" },
    ],
  },
];
