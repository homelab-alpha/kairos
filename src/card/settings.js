// Settings and data access: VAT, the effective price, the entity, and the cheapest slots. Mixed into KairosCard (see
// card/assemble.js).

class KairosCardSettings {
  /* ------------------------------------------------------------------ settings and data access */

  _entityId() {
    const c = this._config;
    const ids = [c.entity, ...(Array.isArray(c.entities) ? c.entities : [])].filter(Boolean);
    const states = (this._hass && this._hass.states) || {};
    for (const id of ids) {
      const s = states[id];
      if (s && s.state !== "unavailable" && s.state !== "unknown") return id;
    }
    return ids[0] || KAIROS_DEFAULTS.entity;
  }

  /** True when the tomorrow attribute holds price data. */
  _hasTomorrow() {
    const st = this._hass && this._hass.states && this._hass.states[this._entityId()];
    return !!st && Array.isArray(st.attributes && st.attributes.tomorrow) && st.attributes.tomorrow.length > 0;
  }

  /**
   * Effective settings: interactive controls override the configured defaults.
   * style: "bar" | "line" | "auto"; view: "price" | "heatmap" | "breakdown".
   */
  _eff() {
    const c = this._config;
    const style = this._ui.chart_type || { auto: "auto", bars: "bar", line: "line" }[c.chart_style];
    const view = this._ui.view || c.view;
    const breakdown = view === "breakdown";
    const rangeCfg = KAIROS_RANGES.includes(c.day) ? c.day : null;
    let day = this._ui.day || (rangeCfg ? "today" : c.day);
    if (!this._ui.day && c.auto_advance_tomorrow && this._hasTomorrow()) day = "tomorrow";
    // A tomorrow selection falls back to today when the data disappears (for example after midnight).
    if (this._ui.day === "tomorrow" && !this._hasTomorrow()) day = "today";
    // A range (week, month, year, quarter) replaces the single day.
    const range = this._ui.day
      ? null
      : this._ui.range === "custom" && !this._customSpan()
        ? null
        : this._ui.range || rangeCfg;
    if (range) day = range;
    return {
      style,
      view,
      // Data without quarter-hour prices (older history, ranges) is always shown per hour or coarser.
      period: range
        ? this._rangeRes(range)
        : this._hourOnly
          ? "hour"
          : this._ui.period === "hour" || this._ui.period === "15min"
            ? this._ui.period
            : this._dayPeriod(c.period),
      heat: view === "heatmap",
      vat: breakdown ? true : this._ui.vat !== undefined ? this._ui.vat === "true" : !!c.vat,
      day,
      range,
    };
  }

  /** The cheapest slots are marked for today and tomorrow only (not for other days, history, or ranges). */
  _cheapestApplies() {
    const eff = this._eff();
    if (eff.view !== "heatmap" || eff.range) return false;
    const name = this._isDateKey(eff.day) ? this._nameOfDate(this._dayParts(eff.day)) : eff.day;
    return name === "today" || name === "tomorrow";
  }

  /** Effective number of cheapest quarters (heatmap view, today and tomorrow only; 0 = off). */
  _cheapest() {
    if (!this._cheapestApplies()) return 0;
    const v = this._ui.cheapest !== undefined ? this._ui.cheapest : this._config.cheapest_quarters;
    const n = Math.round(Number(v));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }
}
