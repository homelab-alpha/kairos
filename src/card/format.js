// Locale, time zone, and the formatting of times, numbers, and prices. Mixed into KairosCard (see card/assemble.js).

class KairosCardFormat {
  /* ------------------------------------------------------------------ locale and formatting */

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

  /** Translation lookup with fallback to English, then to the key itself. */
  _t(key, vars) {
    const d = KAIROS_I18N[this._lang()] || KAIROS_I18N.en;
    let s = d[key] !== undefined ? d[key] : KAIROS_I18N.en[key] !== undefined ? KAIROS_I18N.en[key] : key;
    if (vars) Object.keys(vars).forEach((k) => (s = s.split("{" + k + "}").join(vars[k])));
    return s;
  }

  /** Like `_t`, but escaped for HTML content and attributes; use it for every translation placed in markup. */
  _th(key, vars) {
    return kairosEsc(this._t(key, vars));
  }

  _tz() {
    return (this._hass && this._hass.config && this._hass.config.time_zone) || undefined;
  }

  _cached(key, make) {
    if (!this._cache[key]) this._cache[key] = make();
    return this._cache[key];
  }

  _nf(min, max) {
    const loc = this._loc();
    return this._cached(`nf|${loc}|${min}|${max}`, () => {
      const o = { minimumFractionDigits: min, maximumFractionDigits: max };
      try {
        return new Intl.NumberFormat(loc, o);
      } catch (err) {
        return new Intl.NumberFormat("en", o);
      }
    });
  }

  _hour12() {
    // The `time_format` option (auto | 12 | 24) wins; `auto` follows the Home Assistant profile.
    const own = String(this._config && this._config.time_format);
    if (own === "12") return true;
    if (own === "24") return false;
    const tf = this._hass && this._hass.locale && this._hass.locale.time_format;
    return tf === "12" ? true : tf === "24" ? false : undefined;
  }

  _dtf(name, extra) {
    const loc = this._loc();
    const tz = this._tz();
    const h12 = this._hour12();
    return this._cached(`dt|${name}|${loc}|${tz}|${h12}`, () => {
      const o = { timeZone: tz, ...extra };
      if (h12 === true) o.hour12 = true;
      else if (h12 === false) o.hourCycle = "h23";
      try {
        return new Intl.DateTimeFormat(loc, o);
      } catch (err) {
        return new Intl.DateTimeFormat("en-GB", { ...o, timeZone: undefined });
      }
    });
  }

  /** Local hour and minute in the Home Assistant time zone (24 h, used for grouping and tick positions). */
  _localParts(date) {
    const tz = (this._hass && this._hass.config && this._hass.config.time_zone) || "";
    if (!this._tzFormat || this._tzKey !== tz) {
      this._tzFormat = new Intl.DateTimeFormat("en-GB", {
        timeZone: tz || undefined,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      });
      this._tzKey = tz;
    }
    const parts = this._tzFormat.formatToParts(date);
    const get = (t) => parseInt(parts.find((p) => p.type === t).value, 10);
    return { hour: get("hour") % 24, minute: get("minute") };
  }

  _tzName(date) {
    try {
      const part = new Intl.DateTimeFormat("en-GB", {
        timeZone: this._tz(),
        timeZoneName: "short",
      })
        .formatToParts(date)
        .find((p) => p.type === "timeZoneName");
      return part ? part.value : "";
    } catch (err) {
      return "";
    }
  }

  /**
   * "A" for the first pass and "B" for the second pass of the hour that repeats when the clock goes back (like the
   * power market writes 02A and 02B), else "". The same clock time one hour earlier or later tells which pass it is.
   */
  _dstMark(date) {
    const t = date.getTime();
    if (!Number.isFinite(t)) return "";
    const tz = this._tz() || "";
    if (this._markTz !== tz) {
      this._markTz = tz;
      this._marks = new Map();
    }
    const bucket = Math.floor(t / 36e5);
    if (this._marks.has(bucket)) return this._marks.get(bucket);
    const a = this._localParts(date);
    const same = (ms) => {
      const b = this._localParts(new Date(t + ms));
      return a.hour === b.hour && a.minute === b.minute;
    };
    const mark = same(36e5) ? "A" : same(-36e5) ? "B" : "";
    this._marks.set(bucket, mark);
    return mark;
  }

