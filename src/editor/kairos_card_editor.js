// The visual editor: the form (KAIROS_FORM), its CSS, and the class KairosCardEditor.

/**
 * Editor form. Row types: entity, list, text, num (u = unit, min, max, int), bool, select, seg, bands.
 * `dep` greys a row out while that option is off; `only: [option, value]` hides a row unless the option has that
 * value; `open` sections start expanded.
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

const KAIROS_EDITOR_CSS = `
:host{display:block}
*,*::before,*::after{box-sizing:border-box}
.ed{--ease:cubic-bezier(.22,1,.36,1);--t-foot:13px;--t-sub:15px;font-family:-apple-system,BlinkMacSystemFont,
  "SF Pro Text",
  system-ui,"Segoe UI",Roboto,sans-serif;color:var(--label);display:flex;flex-direction:column;gap:12px;
    padding:4px 0 8px;
  -webkit-text-size-adjust:100%}
.sec .sh{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;width:100%;
  min-height:44px;
  padding:0 16px;cursor:pointer;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--label2);
  -webkit-tap-highlight-color:transparent}
.sec .sh:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;border-radius:10px}
.sec .sh .chev{width:18px;height:18px;transition:transform .25s var(--ease)}
.sec[data-open="true"] .sh .chev{transform:rotate(90deg)}
.body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s var(--ease)}
.sec[data-open="true"] .body{grid-template-rows:1fr}
.body>.list{min-height:0;overflow:hidden;visibility:hidden;transition:visibility 0s .3s}
.sec[data-open="true"] .body>.list{visibility:visible;transition-delay:0s}
.list{background:var(--group);border-radius:12px}
.er{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:8px 16px;
  font-size:var(--t-sub);transition:opacity .2s}
.er+.er{border-top:.5px solid var(--sep)}
.er.stack{flex-direction:column;align-items:stretch;gap:8px;padding-block:10px}
.er.off{opacity:.4}
.lb{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.lb .t{line-height:1.25}
.lb .d{font-size:var(--t-foot);line-height:1.3;color:var(--label2)}
.er.bad .lb .d{color:var(--red)}
.er input,.er select{min-height:36px;padding:4px 12px;border:0;border-radius:10px;background:var(--fill);
  color:var(--label);
  font:inherit;font-size:var(--t-sub);outline:none;transition:box-shadow .15s}
.er .abtn{flex:none;min-height:36px;padding:0 16px;border:0;border-radius:18px;background:var(--accent);color:var(--onaccent);
  font:inherit;font-size:var(--t-foot);font-weight:600;cursor:pointer}
.er .abtn:disabled{opacity:.5;cursor:default}
.er .abtn[hidden]{display:none}
.er .abtn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.er input::placeholder{color:var(--label2);opacity:.8}
.er input:focus-visible,.er select:focus-visible{box-shadow:inset 0 0 0 2px var(--accent)}
.er input[aria-invalid="true"]{box-shadow:inset 0 0 0 2px var(--red)}
.er input.wide{width:100%;text-align:start}
.nf{display:flex;align-items:center;gap:8px;flex:none}
.nf input{width:96px;text-align:end;font-variant-numeric:tabular-nums}
.nf .u{flex:none;width:58px;font-size:var(--t-foot);color:var(--label2);white-space:nowrap}
.sl{position:relative;flex:none;max-width:60%}
.sl select{appearance:none;-webkit-appearance:none;width:100%;padding-inline-end:30px;text-align:start;cursor:pointer}
.sl svg{position:absolute;inset-inline-end:10px;top:50%;width:14px;height:14px;margin-top:-7px;color:var(--label2);
  pointer-events:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.er.stack .seg{width:100%}
.er:not(.stack) .seg{flex:none;min-width:150px}
.er .sw{min-height:44px;flex:none}.er .sw .swl{display:none}
.er:has(.sw) .lb{cursor:default}
.foot{padding:4px 16px 0;text-align:center;font-size:12px;color:var(--label2)}
@media (pointer:coarse){.er input,.er select{font-size:16px;min-height:44px}}
@media (prefers-reduced-motion:reduce){.body,.sec .sh .chev,.er{transition:none}}
@media (prefers-contrast:more){.er+.er{border-top-color:var(--label2)}.list{box-shadow:inset 0 0 0 1px var(--label2)}}
${KAIROS_CSS_CTL}
`;

/** Visual editor: collapsible inset-grouped sections with iOS-style rows. */
class KairosCardEditor extends HTMLElement {
  constructor() {
    super();
    this._config = {};
    this._hass = null;
    this._built = false;
    // Expanded sections (by title); the first sections start open.
    this._open = new Set(KAIROS_FORM.filter((x) => x.open).map((x) => x.title));
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    this._config = { ...config };
    if (!this._built) this._build();
    else this._sync();
  }

