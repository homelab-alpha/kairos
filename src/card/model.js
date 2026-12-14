// The model of a view: rows, quarters, slots, layers, heatmap, bands, and the best window. Mixed into KairosCard (see
// card/assemble.js).

class KairosCardModel {
  /* ------------------------------------------------------------------ model */

  /**
   * Reads the raw price rows of the selected day or range. Returns `{ list, spec }` (valid rows sorted by start, one
   * per start time), or null when there is nothing to show (`_histPending` tells whether history is still loading).
   */
  _modelRows(eff, attrs) {
    let raw;
    let spec = null;
    if (eff.range) {
      spec = this._rangeSpec(eff.range);
      if (!spec) return null;
      raw = this._rangeRows(spec, attrs);
      if (raw === null) {
        this._histPending = true;
        return null;
      }
    } else if (this._histKey(eff.day)) {
      // Yesterday and older days: quarter hours (recent) or hourly means from the price history (bare price).
      const hk = this._histKey(eff.day);
      const h = this._hist.hours[hk];
      if (!h) {
        this._loadHours(hk);
        this._histPending = true;
        return null;
      }
      raw = h.map((r) => ({
        start: new Date(r.t).toISOString(),
        end: new Date(r.t + (r.dur || 36e5)).toISOString(),
        energy_price: r.mean,
      }));
    } else raw = Array.isArray(attrs[eff.day]) ? attrs[eff.day] : [];

    // Entries without a valid start, end, or price cannot be placed and are skipped (they show as a gap).
    const rows = [];
    raw.forEach((p) => {
      if (!p) return;
      const ms0 = Date.parse(p.start);
      const ms1 = Date.parse(p.end);
      const base = this._n(p.energy_price, NaN);
      if (Number.isFinite(ms0) && Number.isFinite(ms1) && ms1 > ms0 && Number.isFinite(base)) {
        rows.push({ start: p.start, end: p.end, ms0, ms1, base });
      }
    });
    rows.sort((a, b) => a.ms0 - b.ms0);
    const list = rows.filter((r, i) => i === rows.length - 1 || rows[i + 1].ms0 !== r.ms0);
    return list.length ? { list, spec } : null;
  }

  /** Quarter hours with price components: e = energy, t = tax, sc = surcharge, v = VAT. */
  _modelQuarters(list, vatOn) {
    const cfg = this._config;
    const tax = vatOn ? this._n(cfg.energy_tax) : 0;
    const sur = vatOn ? this._n(cfg.surcharge) : 0;
    return list.map((r) => {
      const price = this._price(r.base);
      const lp = this._localParts(new Date(r.ms0));
      return {
        start: r.start,
        end: r.end,
        ms0: r.ms0,
        ms1: r.ms1,
        hour: lp.hour,
        minute: lp.minute,
        e: r.base,
        t: tax,
        sc: sur,
        v: price - (r.base + tax + sur),
        price,
      };
    });
  }

  /**
   * Slots: quarter hours, or hourly averages. History days are hourly by nature. The 15 min period is only offered
   * while the shown data really has quarter-hour prices.
   */
  _modelSlots(quarters, eff) {
    const cfg = this._config;
    if (!eff.range) this._hourOnly = quarters[0].ms1 - quarters[0].ms0 >= 36e5;
    const want =
      this._ui.period === "hour" || this._ui.period === "15min" ? this._ui.period : this._dayPeriod(cfg.period);
    if (!eff.range) eff.period = this._hourOnly ? "hour" : want;
    const hourly = this._hourOnly || want === "hour";
    if (!hourly) return { slots: quarters, hourly };
    const groups = [];
    quarters.forEach((q) => {
      const g = groups[groups.length - 1];
      if (g && kairosSameHour(g[g.length - 1], q)) g.push(q);
      else groups.push([q]);
    });
    const avg = (g, k) => g.reduce((a, x) => a + x[k], 0) / g.length;
    const slots = groups.map((g) => ({
      start: g[0].start,
      end: g[g.length - 1].end,
      ms0: g[0].ms0,
      ms1: g[g.length - 1].ms1,
      hour: g[0].hour,
      minute: g[0].minute,
      e: avg(g, "e"),
      t: avg(g, "t"),
      sc: avg(g, "sc"),
      v: avg(g, "v"),
      price: avg(g, "price"),
    }));
    return { slots, hourly };
  }