  _hhmm(date) {
    return this._dtf("hm", { hour: "2-digit", minute: "2-digit" }).format(date) + this._dstMark(date);
  }

  /** Axis label: "02:00" / "2:00 AM" by default; `axis_minutes: false` gives "02", `axis_am_pm: false` drops AM/PM. */
  _hourLabel(date) {
    const mins = this._config.axis_minutes !== false;
    const f = mins ? this._dtf("hm", { hour: "2-digit", minute: "2-digit" }) : this._dtf("h2", { hour: "2-digit" });
    const mark = this._dstMark(date);
    if (this._config.axis_am_pm !== false) return f.format(date) + mark;
    return (
      f
        .formatToParts(date)
        .filter((p) => p.type !== "dayPeriod")
        .map((p) => p.value)
        .join("")
        .trim() + mark
    );
  }

  _pad(n) {
    return String(n).padStart(2, "0");
  }

  _esc(value) {
    return kairosEsc(value);
  }

  _decs() {
    const p = this._p;
    return p.dec !== null ? p.dec : p.ct ? 1 : 3;
  }

  /** Plain number in the display unit (ct or major currency), locale aware. */
  _numText(x) {
    const d = this._decs();
    return this._nf(d, d).format(this._p.ct ? x * 100 : x);
  }

  _cur(x, dec) {
    const p = this._p;
    const loc = this._loc();
    if (this._config.currency_display === "none") return this._nf(dec, dec).format(x);
    const f = this._cached(`cf|${loc}|${p.code}|${dec}|${this._config.currency_display}`, () => {
      try {
        return new Intl.NumberFormat(loc, {
          style: "currency",
          currency: p.code,
          minimumFractionDigits: dec,
          maximumFractionDigits: dec,
          currencyDisplay: this._config.currency_display === "code" ? "code" : "symbol",
        });
      } catch (err) {
        return { format: (v) => p.code + " " + this._nf(dec, dec).format(v) };
      }
    });
    return f.format(x);
  }

  _ctLabel() {
    return String(this._p.unit).split("/")[0] || "ct";
  }

  /** Short price with unit: "12,5 ct" or "\u20AC 0,125". */
  _fmt(x) {
    const p = this._p;
    if (p.ct && x >= 1) return this._cur(x, 2);
    if (p.ct) return this._numText(x) + " " + this._ctLabel();
    return this._cur(x, this._decs());
  }

  /** Splits a formatted price into [value, unit]; the unit is empty for currency amounts. */
  _valueParts(x) {
    return this._p.ct && x < 1 ? [this._numText(x), this._p.unit] : [this._fmt(x), ""];
  }

  /** Price with the full unit ("37,5 ct/kWh"); amounts of one currency unit or more keep the currency format. */
  _fmtU(x) {
    return this._p.ct && x < 1 ? this._numText(x) + " " + this._p.unit : this._fmt(x);
  }

  _pctDiff(v, ref) {
    if (!Number.isFinite(v) || !Number.isFinite(ref) || !(ref > 0)) return null;
    return Math.round((v / ref - 1) * 1000) / 10;
  }

  _pctText(d) {
    return this._nf(1, 1).format(Math.abs(d)) + "%";
  }

  /** Parses a config/state value to a number; returns "fallback" when empty or invalid. */
  _n(v, fallback = 0) {
    if (v === null || v === undefined || v === "") return fallback;
    const n = parseFloat(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : fallback;
  }

  _opacity(key) {
    const v = this._n(this._config[key], KAIROS_DEFAULTS[key]);
    return Math.max(0, Math.min(100, v)) / 100;
  }

  /**
   * VAT multiplier: 1 when VAT is excluded; otherwise vat_rate, default 1.21. A value of 2 or more is a percentage
   * (21 means 21%), a smaller one is the multiplier itself (1.21).
   */
  _vatMul() {
    if (!this._eff().vat) return 1;
    let r = this._n(this._config.vat_rate, 1.21);
    if (r >= 2) r = 1 + r / 100;
    return r > 0 ? r : 1;
  }

  /** vat true: (base + energy_tax + surcharge) * vat multiplier; vat false: bare base price. */
  _price(base) {
    const c = this._config;
    if (!this._eff().vat) return base;
    return (base + this._n(c.energy_tax) + this._n(c.surcharge)) * this._vatMul();
  }
}