  set hass(hass) {
    this._hass = hass;
    // The language is only known once Home Assistant passes `hass`: build the texts again when it differs.
    if (this._built && this._builtLang !== this._lang()) this._build();
    this.shadowRoot.querySelectorAll("[data-picker]").forEach((picker) => (picker.hass = hass));
    this._applyScheme();
    if (!this._resChecked && hass) {
      this._resChecked = true;
      this._checkResource();
    }
  }

  _applyScheme() {
    const dark = !!(this._hass && this._hass.themes && this._hass.themes.darkMode);
    const tok = this.shadowRoot.getElementById("tok");
    if (tok) tok.textContent = kairosTokens(dark ? "dark" : "light", true);
  }

  _loc() {
    const h = this._hass;
    return (
      (h && ((h.locale && h.locale.language) || h.language)) ||
      (typeof navigator !== "undefined" && navigator.language) ||
      "en"
    );
  }

  _lang() {
    return String(this._loc()).toLowerCase().split("-")[0];
  }

  /** Editor text of a group (label, hint, opt, section, ui) in the language of Home Assistant, else English. */
  _e(group, key) {
    const d = KAIROS_ED[this._lang()] || KAIROS_ED.en;
    return (d[group] && d[group][key]) || KAIROS_ED.en[group][key];
  }

  /** A button text or message of the editor; `{name}` placeholders are filled from `vars`. */
  _u(key, vars) {
    return kairosFmt(this._e("ui", key), vars);
  }

  /** Text of an error: an editor message when it has a key, else its own message. */
  _errText(err) {
    return err && err.kairosKey ? this._u(err.kairosKey, err.kairosVars) : String((err && err.message) || err);
  }