  /** Unit and number formatting context; stores it in `this._p` and returns `{ ct, unit }`. */
  _modelUnit(pmax) {
    const cfg = this._config;
    const unitCfg = String(cfg.unit || "auto").trim();
    const auto = unitCfg.toLowerCase() === "auto";
    const ct = auto ? pmax < 1 : /^(ct|c|cent|cents|öre|ore|øre)(\/|$)/i.test(unitCfg);
    const unit = auto ? (ct ? "ct/kWh" : "EUR/kWh") : unitCfg;
    const code = String(ct ? cfg.currency || "EUR" : unit.split("/")[0])
      .trim()
      .toUpperCase();
    this._p = {
      ct,
      unit,
      code,
      dec: cfg.decimals === null || cfg.decimals === undefined ? null : cfg.decimals,
    };
    return { ct, unit };
  }

  /** Cheapest slots (heatmap view only; `_cheapest()` returns 0 in the other views) and their contiguous ranges. */
  _modelCheapest(slots, prices, hourly) {
    const count = prices.length;
    const cq = this._cheapest();
    const nc = cq > 0 ? (hourly ? Math.max(1, Math.round(cq / 4)) : cq) : 0;
    const sorted = [...prices].sort((a, b) => a - b);
    const thr = nc > 0 ? sorted[Math.min(nc, count) - 1] : -Infinity;
    // Exactly nc slots: ties at the threshold are resolved in favor of the earliest slots.
    const isCheap = prices.map(() => false);
    if (nc > 0) {
      prices
        .map((v, i) => i)
        .sort((a, b) => prices[a] - prices[b] || a - b)
        .slice(0, nc)
        .forEach((i) => (isCheap[i] = true));
    }
    const ranges = [];
    let rg = null;
    const flush = () => {
      if (rg) {
        ranges.push({
          range: this._stampMs(new Date(rg.st).getTime()) + " – " + this._stampMs(new Date(rg.en).getTime()),
          avg: rg.sm / rg.ct,
          sm: rg.sm,
          ct: rg.ct,
          ms0: rg.ms0,
          ms1: rg.ms1,
        });
      }
      rg = null;
    };
    slots.forEach((p, i) => {
      if (rg && p.ms0 - slots[i - 1].ms1 > 1000) flush();
      if (isCheap[i]) {
        if (!rg) rg = { st: p.start, en: p.end, ms0: p.ms0, ms1: p.ms1, sm: 0, ct: 0 };
        rg.en = p.end;
        rg.ms1 = p.ms1;
        rg.sm += prices[i];
        rg.ct += 1;
      } else flush();
    });
    flush();
    return { cq, nc, sorted, thr, isCheap, ranges };
  }

  /** Per-hour columns; the daily average is the mean of the hourly averages. */
  _modelColumns(slots, prices) {
    const cols = [];
    slots.forEach((sl, i) => {
      if (i > 0 && kairosSameHour(slots[i - 1], sl)) {
        const c = cols[cols.length - 1];
        c.size += 1;
        c.ms1 = sl.ms1;
        c.vals.push(prices[i]);
      } else
        cols.push({
          off: i,
          size: 1,
          hour: sl.hour,
          ms0: sl.ms0,
          ms1: sl.ms1,
          vals: [prices[i]],
        });
    });
    const avgs = cols.map((c) => c.vals.reduce((a, b) => a + b, 0) / c.vals.length);
    const av = avgs.reduce((a, b) => a + b, 0) / avgs.length;
    return { cols, av };
  }

