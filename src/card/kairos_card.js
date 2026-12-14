// The class KairosCard.

class KairosCard extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
    this._config = null;
    this._ui = {};
    this._renderKey = "";
    this._animKey = "";
    this._animate = true;
    this._m = null;
    this._hover = null;
    this._pinned = null;
    this._idle = null;
    this._tick = null;
    this._shift = null;
    this._clock = null;
    this._ro = null;
    this._raf = 0;
    this._selRaf = 0;
    this._announceT = null;
    this._mql = null;
    this._drag = null;
    this._ptrY = null;
    this._showData = false;
    this._calOpen = false;
    this._calView = null;
    this._calMode = "days";
    this._histPending = false;
    this._rendered = false;
    this._hist = {
      days: {},
      months: {},
      hours: {},
      req: {},
      series: {},
      err: null,
      pending: 0,
      earliest: null,
    };
    // Escape hides the callout of a hovered slot, also when the focus is outside the card (WCAG 1.4.13).
    this._onDocKey = (e) => {
      if (e.key !== "Escape" || e.defaultPrevented || this._hover === null || this._hover === undefined) return;
      this._clearSelection();
    };
    this._onDocDown = (e) => {
      if (!e.composedPath().includes(this)) this._closeCal(false);
    };
    this._ctlKey = "";
    this._tokKey = "";
    this._cw = 0;
    this._mode = "regular";
    this._k = 1;
    this._scheme = "light";
    this._p = { ct: true, unit: "ct/kWh", code: "EUR", dec: null };
    this._cache = {};
    this._tzFormat = null;
    this._tzKey = null;
    this._resolvedStyle = "bar";
    this._onScheme = () => this._update();
    this._onResize = () => {
      if (this._raf) return;
      this._raf = requestAnimationFrame(() => {
        this._raf = 0;
        this._update();
      });
    };
    this.attachShadow({ mode: "open" });
    this._buildShell();
  }

  /* ------------------------------------------------------------------ Home Assistant card API */

  static getStubConfig(hass) {
    let entity = KAIROS_DEFAULTS.entity;
    const states = (hass && hass.states) || {};
    const found = Object.keys(states).find(
      (id) => id.startsWith("sensor.") && states[id].attributes && Array.isArray(states[id].attributes.today),
    );
    if (found) entity = found;
    return { type: "custom:kairos-card", entity, day: "today" };
  }

  static getConfigElement() {
    return document.createElement("kairos-card-editor");
  }

  /** The configured period as it applies to a single day: only 15 min and 1 h exist there. */
  _dayPeriod(p) {
    return p === "hour" ? "hour" : "15min";
  }

  _normPeriod(p) {
    const v = String(p ?? "")
      .toLowerCase()
      .replace(/\s+/g, "");
    if (["15min", "15m", "quarter", "quarters", "auto"].includes(v)) return "15min";
    if (["hour", "hours", "1h", "60min"].includes(v)) return "hour";
    if (["day", "days", "1d"].includes(v)) return "day";
    if (["week", "weeks", "1w"].includes(v)) return "week";
    if (["month", "months", "1m"].includes(v)) return "month";
    return null;
  }

  /** Validates and stores the configuration. Throws helpful errors for invalid values. */
  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    const day = config.day ?? KAIROS_DEFAULTS.day;
    if (
      !["today", "tomorrow", "yesterday", ...KAIROS_RANGES].includes(day) &&
      !/^\d{4}-\d{2}-\d{2}$/.test(String(day))
    ) {
      throw new Error(
        "day must be one of: today, tomorrow, yesterday, " + KAIROS_RANGES.join(", ") + ", or a date (YYYY-MM-DD)",
      );
    }

    const view = config.view ?? KAIROS_DEFAULTS.view;
    if (!KAIROS_VIEWS.includes(view)) {
      throw new Error("view must be one of: " + KAIROS_VIEWS.join(", "));
    }
    const style = config.chart_style ?? KAIROS_DEFAULTS.chart_style;
    if (!KAIROS_CHART_STYLES.includes(style)) {
      throw new Error("chart_style must be one of: " + KAIROS_CHART_STYLES.join(", "));
    }
    const period = this._normPeriod(config.period ?? KAIROS_DEFAULTS.period);
    if (!period) throw new Error("period must be one of: 15min, hour, day, week, month");
    if (!KAIROS_EDIT_ICONS.includes(config.edit_button_icon ?? "sliders")) {
      throw new Error("edit_button_icon must be one of: " + KAIROS_EDIT_ICONS.join(", "));
    }
    for (const [key, modes] of [
      ["display_mode_desktop", KAIROS_MODES_SMALL],
      ["display_mode_touch", KAIROS_MODES_SMALL],
      ["display_mode_kiosk", KAIROS_MODES],
    ]) {
      if (!modes.includes(config[key] ?? "auto")) {
        throw new Error(key + " must be one of: " + modes.join(", "));
      }
    }
    if (!["small", "medium", "large"].includes(config.average_line_size ?? "small")) {
      throw new Error("average_line_size must be one of: small, medium, large");
    }
    if (!["small", "medium", "large"].includes(config.fixed_line_size ?? "small")) {
      throw new Error("fixed_line_size must be one of: small, medium, large");
    }
    if (!["horizontal", "vertical"].includes(config.heat_gradient ?? "horizontal")) {
      throw new Error("heat_gradient must be one of: horizontal, vertical");
    }
    if (!["auto", "light", "dark"].includes(config.color_scheme ?? "auto")) {
      throw new Error("color_scheme must be one of: auto, light, dark");
    }
    if (!["auto", "12", "24"].includes(String(config.time_format ?? "auto"))) {
      throw new Error("time_format must be one of: auto, 12, 24");
    }
    const isEntityId = (id) => typeof id === "string" && KAIROS_ENTITY_ID.test(id);
    // An empty value is allowed: the editor sends it when a field is cleared, and the default applies.
    for (const key of ["entity", "history_entity"]) {
      const id = config[key];
      if (id !== undefined && id !== "" && !isEntityId(id)) {
        throw new Error(`${key} must be an entity id such as sensor.name`);
      }
    }
    if (config.source !== undefined && !Object.keys(KAIROS_SOURCES).includes(config.source)) {
      throw new Error("source must be one of: " + Object.keys(KAIROS_SOURCES).join(", "));
    }
    if (config.title !== undefined && typeof config.title !== "string") {
      throw new Error("title must be text");
    }
    if (config.icon !== undefined && config.icon !== false && typeof config.icon !== "string") {
      throw new Error("icon must be text or false");
    }
    for (const key of ["fixed_label", "unit", "currency"]) {
      if (config[key] !== undefined && typeof config[key] !== "string") throw new Error(key + " must be text");
    }
    const hq = config.history_quarter_days;
    if (hq !== undefined && !(Number.isInteger(Number(hq)) && Number(hq) >= 0 && Number(hq) <= 10)) {
      throw new Error("history_quarter_days must be a whole number between 0 and 10");
    }
    if (config.entities !== undefined && !(Array.isArray(config.entities) && config.entities.every(isEntityId))) {
      throw new Error("entities must be a list of entity ids such as sensor.name");
    }
    const bw = this._n(config.best_window_hours, 0);
    if (bw < 0 || bw > 24) throw new Error("best_window_hours must be between 0 and 24");
    const pb = config.price_bands;
    if (pb !== undefined && pb !== "auto") {
      const ok =
        (Array.isArray(pb) && pb.length === 2 && pb.every((x) => Number.isFinite(Number(x)))) ||
        (pb && typeof pb === "object" && Number.isFinite(Number(pb.low)) && Number.isFinite(Number(pb.high)));
      if (!ok) throw new Error("price_bands must be 'auto', [low, high], or { low, high }");
    }
    const dec =
      config.decimals === undefined || config.decimals === null || config.decimals === ""
        ? null
        : Number(config.decimals);
    if (dec !== null && !(Number.isInteger(dec) && dec >= 0 && dec <= 6)) {
      throw new Error("decimals must be an integer between 0 and 6");
    }

    this._config = {
      ...KAIROS_DEFAULTS,
      ...config,
      day,
      chart_style: style,
      view,
      period,
      decimals: dec,
    };
    this._ui = {};
    this._hist = {
      days: {},
      months: {},
      hours: {},
      req: {},
      series: {},
      err: null,
      pending: 0,
      earliest: null,
    };
    this._calOpen = false;
    this._renderKey = "";
    this._ctlKey = "";
    this._hover = null;
    this._pinned = null;
    this._showData = false;
    this._update();
  }

  set hass(hass) {
    const prev = this._hass;
    this._hass = hass;
    if (prev && this._config && this._sameInputs(prev, hass)) return;
    this._update();
  }

  /** The edit button and the edit link are for administrators only (a missing user, as in tests, counts as allowed). */
  _canEdit() {
    const user = this._hass && this._hass.user;
    return !(user && user.is_admin === false);
  }

  /**
   * Path of this card in the dashboard, exposed by the edit-mode wrapper of Home Assistant (null outside the edit
   * mode).
   */
  _cardPath() {
    for (let n = this; n; n = n.parentNode || n.host) {
      if (Array.isArray(n.path) && n.path.length >= 2 && n.path.every(Number.isInteger)) return n.path;
    }
    return null;
  }

  /**
   * Experimental: opens the Home Assistant card editor. Home Assistant has no public API for this. The card path is
   * only known in the dashboard edit mode, and the card cannot be clicked there. So the first press turns the edit
   * mode on
   * (`?edit=1`) and then waits, also in a card that is created again, until the path shows up; the internal
   * `ll-edit-card` event is then fired with it.
   */
  _openEditor() {
    if (this._cardPath()) {
      kairosEditorPending = Date.now();
      this._resumeEditor();
      return;
    }
    kairosEditorPending = Date.now();
    const url = new URL(window.location.href);
    url.searchParams.set("edit", "1");
    window.history.pushState(null, "", url.pathname + url.search + url.hash);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    this._resumeEditor();
  }

  /** Fires `ll-edit-card` once the card path is known, for up to five seconds after the button press. */
  _resumeEditor() {
    clearTimeout(this._editTimer);
    if (!kairosEditorPending || !this.isConnected) return;
    if (Date.now() - kairosEditorPending > 5000) {
      kairosEditorPending = 0;
      return;
    }
    const path = this._cardPath();
    if (path) {
      kairosEditorPending = 0;
      this.dispatchEvent(new CustomEvent("ll-edit-card", { detail: { path }, bubbles: true, composed: true }));
      return;
    }
    this._editTimer = setTimeout(() => this._resumeEditor(), 200);
  }

  /** Change detection: the DOM only updates when a relevant entity, locale, time zone, or theme changed. */
  _sameInputs(a, b) {
    const ids = [this._config.entity, ...(Array.isArray(this._config.entities) ? this._config.entities : [])];
    return (
      ids.every((id) => a.states && b.states && a.states[id] === b.states[id]) &&
      a.language === b.language &&
      (a.locale && a.locale.language) === (b.locale && b.locale.language) &&
      (a.locale && a.locale.time_format) === (b.locale && b.locale.time_format) &&
      (a.config && a.config.time_zone) === (b.config && b.config.time_zone) &&
      (a.themes && a.themes.darkMode) === (b.themes && b.themes.darkMode)
    );
  }

  connectedCallback() {
    document.addEventListener("keydown", this._onDocKey);
    if (typeof ResizeObserver !== "undefined") {
      // Only a width change matters; the layout depends on the width alone. Reacting to height changes would make the
      // card re-render after every one of its own re-renders, which fights the page scroll.
      this._roWidth = null;
      this._ro = new ResizeObserver((entries) => {
        const w = Math.round(entries[entries.length - 1].contentRect.width);
        if (w === this._roWidth) return;
        this._roWidth = w;
        this._onResize();
      });
      this._ro.observe(this);
    } else {
      window.addEventListener("resize", this._onResize);
    }
    if (window.matchMedia) {
      this._mql = window.matchMedia("(prefers-color-scheme: dark)");
      if (this._mql.addEventListener) this._mql.addEventListener("change", this._onScheme);
    }
    this._scheduleTick();
    this._scheduleShift();
    this._scheduleClock();
    this._update();
    this._resumeEditor();
  }

  disconnectedCallback() {
    clearTimeout(this._editTimer);
    if (this._ro) this._ro.disconnect();
    this._ro = null;
    window.removeEventListener("resize", this._onResize);
    document.removeEventListener("pointerdown", this._onDocDown, true);
    document.removeEventListener("keydown", this._onDocKey);
    this._calOpen = false;
    if (this._mql && this._mql.removeEventListener) this._mql.removeEventListener("change", this._onScheme);
    this._mql = null;
    [this._idle, this._tick, this._shift, this._clock, this._announceT].forEach((t) => clearTimeout(t));
    this._idle = this._tick = this._shift = this._clock = this._announceT = null;
    if (this._raf) cancelAnimationFrame(this._raf);
    if (this._selRaf) cancelAnimationFrame(this._selRaf);
    this._raf = this._selRaf = 0;
  }

  getCardSize() {
    return this._eff().view === "price" ? 12 : 9;
  }

  getGridOptions() {
    return { columns: "full", rows: "auto", min_columns: 6, min_rows: 4 };
  }

  /* ------------------------------------------------------------------ timers */

  /** Refreshes the "now" marker at the next quarter-hour boundary instead of using a drifting interval. */
  _scheduleTick() {
    clearTimeout(this._tick);
    const q = 900000;
    this._tick = setTimeout(
      () => {
        this._update();
        this._scheduleTick();
      },
      q - (Date.now() % q) + 250,
    );
  }

  /** Keeps the "Now 10:00" clock in the summary current: updates the text at every full minute, no re-render. */
  _scheduleClock() {
    clearTimeout(this._clock);
    this._clock = setTimeout(
      () => {
        const cap = this.shadowRoot.getElementById("cap");
        if (cap && cap.dataset.live) cap.textContent = this._nowText();
        // The countdown of the cheapest summary follows the clock; the quarter-hour refresh replaces it at the end.
        const cd = this.shadowRoot.getElementById("cd");
        if (cd) cd.textContent = this._t(cd.dataset.k, { t: this._durText(Number(cd.dataset.t) - Date.now()) });
        this._scheduleClock();
      },
      60000 - (Date.now() % 60000) + 50,
    );
  }

  _nowText() {
    return `${this._t("now")} ${this._hhmm(new Date())}`;
  }

  /**
   * Burn-in protection for wall panels: every five minutes the content moves by up to 4 px in each direction. It only
   * moves with `pixel_shift` in the large and kiosk display modes; otherwise it returns to its place.
   */
  _scheduleShift() {
    clearTimeout(this._shift);
    this._shift = setTimeout(() => {
      const on = this._config && this._config.pixel_shift && ["large", "kiosk"].includes(this._mode);
      const r = () => (on ? Math.round((Math.random() * 2 - 1) * 4) : 0);
      this._el.root.style.setProperty("--sx", r() + "px");
      this._el.root.style.setProperty("--sy", r() + "px");
      this._scheduleShift();
    }, 300000);
  }

  /** Restarts the idle timer: a hovered or pinned slot is released after KAIROS_IDLE_MS. */
  _touch() {
    clearTimeout(this._idle);
    this._idle = null;
    if (this._hover === null || this._hover === undefined) return;
    this._idle = setTimeout(() => {
      this._idle = null;
      this._hover = null;
      this._pinned = null;
      this._show(null);
    }, KAIROS_IDLE_MS);
  }

  /* ------------------------------------------------------------------ shell and environment */

  _buildShell() {
    this.shadowRoot.innerHTML =
      `<style id="tok"></style><style>${KAIROS_CSS}</style><ha-card><div class="kairos" id="root">` +
      `<div class="r head" id="head"></div><div class="r sum" id="sum"></div><div class="r ctl" id="ctl"></div>` +
      `<div class="chart" id="chart"></div><div class="r stats" id="stats"></div>` +
      `<div class="r extra" id="extra"></div><div class="r data" id="data"></div>` +
      `<div class="r foot" id="foot"></div></div></ha-card>`;
    const q = (id) => this.shadowRoot.getElementById(id);
    this._el = {
      root: q("root"),
      tok: q("tok"),
      head: q("head"),
      sum: q("sum"),
      ctl: q("ctl"),
      chart: q("chart"),
      stats: q("stats"),
      extra: q("extra"),
      data: q("data"),
      foot: q("foot"),
    };
    const root = this._el.root;
    root.addEventListener("click", (e) => this._onClick(e));
    root.addEventListener("pointerover", (e) => this._onCellHover(e, true));
    root.addEventListener("pointerout", (e) => this._onCellHover(e, false));
    root.addEventListener("keydown", (e) => this._onKey(e));
    const chart = this._el.chart;
    chart.addEventListener("pointerdown", (e) => this._onPointerDown(e));
    chart.addEventListener("pointermove", (e) => this._onPointerMove(e));
    chart.addEventListener("pointerup", (e) => this._onPointerUp(e));
    chart.addEventListener("pointercancel", (e) => this._onPointerUp(e, true));
    chart.addEventListener("pointerleave", (e) => this._onPointerLeave(e));
    chart.addEventListener("wheel", (e) => this._onWheel(e), { passive: false });
  }

  /** Resolves color scheme, display mode, font scale, and the pixel width of the chart cell. */
  _measure() {
    const cfg = this._config;
    const hw = this.getBoundingClientRect().width || this.clientWidth || 0;
    const device = cfg.kiosk ? "kiosk" : this._coarse() ? "touch" : "desktop";
    let mode = cfg["display_mode_" + device] || "auto";
    if (mode === "auto") {
      if (!hw) mode = "regular";
      else if (hw < 720) mode = "compact";
      else if (device !== "kiosk") mode = "regular";
      else mode = hw > 1600 ? "kiosk" : hw > 1024 ? "large" : "regular";
    }
    this._mode = mode;
    this._el.root.setAttribute("data-mode", mode);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    this._k = (rem / 16) * { compact: 1, regular: 1, large: 1.25, kiosk: 1.5 }[mode];

    let scheme = cfg.color_scheme;
    if (scheme !== "light" && scheme !== "dark") {
      const dm = this._hass && this._hass.themes && this._hass.themes.darkMode;
      scheme =
        typeof dm === "boolean"
          ? dm
            ? "dark"
            : "light"
          : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    }
    this._scheme = scheme;
    const auto = (cfg.color_scheme || "auto") === "auto";
    const key = scheme + "|" + auto;
    if (key !== this._tokKey) {
      this._tokKey = key;
      this._el.tok.textContent = kairosTokens(scheme, auto);
    }
    this._el.root.setAttribute("data-scheme", scheme);

    let cw = this._el.chart.clientWidth;
    if (!cw) {
      const pad = { compact: 16, regular: 20, large: 28, kiosk: 32 }[mode];
      const inner = (hw || 360) - 2 * pad;
      cw = mode === "large" || mode === "kiosk" ? ((inner - 32) * 13) / 18 : inner;
    }
    this._cw = Math.max(240, Math.round(cw));
  }
}