  _label(k) {
    const t = this._e("label", k);
    if (t) return t;
    const s = k.replace(/_/g, " ");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /** Label of an option value; the start day (`row` day) has its own texts such as "This week". */
  _optLabel(o, row) {
    return (row === "day" && this._e("opt", "day:" + o)) || this._e("opt", String(o)) || this._label(o);
  }

  _section(title) {
    return this._e("section", title) || title;
  }

  _val(k, row) {
    const v = this._config[k];
    // The period follows the start day: a stored value that does not apply to it shows the default of that day.
    if (k === "period") {
      const pf = kairosPeriodsFor(this._config.day ?? KAIROS_DEFAULTS.day);
      return pf.o.includes(v) ? v : pf.d;
    }
    if (v !== undefined) return v;
    return row && row.d !== undefined ? row.d : KAIROS_DEFAULTS[k];
  }

  /** Sections that are open: all of them, or only the ones marked `open` when the option is off. */
  _openSet() {
    const all = this._config.editor_expand_sections !== false;
    return new Set(KAIROS_FORM.filter((x) => all || x.open).map((x) => x.title));
  }

  /** Applies the expand option to every section, as the user flips it. */
  _applyOpen() {
    this._open = this._openSet();
    this.shadowRoot.querySelectorAll(".sec").forEach((sec) => {
      const open = this._open.has(KAIROS_FORM[Number(sec.dataset.sec)].title);
      sec.dataset.open = String(open);
      const b = sec.querySelector(".sh");
      if (b) b.setAttribute("aria-expanded", String(open));
    });
  }

  _build() {
    this._built = true;
    this._builtLang = this._lang();
    this._open = this._openSet();
    const esc = kairosEsc;
    const chevrons =
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 9.5 5-4.5 5 4.5M7 14.5l5 4.5 5-4.5"/>` + `</svg>`;
    const rowHtml = (r) => {
      const label = esc(this._label(r.k));
      const hint = esc(this._e("hint", r.k) || "");
      const ph = KAIROS_DEFAULTS[r.k] !== undefined && KAIROS_DEFAULTS[r.k] !== null ? esc(KAIROS_DEFAULTS[r.k]) : "";
      // Wide controls sit below their label; compact ones on the right (like iOS Settings).
      const stack = ["entity", "list", "text", "bands"].includes(r.t) || (r.t === "seg" && r.o.length > 2);
      let ctl = "";
      if (r.t === "seg") {
        ctl =
          `<div class="seg" role="radiogroup" aria-label="${label}" data-g="${r.k}" style="--n:${r.o.length}">` +
          `<span class="th"></span>` +
          r.o
            .map(
              (o) =>
                `<button type="button" role="radio" aria-checked="false" data-k="${r.k}" data-v="${o}">` +
                `${esc(this._optLabel(o, r.k))}</button>`,
            )
            .join("") +
          `</div>`;
      } else if (r.t === "bool") {
        ctl =
          `<button type="button" class="sw" role="switch" aria-checked="false" data-b="${r.k}" aria-label="${label}">` +
          `<span class="swl">${label}</span><span class="track"><span class="mark"></span><span class="k"></span>` +
          `</span></button>`;
      } else if (r.t === "select") {
        ctl =
          `<div class="sl"><select data-s="${r.k}" aria-label="${label}">` +
          r.o.map((o) => `<option value="${o}">${esc(this._optLabel(o, r.k))}</option>`).join("") +
          `</select>${chevrons}</div>`;
      } else if (r.t === "num") {
        ctl =
          `<div class="nf"><input type="text" inputmode="decimal" data-n="${r.k}" aria-label="${label}" ` +
          `placeholder="${esc(r.ph || "")}" ` +
          `aria-describedby="d-${r.k}"><span class="u" aria-hidden="true">${r.u ? esc(r.u) : ""}</span></div>`;
      } else if (r.t === "action") {
        ctl =
          `<button type="button" class="abtn" data-do="${r.act || r.k}" data-step="check"` +
          `${this._resManaged === false ? "" : " hidden"}>` +
          `${this._u("check")}</button>`;
      } else if (r.t === "list") {
        ctl = `<input type="text" class="wide" data-l="${r.k}" aria-label="${label}" placeholder="sensor.a, sensor.b">`;
      } else if (r.t === "bands") {
        ctl = `<input type="text" class="wide" data-bd="${r.k}" aria-label="${label}" placeholder="auto">`;
      } else if (r.t === "entity") {
        ctl = customElements.get("ha-entity-picker")
          ? `<ha-entity-picker data-picker="${r.k}" allow-custom-entity></ha-entity-picker>`
          : `<input type="text" class="wide" data-t="${r.k}" aria-label="${label}" placeholder="${ph}">`;
      } else {
        ctl = `<input type="text" class="wide" data-t="${r.k}" aria-label="${label}" placeholder="${ph}">`;
      }
      const num = r.t === "num" ? ` data-min="${r.min ?? ""}" data-max="${r.max ?? ""}" data-int="${!!r.int}"` : "";
      return (
        `<div class="er${stack ? " stack" : ""}" data-row="${r.k}"${r.dep ? ` data-dep="${r.dep}"` : ""}` +
        `${r.only ? ` data-only="${r.only.join("=")}"` : ""}${num}>` +
        `<div class="lb"><span class="t">${label}</span>` +
        `<span class="d" id="d-${r.k}" ` +
        `data-hint="${hint}"${r.t === "action" ? ' aria-live="polite"' : ""}>${hint}</span></div>${ctl}</div>`
      );
    };
    const chev =
      `<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ` +
      `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 5.5 6.5 6.5-6.5 6.5"/></svg>`;
    this.shadowRoot.innerHTML =
      `<style id="tok"></style><style>${KAIROS_EDITOR_CSS}</style><div class="ed">` +
      KAIROS_FORM.map((sec, i) => {
        const open = this._open.has(sec.title);
        return (
          `<div class="sec" data-sec="${i}" data-open="${open}">` +
          `<button type="button" class="sh" aria-expanded="${open}" aria-controls="sec-${i}">` +
          `<span>${esc(this._section(sec.title))}</span>${chev}</button>` +
          `<div class="body"><div class="list" id="sec-${i}" role="group" ` +
          `aria-label="${esc(this._section(sec.title))}">${sec.rows.map(rowHtml).join("")}</div></div></div>`
        );
      }).join("") +
      `<div class="foot">Kairos · v${KAIROS_VERSION}</div></div>`;
    this._applyScheme();
    const root = this.shadowRoot;
    if (!this._wired) this._wire(root);
    root.querySelectorAll("[data-picker]").forEach((picker) => {
      picker.hass = this._hass;
      picker.includeDomains = ["sensor"];
    });
    this._sync();
  }

  /** Attaches the event handlers of the editor once; they work on the rows, which are built again on a new language. */
  _wire(root) {
    this._wired = true;
    root.addEventListener("keydown", (e) => kairosRadioKey(e));
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("sh")) {
        const sec = b.closest(".sec");
        const open = sec.dataset.open !== "true";
        sec.dataset.open = String(open);
        b.setAttribute("aria-expanded", String(open));
        const title = KAIROS_FORM[Number(sec.dataset.sec)].title;
        if (open) this._open.add(title);
        else this._open.delete(title);
        return;
      }
      if (b.disabled) return;
      if (b.dataset.do) this._runAction(b);
      else if (b.dataset.k) this._set(b.dataset.k, b.dataset.v);
      else if (b.dataset.b) this._set(b.dataset.b, b.getAttribute("aria-checked") !== "true");
    });
    // Numbers are checked while typing: an out-of-range value is flagged and never reaches the card.
    root.addEventListener("input", (e) => {
      const t = e.target;
      if (t.dataset && t.dataset.n) this._checkNum(t);
    });
    root.addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset.s) this._set(t.dataset.s, t.value);
      else if (t.dataset.t) this._set(t.dataset.t, t.value.trim());
      else if (t.dataset.l) {
        const list = t.value
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean);
        this._set(t.dataset.l, list.length ? list : undefined);
      } else if (t.dataset.bd) {
        const v = t.value.trim().toLowerCase();
        const nums = v.split(/[\s,;]+/).map((x) => parseFloat(x.replace(",", ".")));
        const ok = v === "" || v === "auto" || (nums.length === 2 && nums.every(Number.isFinite));
        this._flag(t, !ok, this._u("enter_bands"));
        if (v === "" || v === "auto") this._set(t.dataset.bd, undefined);
        else if (ok) this._set(t.dataset.bd, nums);
      } else if (t.dataset.n) {
        const n = this._checkNum(t);
        if (n !== false) this._set(t.dataset.n, n);
      }
    });
    root.addEventListener("value-changed", (e) => {
      const p = e.target.closest && e.target.closest("[data-picker]");
      if (p) {
        e.stopPropagation();
        this._set(p.dataset.picker, e.detail && e.detail.value);
      }
    });
  }

  /** Marks a row invalid (red outline, message in place of the hint) or clears it. */
  _flag(input, bad, msg) {
    const row = input.closest(".er");
    const d = row && row.querySelector(".d");
    input.setAttribute("aria-invalid", String(bad));
    if (row) row.classList.toggle("bad", bad);
    if (d) d.textContent = bad ? msg : d.dataset.hint;
  }

  /** Parses and validates a number field: returns the number, undefined (empty), or false (invalid). */
  _checkNum(input) {
    const row = input.closest(".er");
    const raw = input.value.trim().replace(",", ".");
    const min = row.dataset.min === "" ? -Infinity : Number(row.dataset.min);
    const max = row.dataset.max === "" ? Infinity : Number(row.dataset.max);
    const int = row.dataset.int === "true";
    if (raw === "") {
      this._flag(input, false);
      return undefined;
    }
    const n = Number(raw);
    const range = Number.isFinite(min) && Number.isFinite(max) ? this._u("range", { min, max }) : "";
    const ok = Number.isFinite(n) && n >= min && n <= max && (!int || Number.isInteger(n));
    this._flag(input, !ok, this._u(int ? "enter_int" : "enter_num", { range }));
    return ok ? n : false;
  }

  _set(key, val) {
    const c = { ...this._config };
    if (val === undefined || val === null || val === "") delete c[key];
    else c[key] = val;
    // A period that does not apply to the new start day goes back to that day's default.
    if (
      key === "day" &&
      c.period !== undefined &&
      !kairosPeriodsFor(c.day ?? KAIROS_DEFAULTS.day).o.includes(c.period)
    ) {
      delete c.period;
    }
    this._config = c;
    if (key === "editor_expand_sections") this._applyOpen();
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: c },
        bubbles: true,
        composed: true,
      }),
    );
    this._sync();
  }

  /** Shows a message on every row of the update action; `bad` marks an error. */
  _resNote(text, bad) {
    this.shadowRoot.querySelectorAll('[data-do="update_resource"]').forEach((btn) => {
      const row = btn.closest(".er");
      row.classList.toggle("bad", !!bad);
      row.querySelector(".d").textContent = text;
    });
  }

  /** The card dialog of Home Assistant that holds this editor, found through the shadow roots, or null. */
  _dialog() {
    let n = this;
    for (;;) {
      const root = n.getRootNode();
      if (!root || !root.host) return null;
      if (root.host.tagName === "HUI-DIALOG-EDIT-CARD") return root.host;
      n = root.host;
    }
  }

  /**
   * Closes the card dialog: presses Save when there are changes, and Cancel when there is nothing to save (Save is
   * disabled). Waits until the dialog has closed. Returns false when it did not close.
   */
  async _saveDialog(dlg) {
    const box = dlg.shadowRoot && dlg.shadowRoot.querySelector('[slot="primaryAction"]');
    const btns = box ? [...box.querySelectorAll("ha-button, mwc-button, button")] : [];
    if (!btns.length) return true;
    const save = btns[btns.length - 1];
    const off = save.disabled || save.hasAttribute("disabled");
    (off ? btns[0] : save).click();
    for (let i = 0; i < 25; i++) {
      await new Promise((r) => setTimeout(r, 200));
      if (!dlg.isConnected || !dlg.shadowRoot || !dlg.shadowRoot.querySelector('[slot="primaryAction"]')) return true;
    }
    return false;
  }

  _href() {
    return window.location.href;
  }

  _pressDone() {
    return kairosPressDone();
  }

  /** Leaves the dashboard edit mode by removing `?edit=1` from the address. Returns the new address or null. */
  _leaveEditMode() {
    const url = new URL(this._href());
    if (!url.searchParams.has("edit")) return null;
    url.searchParams.delete("edit");
    const next = url.pathname + url.search + url.hash;
    window.history.replaceState(window.history.state, "", next);
    window.dispatchEvent(
      new CustomEvent("location-changed", { detail: { replace: true }, bubbles: true, composed: true }),
    );
    return next;
  }

  /** Loads the page again so the browser takes the resource with the new `?v=`; with an address it loads that one. */
  _reloadPage(url) {
    if (url) window.location.replace(url);
    else window.location.reload();
  }

  /** Reload: save the card, leave the dashboard edit mode, then reload the page. */
  async _reload() {
    const dlg = this._dialog();
    if (dlg) {
      this._resNote(this._u("saving"));
      if (!(await this._saveDialog(dlg))) {
        this._resNote(this._u("not_saved"), true);
        return;
      }
    }
    // Done ends the edit mode the way the user would; the address is cleaned up as well, whatever happens.
    const pressed = this._pressDone();
    await new Promise((r) => setTimeout(r, pressed ? 600 : 300));
    const url = this._leaveEditMode();
    await new Promise((r) => setTimeout(r, 300));
    // The page loads from the address without `?edit=1`, so it starts outside the edit mode; the flag lets the
    // new page press Done again if Home Assistant brings the edit mode back.
    try {
      window.sessionStorage.setItem(KAIROS_EXIT_EDIT_KEY, String(Date.now()));
    } catch (e) {
      /* storage is optional */
    }
    this._reloadPage(url);
  }

  /**
   * Tells whether the resource is behind the file on the server; the buttons stay usable either way. The button stays
   * hidden until the first check tells that the card was installed by hand (`_resManaged` is then `false`), so it does
   * not show for a moment on a card that the Marketplace manages.
   */
  async _checkResource() {
    this._resNote(this._u("checking"));
    try {
      const st = await kairosCheckResource(this._hass);
      this._resManaged = st.managed;
      this._syncManaged();
      if (st.managed) {
        this._setStep("check");
        this._resNote(this._u("managed"));
        return;
      }
      this._setStep(st.available ? "update" : "check");
      this._resNote(this._u(st.available ? "update_available" : "up_to_date", { version: st.version }));
    } catch (err) {
      // An error shows the button, so the user can try again.
      this._resManaged = false;
      this._syncManaged();
      this._resNote(this._errText(err), true);
    }
  }

  /** Hides the smart button while it is unknown whether the Marketplace manages the resource, and when it does. */
  _syncManaged() {
    const hide = this._resManaged !== false;
    this.shadowRoot.querySelectorAll('[data-do="update_resource"]').forEach((b) => (b.hidden = hide));
  }

  /** Sets the step of the smart button on every row: `check`, then `update`, then `reload` (like a revolving door). */
  _setStep(step) {
    this._resStep = step;
    this.shadowRoot.querySelectorAll('[data-do="update_resource"]').forEach((b) => {
      b.dataset.step = step;
      b.textContent = this._u(step);
    });
  }

  /** Runs an action row: the smart button does the step it shows (check, update, or reload). */
  async _runAction() {
    const all = this.shadowRoot.querySelectorAll(".abtn");
    all.forEach((b) => (b.disabled = true));
    const step = this._resStep || "check";
    try {
      if (step === "check") await this._checkResource();
      else if (step === "reload") await this._reload();
      else {
        this._resNote(this._u("working"));
        const res = await kairosUpdateResource(this._hass);
        // An update that was not needed (the resource was already current) goes back to Check.
        this._setStep(res.key === "up_to_date" ? "check" : "reload");
        this._resNote(this._u(res.key, { version: res.version }));
      }
    } catch (err) {
      this._resNote(this._errText(err), true);
    }
    all.forEach((b) => (b.disabled = false));
    this._syncManaged();
  }

  /** Shows only the periods that apply to the start day. */
  _syncPeriod() {
    const seg = this.shadowRoot.querySelector('.seg[data-g="period"]');
    if (!seg) return;
    const opts = kairosPeriodsFor(this._config.day ?? KAIROS_DEFAULTS.day).o;
    if (seg.dataset.o === opts.join()) return;
    seg.dataset.o = opts.join();
    seg.style.setProperty("--n", opts.length);
    seg.innerHTML =
      `<span class="th"></span>` +
      opts
        .map(
          (o) =>
            `<button type="button" role="radio" aria-checked="false" data-k="period" data-v="${o}">` +
            `${this._optLabel(o, "period")}</button>`,
        )
        .join("");
    const row = seg.closest(".er");
    if (row) row.classList.toggle("stack", opts.length > 2);
  }

  /** Updates values in place so inputs keep focus while the user types. */
  _sync() {
    const root = this.shadowRoot;
    const rows = {};
    KAIROS_FORM.forEach((s) => s.rows.forEach((r) => (rows[r.k] = r)));
    this._syncPeriod();
    root.querySelectorAll(".seg").forEach((seg) => {
      const v = String(this._val(seg.dataset.g, rows[seg.dataset.g]));
      const btns = [...seg.querySelectorAll("button")];
      const idx = btns.findIndex((b) => b.dataset.v === v);
      btns.forEach((b, i) => b.setAttribute("aria-checked", String(i === idx)));
      kairosRadioTabs(btns, idx);
      seg.style.setProperty("--i", Math.max(0, idx));
      seg.classList.toggle("none", idx < 0);
    });
    root.querySelectorAll("[data-b]").forEach((b) => b.setAttribute("aria-checked", String(!!this._val(b.dataset.b))));
    const active = root.activeElement;
    root.querySelectorAll("[data-s],[data-t],[data-n]").forEach((el) => {
      // A field with an invalid entry keeps what the user typed, so the message stays next to it.
      if (el === active || el.getAttribute("aria-invalid") === "true") return;
      const k = el.dataset.s || el.dataset.t || el.dataset.n;
      const v = this._config[k];
      el.value =
        v === undefined || v === null
          ? el.dataset.n
            ? String(KAIROS_DEFAULTS[k] ?? "")
            : el.dataset.s
              ? String(KAIROS_DEFAULTS[k])
              : ""
          : String(v);
      if (el.dataset.n) this._flag(el, false);
    });
    root.querySelectorAll("[data-l]").forEach((el) => {
      if (el === active) return;
      const v = this._config[el.dataset.l];
      el.value = Array.isArray(v) ? v.join(", ") : "";
    });
    root.querySelectorAll("[data-bd]").forEach((el) => {
      if (el === active || el.getAttribute("aria-invalid") === "true") return;
      const v = this._config[el.dataset.bd];
      el.value = Array.isArray(v) ? v.join(", ") : v && typeof v === "object" ? `${v.low}, ${v.high}` : "";
      this._flag(el, false);
    });
    root.querySelectorAll("[data-picker]").forEach((picker) => {
      picker.value = this._config[picker.dataset.picker] || this._val(picker.dataset.picker) || "";
    });
    // The Update section at the top of the editor follows the `update_menu` option.
    const top = root.querySelector('[data-row="update_resource_top"]');
    const topSec = top && top.closest(".sec");
    if (topSec) topSec.style.display = this._val("update_menu") ? "" : "none";
    // Rows that belong to one value of another option (title and icon: source custom) are hidden for the others.
    root.querySelectorAll(".er[data-only]").forEach((row) => {
      const [k, v] = row.dataset.only.split("=");
      row.style.display = String(this._val(k)) === v ? "" : "none";
    });
    // Rows that depend on another option are greyed out and inert while it is off.
    root.querySelectorAll(".er[data-dep]").forEach((row) => {
      const off = !this._val(row.dataset.dep);
      row.classList.toggle("off", off);
      row.querySelectorAll("input,select,button").forEach((el) => {
        el.disabled = off;
      });
    });
  }
}

KairosCard.guardEditMode = kairosGuardEditMode;
{
  let flag = 0;
  try {
    flag = Number(window.sessionStorage.getItem(KAIROS_EXIT_EDIT_KEY) || 0);
    window.sessionStorage.removeItem(KAIROS_EXIT_EDIT_KEY);
  } catch (e) {
    flag = 0;
  }
  kairosGuardEditMode(flag, () => window.location.href);
}