  /** Breakdown layers: energy price, tax, surcharge, VAT (empty layers are skipped), with cumulative sums per slot. */
  _modelLayers(slots) {
    const L = KAIROS_LAYERS[this._scheme];
    const layers = [{ k: "e", c: L.e }];
    if (slots.some((s) => Math.abs(s.t) > 1e-9)) layers.push({ k: "t", c: L.t });
    if (slots.some((s) => Math.abs(s.sc) > 1e-9)) layers.push({ k: "sc", c: L.sc });
    if (slots.some((s) => Math.abs(s.v) > 1e-9)) layers.push({ k: "v", c: L.v });
    const cums = slots.map((s) => {
      const out = [0];
      let a = 0;
      layers.forEach((l) => {
        a += s[l.k];
        out.push(a);
      });
      return out;
    });
    return { L, layers, cums };
  }

  /** Heat scale: percentage difference relative to the daily average. */
  _modelHeat(prices, av, thr) {
    const P = KAIROS_HEAT[this._scheme];
    const pricePct = (v) => (!Number.isFinite(v) || !Number.isFinite(av) || av <= 0 ? null : ((v - av) / av) * 100);
    const pcts = prices.map(pricePct).filter((p) => p !== null && Number.isFinite(p));
    const minPct = pcts.length ? Math.min(...pcts) : 0;
    const maxPct = pcts.length ? Math.max(...pcts) : 0;
    // Cheapest = dark green, daily average = yellow (0%), most expensive = dark red.
    const colorAtPct = (pct) => {
      if (!Number.isFinite(pct)) return P.txt;
      if (Math.abs(maxPct - minPct) < 1e-9) return P.yellow;
      if (pct <= 0) {
        const range = Math.abs(minPct);
        if (range < 1e-9) return P.yellow;
        const t = Math.max(0, Math.min(1, (pct - minPct) / range));
        return t <= 0 ? P.dgreen : kairosInterpolateColor(P.dgreen, P.yellow, t);
      }
      if (maxPct < 1e-9) return P.yellow;
      const t = Math.max(0, Math.min(1, pct / maxPct));
      return t <= 0.5
        ? kairosInterpolateColor(P.yellow, P.mid, t * 2)
        : kairosInterpolateColor(P.mid, P.dred, (t - 0.5) * 2);
    };
    // Colors change in 1-percentage-point steps; the cheapest slots keep the purple highlight.
    const colorFor = (v) => {
      const pct = pricePct(v);
      if (pct === null) return P.txt;
      if (v <= thr) return P.cheap;
      return colorAtPct(Math.round(pct));
    };
    return { P, pricePct, minPct, maxPct, colorAtPct, colorFor };
  }

  /** Price bands (cheap / average / expensive): percentile based or configured thresholds. */
  _modelBands(sorted, prices) {
    const count = prices.length;
    const at = (f) => sorted[Math.min(count - 1, Math.floor(f * (count - 1)))];
    let lo = at(1 / 3);
    let hi = at(2 / 3);
    const pb = this._config.price_bands;
    if (Array.isArray(pb)) {
      lo = Number(pb[0]);
      hi = Number(pb[1]);
    } else if (pb && typeof pb === "object") {
      lo = Number(pb.low);
      hi = Number(pb.high);
    }
    const flat = hi - lo < 1e-9 && (pb === "auto" || pb === undefined);
    const bandOf = (v) => (flat ? "mid" : v <= lo ? "low" : v >= hi ? "high" : "mid");
    return { lo, hi, bands: prices.map(bandOf) };
  }

  /** Best window: the cheapest contiguous window of N hours (null when off or not available). */
  _modelBestWindow(slots, prices) {
    const count = prices.length;
    let best = null;
    const bh = this._n(this._config.best_window_hours, 0);
    const slotMs = slots[0].ms1 - slots[0].ms0;
    const nWin = bh > 0 ? Math.round((bh * 3600000) / slotMs) : 0;
    if (nWin > 0 && nWin <= count) {
      for (let i = 0; i + nWin <= count; i++) {
        if (Math.abs(slots[i + nWin - 1].ms1 - slots[i].ms0 - nWin * slotMs) > 1000) continue;
        let sum = 0;
        for (let j = i; j < i + nWin; j++) sum += prices[j];
        if (!best || sum / nWin < best.avg) best = { a: i, n: nWin, avg: sum / nWin, hours: bh };
      }
      if (best)
        best.range =
          this._stampMs(new Date(slots[best.a].start).getTime()) +
          " – " +
          this._stampMs(new Date(slots[best.a + nWin - 1].end).getTime());
    }
    return { best, slotMs };
  }

