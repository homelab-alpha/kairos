// Ranges (week, month, year, quarters) and their series. Mixed into KairosCard (see card/assemble.js).

class KairosCardRanges {
  /* ---------------------------------------------------------------- ranges (week, month, year, quarters) */

  /** Local midnight (ms) of a date in the Home Assistant time zone. */
  _dayStart(p) {
    p = this._addDays(p, 0);
    const key = this._key(p);
    return this._cached(`ds|${this._tz()}|${key}`, () => {
      const from = Date.UTC(p.y, p.m, p.d) - 14 * 36e5;
      for (let t = from; t < from + 40 * 36e5; t += 9e5) if (this._key(this._ymd(new Date(t))) === key) return t;
      return Date.UTC(p.y, p.m, p.d);
    });
  }

  /**
   * Year of quarter q (1-4): the current year once that quarter has started and has data, otherwise the previous
   * year. Null when neither year has data for the quarter.
   */
  _quarterYear(q) {
    const t = this._ymd(new Date());
    for (let yy = t.y; yy >= t.y - 1; yy--) {
      // A quarter that has started is shown (the current one is partial); one that has not started uses last year.
      if (this._dayStart({ y: yy, m: 3 * (q - 1), d: 1 }) > Date.now()) continue;
      const has = [0, 1, 2].some(
        (i) => this._hist.months[`${yy}-${String(3 * (q - 1) + i + 1).padStart(2, "0")}`] !== undefined,
      );
      if (has) return yy;
    }
    return null;
  }

  /** A range option is only offered when its data is present. */
  _rangeAvailable(key) {
    const t = this._ymd(new Date());
    const avg = this._attrAverages();
    const has = (off) => avg[this._key(this._addDays(t, off))] !== undefined;
    if (key === "today") return has(0);
    if (key === "tomorrow") return has(1);
    if (["week", "month"].includes(key)) return has(0);
    if (key === "year") return Object.keys(this._hist.months).some((k) => k.startsWith(`${t.y}-`));
    if (/^q[1-4]$/.test(key)) return this._quarterYear(Number(key[1])) !== null;
    return false;
  }

  /** Selected custom period as { from, to } day parts, or null. */
  _customSpan() {
    const c = this._ui.custom;
    if (!c || !this._isDateKey(c.from) || !this._isDateKey(c.to)) return null;
    return { from: this._dayParts(c.from), to: this._dayParts(c.to) };
  }

  /** Length of the custom period in days. */
  _customDays() {
    const c = this._customSpan();
    return c ? Math.round((this._utc(c.to) - this._utc(c.from)) / 864e5) + 1 : 1;
  }

  /** Period options that apply to a view: a day, or a range (week, month, year, quarter, custom). */
  _periodChoices(range) {
    if (!range) return this._hourOnly ? ["hour"] : ["15min", "hour"];
    if (range === "week") return ["hour", "day"];
    if (range === "year") return ["week", "month"];
    if (/^q[1-4]$/.test(range)) return ["day", "week", "month"];
    if (range === "custom") {
      const n = this._customDays();
      return n <= 14 ? ["hour", "day"] : n <= 92 ? ["day", "week"] : ["week", "month"];
    }
    return ["day", "week"];
  }

  /** Resolution of a range: the chosen one when it applies, otherwise the default of that range. */
  _rangeRes(key) {
    const choices = this._periodChoices(key);
    if (choices.includes(this._ui.res)) return this._ui.res;
    // The start day of the configuration uses the configured period when it applies to that range.
    if (!this._ui.res && key === this._config.day && choices.includes(this._config.period)) return this._config.period;
    if (key === "custom") return choices[0];
    return key === "week" ? "hour" : key === "year" || /^q[1-4]$/.test(key) ? "week" : "day";
  }

  /** Monday 00:00 of the week that contains an instant. */
  _weekStart(ms) {
    const p = this._ymd(new Date(ms + 12 * 36e5));
    const dow = (new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay() + 6) % 7;
    return this._dayStart(this._addDays(p, -dow));
  }

  /** Periods the range is stepped away from the current one (0 = current, -1 = one period back). */
  _rangeOffset() {
    return Math.min(0, Math.round(Number(this._ui.rangeOffset)) || 0);
  }

  /** Short date ("Oct 19"), optionally with the year. */
  _mdText(ms, y) {
    return this._dtf(
      y ? "mdy" : "md",
      y ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" },
    ).format(new Date(ms));
  }

  /** ISO week number of an instant. */
  _weekNo(ms) {
    return this._isoWeek(this._ymd(new Date(ms + 12 * 36e5)));
  }

