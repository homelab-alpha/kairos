// Price history from Home Assistant: recorder statistics and the history WebSocket. Mixed into KairosCard (see
// card/assemble.js).

class KairosCardHistory {
  /* ---------------------------------------------------------------- price history (recorder statistics) */

  /** Average price per day (today, tomorrow, yesterday) from the sensor attributes, keyed by "YYYY-MM-DD". */
  _attrAverages() {
    const st = this._hass && this._hass.states && this._hass.states[this._entityId()];
    const attrs = (st && st.attributes) || {};
    const out = {};
    ["today", "tomorrow"].forEach((d) => {
      const rows = (Array.isArray(attrs[d]) ? attrs[d] : []).filter(
        (p) => p && Number.isFinite(Date.parse(p.start)) && Number.isFinite(this._n(p.energy_price, NaN)),
      );
      if (!rows.length) return;
      const avg = rows.reduce((a, p) => a + this._price(this._n(p.energy_price)), 0) / rows.length;
      out[this._key(this._ymd(new Date(rows[0].start)))] = avg;
    });
    return out;
  }

  /** Reads long-term statistics (mean) of the history entity; null when unavailable. */
  async _callStats(period, startMs, endMs) {
    const id = this._config.history_entity;
    if (!id || !this._hass || !this._hass.callWS) {
      this._hist.err = "history is not available";
      return null;
    }
    try {
      const res = await this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: new Date(startMs).toISOString(),
        end_time: new Date(endMs).toISOString(),
        statistic_ids: [id],
        period,
        types: ["mean"],
      });
      this._hist.err = null;
      return ((res && res[id]) || [])
        .map((r) => ({
          t: typeof r.start === "number" ? r.start : Date.parse(r.start),
          mean: r.mean,
        }))
        .filter((r) => Number.isFinite(r.t) && Number.isFinite(r.mean));
    } catch (err) {
      this._hist.err = String((err && err.message) || err);
      return null;
    }
  }

  /** Runs a history request once per signature and refreshes the calendar (and day view) when it completes. */
  _histRun(sig, job) {
    if (this._hist.req[sig]) return;
    this._hist.req[sig] = true;
    this._hist.pending += 1;
    Promise.resolve()
      .then(job)
      .catch(() => {})
      .then(() => {
        this._hist.pending -= 1;
        this._syncDayStepper();
        const eff = this._eff();
        const hk = this._histKey(eff.day);
        if ((hk && this._hist.hours[hk]) || eff.range) {
          this._renderKey = "";
          this._update();
        }
      });
  }

  _noteEarliest(p) {
    const k = this._key(p);
    if (!this._hist.earliest || k < this._hist.earliest) this._hist.earliest = k;
  }

  _loadMonthDays(y, m) {
    this._histRun(`d:${y}-${m}`, async () => {
      const rows = await this._callStats("day", Date.UTC(y, m, 1) - 14 * 36e5, Date.UTC(y, m + 1, 1) + 14 * 36e5);
      (rows || []).forEach((r) => {
        const p = this._ymd(new Date(r.t));
        if (p.y === y && p.m === m) {
          this._hist.days[this._key(p)] = r.mean;
          this._noteEarliest(p);
        }
      });
    });
  }

  _loadMonths(a, b) {
    this._histRun(`m:${a}-${b}`, async () => {
      const rows = await this._callStats("month", Date.UTC(a, 0, 1) - 14 * 36e5, Date.UTC(b + 1, 0, 1) + 14 * 36e5);
      (rows || []).forEach((r) => {
        const p = this._ymd(new Date(r.t));
        this._hist.months[`${p.y}-${String(p.m + 1).padStart(2, "0")}`] = r.mean;
        this._noteEarliest({ y: p.y, m: p.m, d: 1 });
      });
    });
  }

  /**
   * Quarter-hour prices of a recent day from the recorded states of the history entity.
   * Returns null when the recorder has too little data for that day.
   */
  async _rawQuarters(slots) {
    const id = this._config.history_entity;
    if (!id || !this._hass || !this._hass.callWS || !slots.length) return null;
    try {
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(slots[0]).toISOString(),
        end_time: new Date(slots[slots.length - 1] + 9e5).toISOString(),
        entity_ids: [id],
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      const ev = ((res && res[id]) || [])
        .map((e) => ({
          t: e.lu !== undefined ? e.lu * 1000 : Date.parse(e.last_updated),
          v: parseFloat(e.s !== undefined ? e.s : e.state),
        }))
        .filter((e) => Number.isFinite(e.t) && Number.isFinite(e.v))
        .sort((a, b) => a.t - b.t);
      // A state is only stored when it changes, so every slot takes the last state at or before its start.
      const out = [];
      let i = 0;
      let cur = null;
      slots.forEach((t) => {
        while (i < ev.length && ev[i].t <= t + 30000) {
          cur = ev[i].v;
          i += 1;
        }
        if (cur !== null) out.push({ t, mean: cur, dur: 9e5 });
      });
      return out.length >= slots.length * 0.9 ? out : null;
    } catch (err) {
      return null;
    }
  }

  /** Prices of one past day: quarter hours for recent days, otherwise hourly means from the statistics. */
  _loadHours(key) {
    this._histRun(`h:${key}`, async () => {
      const p = this._dayParts(key);
      const from = this._utc(p) - 14 * 36e5;
      const slots = [];
      for (let t = from; t < from + 52 * 36e5; t += 9e5) if (this._key(this._ymd(new Date(t))) === key) slots.push(t);
      const age = Math.round((this._utc(this._ymd(new Date())) - this._utc(p)) / 864e5);
      const quarterDays = Number.isFinite(Number(this._config.history_quarter_days))
        ? Number(this._config.history_quarter_days)
        : 7;
      let rows = age >= 1 && age <= quarterDays ? await this._rawQuarters(slots) : null;
      if (!rows) {
        const stats = await this._callStats("hour", from, from + 52 * 36e5);
        rows = (stats || [])
          .filter((r) => this._key(this._ymd(new Date(r.t))) === key)
          .map((r) => ({ t: r.t, mean: r.mean, dur: 36e5 }));
      }
      this._hist.hours[key] = rows;
    });
  }
}