  /** Builds the width-independent data model. Returns null when the entity holds no usable prices. */
  _buildModel(st) {
    const cfg = this._config;
    const eff = this._eff();
    this._histPending = false;
    const src = this._modelRows(eff, st.attributes || {});
    if (!src) return null;
    const { list, spec } = src;
    this._kind = spec ? spec.kind : "hours";
    this._res = spec ? spec.res : "quarter";
    this._multi =
      !!spec &&
      (spec.kind !== "hours" ||
        this._key(this._ymd(new Date(spec.start))) !== this._key(this._ymd(new Date(spec.end))));

    const vatOn = eff.vat;
    const quarters = this._modelQuarters(list, vatOn);
    const { slots, hourly } = this._modelSlots(quarters, eff);

    const prices = slots.map((s) => s.price);
    const count = prices.length;
    let pmax = -Infinity;
    let pmin = Infinity;
    let minI = 0;
    let maxI = 0;
    prices.forEach((v, i) => {
      if (v > pmax) {
        pmax = v;
        maxI = i;
      }
      if (v < pmin) {
        pmin = v;
        minI = i;
      }
    });

    const { ct, unit } = this._modelUnit(pmax);

    // Contiguous runs: a gap in the data breaks lines and areas instead of being interpolated.
    const runs = [];
    slots.forEach((s, i) => {
      if (i === 0 || s.ms0 - slots[i - 1].ms1 > 1000) runs.push([i, i]);
      else runs[runs.length - 1][1] = i;
    });

    const { cq, nc, sorted, thr, isCheap, ranges } = this._modelCheapest(slots, prices, hourly);
    const { cols, av } = this._modelColumns(slots, prices);

    const fixedBase = this._n(cfg.fixed_price, NaN);
    const fixed = fixedBase > 0 ? this._price(fixedBase) : NaN;
    const hasFixed = Number.isFinite(fixed) && fixed > 0;

    const { L, layers, cums } = this._modelLayers(slots);
    const { P, pricePct, minPct, maxPct, colorAtPct, colorFor } = this._modelHeat(prices, av, thr);
    const { lo, hi, bands } = this._modelBands(sorted, prices);
    const { best, slotMs } = this._modelBestWindow(slots, prices);

    let cur = -1;
    if (eff.day === "today" || eff.range) {
      const now = Date.now();
      slots.forEach((p, i) => {
        if (p.ms0 <= now && now < p.ms1) cur = i;
      });
    }

    const brkLabels = {
      e: this._t("brk_e"),
      t: this._t("brk_t"),
      sc: this._t("brk_sc"),
      v: this._t("brk_v"),
    };
    const stacked = eff.view === "breakdown";
    return {
      eff,
      hourly,
      vatOn,
      quarters,
      slots,
      prices,
      count,
      pmin,
      pmax,
      minI,
      maxI,
      ct,
      unit,
      av,
      cur,
      runs,
      thr,
      isCheap,
      nc,
      cq,
      ranges,
      cols,
      fixed,
      hasFixed,
      layers,
      cums,
      stacked,
      bands,
      best,
      lo,
      hi,
      minPct,
      maxPct,
      colorAtPct,
      colorFor,
      pricePct,
      slotMs,
      P,
      L,
      brk: stacked ? layers.map((l) => ({ k: l.k, c: l.c, label: brkLabels[l.k] })) : [],
      slotWord: this._t(
        this._res === "month" ? "mo1" : this._res === "week" ? "w1" : this._res === "day" ? "d1" : hourly ? "h1" : "q1",
      ),
      slotPlural: this._t(
        this._res === "month" ? "mos" : this._res === "week" ? "ws" : this._res === "day" ? "ds" : hourly ? "hs" : "qs",
      ),
      range: eff.range,
      kind: this._kind,
      res: this._res,
      multi: this._multi,
      avgLabel: this._t(eff.range ? "avg_range" : "daily_avg"),
      vatLabel: this._t(vatOn ? "incl" : "bare"),
    };
  }
}