  /** ISO week number of a date (y, m, d). */
  _isoWeek(p) {
    const d = new Date(Date.UTC(p.y, p.m, p.d));
    d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7)); // Thursday of this week
    const thursday = d.valueOf();
    d.setUTCMonth(0, 1);
    if (d.getUTCDay() !== 4) d.setUTCMonth(0, 1 + ((4 - d.getUTCDay() + 7) % 7));
    return 1 + Math.ceil((thursday - d.valueOf()) / 604800000);
  }

  /**
   * Label of a range: This week, Last week, Week 41; This month, Last month, September 2026; This year, Last year,
   * 2024; First quarter 2026. `plain` ignores the step (used by the list).
   */
  _rangeLabel(key, plain) {
    const off = plain ? 0 : this._rangeOffset();
    const sp = off ? this._rangeSpec(key, off) : null;
    const a = sp ? this._ymd(new Date(sp.start + 12 * 36e5)) : null;
    if (/^q[1-4]$/.test(key)) {
      const y = sp ? a.y : this._quarterYear(Number(key[1]));
      // The year is left out for the current year.
      return `${this._t("quarter_" + key[1])}${y && y !== this._ymd(new Date()).y ? " " + y : ""}`;
    }
    if (key === "custom") return this._t("custom_range");
    if (!sp) return this._t(key);
    if (key === "week") return off === -1 ? this._t("last_week") : this._t("week_n", { n: this._isoWeek(a) });
    if (key === "month") {
      return off === -1
        ? this._t("last_month")
        : (a.y === this._ymd(new Date()).y
            ? this._dtf("monly", { month: "long" })
            : this._dtf("mon", { month: "long", year: "numeric" })
          ).format(new Date(sp.start + 12 * 36e5));
    }
    if (key === "year") return off === -1 ? this._t("last_year") : String(a.y);
    return this._t(key);
  }

  /** Whether the range can be stepped one period back: its data must exist (recorder history). */
  _canStepRange(eff) {
    const off = this._rangeOffset();
    const sp = this._rangeSpec(eff.range, off - 1);
    if (!sp) return false;
    const e = this._hist.earliest;
    return !e || this._key(this._ymd(new Date(sp.end - 1))) >= e;
  }

  /** Time span and resolution of a range: { kind: hours | days | months, res: quarter | hour | day | month }. */
  _rangeSpec(key, off = this._rangeOffset()) {
    const now = Date.now();
    const today = this._ymd(new Date());
    const lastEnd = this._dayStart(this._addDays(this._lastDay(), 1));
    const ds = (p) => this._dayStart(p);
    if (key === "custom") {
      const c = this._customSpan();
      if (!c) return null;
      const n = this._customDays();
      const first = this._addDays(c.from, n * off);
      const res = this._rangeRes(key);
      return {
        key,
        kind: res === "month" ? "months" : "days",
        res,
        start: ds(first),
        end: ds(this._addDays(first, n)),
      };
    }
    if (key === "week") {
      const dow = (new Date(Date.UTC(today.y, today.m, today.d)).getUTCDay() + 6) % 7;
      const first = this._addDays(today, -dow + 7 * off);
      return {
        key,
        kind: "days",
        res: this._rangeRes(key),
        start: ds(first),
        end: off ? ds(this._addDays(first, 7)) : lastEnd,
      };
    }
    if (key === "month") {
      const first = this._addDays({ y: today.y, m: today.m + off, d: 1 }, 0);
      const next = { y: first.y, m: first.m + 1, d: 1 };
      return {
        key,
        kind: "days",
        res: this._rangeRes(key),
        start: ds(first),
        end: off ? ds(next) : lastEnd,
      };
    }
    if (key === "year") {
      const y = today.y + off;
      const res = this._rangeRes(key);
      return {
        key,
        kind: res === "month" ? "months" : "days",
        res,
        start: ds({ y, m: 0, d: 1 }),
        end: off ? ds({ y: y + 1, m: 0, d: 1 }) : now,
      };
    }
    if (/^q[1-4]$/.test(key)) {
      const q = Number(key[1]);
      const base = this._quarterYear(q);
      if (base === null) return null;
      const yy = base + off;
      const res = this._rangeRes(key);
      return {
        key,
        kind: res === "month" ? "months" : "days",
        res,
        start: ds({ y: yy, m: 3 * (q - 1), d: 1 }),
        end: ds({ y: yy, m: 3 * q, d: 1 }),
      };
    }
    return null;
  }

  _bucketEnd(res, t) {
    if (res === "hour") return t + 36e5;
    const p = this._ymd(new Date(t + 12 * 36e5));
    if (res === "week") return this._dayStart(this._addDays(p, 7));
    return res === "day" ? this._dayStart(this._addDays(p, 1)) : this._dayStart({ y: p.y, m: p.m + 1, d: 1 });
  }

  /** Statistics (older periods) of a range; the results are cached per range and resolution. */
  _loadSeries(sig, spec) {
    this._histRun(`s:${sig}`, async () => {
      const cap = this._dayStart(this._ymd(new Date()));
      const end = spec.res === "month" ? spec.end : Math.min(spec.end, cap);
      const from = spec.res === "week" ? this._weekStart(spec.start) : spec.start;
      const rows = end > from ? (await this._callStats(spec.res, from, end)) || [] : [];
      this._hist.series[sig] = rows.map((r) => ({ t: r.t, mean: r.mean }));
    });
  }

  /**
   * Rows { start, end, energy_price } of a range, or null while the history is still loading. Long-term statistics
   * are combined with the attributes of today and tomorrow, aggregated to hours, days, or months.
   */
  _rangeRows(spec, attrs) {
    const quarters = [];
    ["today", "tomorrow"].forEach((d) =>
      (Array.isArray(attrs[d]) ? attrs[d] : []).forEach((p) => {
        const ms0 = Date.parse(p && p.start);
        const ms1 = Date.parse(p && p.end);
        const base = this._n(p && p.energy_price, NaN);
        if (
          Number.isFinite(ms0) &&
          Number.isFinite(ms1) &&
          Number.isFinite(base) &&
          ms0 >= spec.start &&
          ms0 < spec.end
        ) {
          quarters.push({ ms0, ms1, base });
        }
      }),
    );
    const iso = (t) => new Date(t).toISOString();
    const sig = `${spec.key}|${spec.res}|${spec.start}${spec.key === "custom" ? `|${spec.end}` : ""}`;
    const stat = this._hist.series[sig];
    if (!stat) {
      this._loadSeries(sig, spec);
      return null;
    }
    const map = new Map();
    stat.forEach((r) => map.set(r.t, r.mean));
    const lo = spec.res === "week" ? this._weekStart(spec.start) : spec.start;
    if (spec.res !== "month") {
      const bucket = (ms) =>
        spec.res === "hour"
          ? Math.floor(ms / 36e5) * 36e5
          : spec.res === "week"
            ? this._weekStart(ms)
            : this._dayStart(this._ymd(new Date(ms)));
      const groups = new Map();
      quarters.forEach((q) => {
        const b = bucket(q.ms0);
        groups.set(b, [...(groups.get(b) || []), q.base]);
      });
      groups.forEach((g, b) => map.set(b, g.reduce((a, x) => a + x, 0) / g.length));
    }
    return [...map.keys()]
      .filter((t) => t >= lo && t < spec.end)
      .sort((a, b) => a - b)
      .map((t) => ({
        start: iso(t),
        end: iso(this._bucketEnd(spec.res, t)),
        energy_price: map.get(t),
      }));
  }

  /** Date or time of an instant, in the form that fits the current range (time, date, date and time, or month). */
  _stampMs(ms) {
    const d = new Date(ms);
    if (this._kind === "months") return this._dtf("mon", { month: "long", year: "numeric" }).format(d);
    if (this._res === "day" || this._res === "week" || this._multi) {
      const date = this._dtf("wmd", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(d);
      return this._res === "day" || this._res === "week" ? date : `${date} ${this._hhmm(d)}`;
    }
    return this._hhmm(d);
  }

  _rangesHtml(eff) {
    const groups = [
      ["grp_days", ["tomorrow", "today", "week", "month", "year"]],
      ["grp_quarters", ["q1", "q2", "q3", "q4"]],
    ];
    return groups
      .map(([g, keys]) => {
        const avail = keys.filter((k) => this._rangeAvailable(k));
        if (g === "grp_quarters") {
          // Quarters: one segmented control (Q1-Q4); the accessible name is the visible text and the full name.
          if (!avail.length) return "";
          const btns = avail
            .map((k) => {
              const full = this._esc(this._rangeLabel(k, true));
              return (
                `<button type="button" class="qb" data-r="${k}" aria-pressed="${k === eff.day}" ` +
                `aria-label="Q${k[1]}, ${full}" title="${full}">Q${k[1]}</button>`
              );
            })
            .join("");
          return (
            `<div class="rg rq" role="group" aria-label="${this._esc(this._t(g))}">` +
            `<div class="sh">${this._esc(this._t(g))}</div><div class="qs" style="--n:${avail.length}">${btns}</div>` +
            `</div>`
          );
        }
        const rows = avail.map((k) => {
          const on = k === eff.day;
          return (
            `<button type="button" class="rb" data-r="${k}" aria-pressed="${on}">` +
            `<span>${this._esc(this._rangeLabel(k, true))}</span>` +
            `${on ? kairosIcon("check") : ""}</button>`
          );
        });
        return rows.length
          ? `<div class="rg" role="group" aria-label="${this._esc(this._t(g))}">${rows.join("")}</div>`
          : "";
      })
      .join("");
  }

  _pickRange(key) {
    const isDay = ["today", "yesterday", "tomorrow"].includes(key);
    this._ui = isDay
      ? {
          ...this._ui,
          day: key,
          range: undefined,
          rangeOffset: 0,
          res: undefined,
          period: undefined,
        }
      : {
          ...this._ui,
          range: key,
          day: undefined,
          rangeOffset: 0,
          res: undefined,
          period: undefined,
        };
    this._hover = null;
    this._pinned = null;
    this._calOpen = false;
    document.removeEventListener("pointerdown", this._onDocDown, true);
    this._update();
    const l = this.shadowRoot.getElementById("cbtn");
    if (l) l.focus({ preventScroll: true });
  }

  _probeHistory() {
    const y = this._ymd(new Date()).y;
    this._loadMonths(y - 1, y);
  }
}
