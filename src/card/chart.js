// The chart: ticks, frame, bars, lines, marks, rules, the time axis, and zoom buttons. Mixed into KairosCard (see
// card/assemble.js).

class KairosCardChart {
  /** Nice-number tick algorithm in display units. */
  _niceTicks(lo, hi, maxN) {
    const rough = (hi - lo) / Math.max(1, maxN - 1);
    const mag = Math.pow(10, Math.floor(Math.log10(rough)));
    const norm = rough / mag;
    const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
    const a = Math.floor(lo / step + 1e-9);
    const b = Math.ceil(hi / step - 1e-9);
    const ticks = [];
    for (let i = a; i <= b; i++) ticks.push(Math.round(i * step * 1e9) / 1e9);
    if (ticks.length < 2) ticks.push(ticks[0] + step);
    const s = String(Math.round(step * 1e9) / 1e9);
    return {
      ticks,
      dec: s.includes(".") ? Math.min(4, s.split(".")[1].length) : 0,
    };
  }

  /** Zoom window on the time axis: a fraction [a, b] of the full span; it resets when the view changes. */
  _chartZoomView(m) {
    const { slots, count, eff } = m;
    const tFull0 = slots[0].ms0;
    const tFull1 = slots[count - 1].ms1;
    const zsig = [eff.day, eff.view, this._rangeOffset(), eff.period, count, tFull0].join("|");
    if (!this._config.zoom_desktop && !this._config.zoom_touch) this._zoom = null;
    if (zsig !== this._zoomSig) {
      this._zoomSig = zsig;
      this._zoom = null;
    }
    const z = this._zoom;
    const vT0 = z ? tFull0 + z.a * (tFull1 - tFull0) : tFull0;
    const vT1 = z ? tFull0 + z.b * (tFull1 - tFull0) : tFull1;
    let v0 = 0;
    let v1 = count - 1;
    if (z) {
      v0 = Math.max(
        0,
        slots.findIndex((x) => x.ms1 > vT0),
      );
      for (let i = count - 1; i >= 0; i--) {
        if (slots[i].ms0 < vT1) {
          v1 = i;
          break;
        }
      }
      v1 = Math.max(v0, v1);
    }
    return { z, tFull0, tFull1, vT0, vT1, v0, v1 };
  }

  /** Everything the chart parts share: zoom, style, y scale, pixel geometry, and coordinate helpers. */
  _chartContext(m) {
    const cfg = this._config;
    const k = this._k;
    const W = this._cw;
    const mode = this._mode;
    const { slots, prices, count, eff, P, L } = m;
    const heat = eff.heat;
    const { z, tFull0, tFull1, vT0, vT1, v0, v1 } = this._chartZoomView(m);

    // Resolve the chart style; "auto" prefers bars while a bar is at least 3 px wide.
    const style = eff.style === "auto" ? ((W - 48 * k) / count >= 3 ? "bar" : "line") : eff.style;
    this._resolvedStyle = style;
    const type = m.stacked ? "stacked_" + style : style;
    const stacked = m.stacked;
    const showAvg = !stacked && cfg.show_average_line !== false;
    const showFixed = !stacked && m.hasFixed && cfg.show_fixed_line !== false;
    const ch = { compact: 200, regular: 260, large: 340, kiosk: 420 }[mode];
    const label = this._t("chart_name", {
      day: this._dayName(eff.day),
      vat: m.vatLabel,
    });

    // Y domain in display units: bars and lines share the same scale (it follows the data).
    const du = m.ct ? 100 : 1;
    const visVals = z ? (stacked ? m.cums.slice(v0, v1 + 1).flat() : prices.slice(v0, v1 + 1)) : null;
    let lo = z ? Math.min(...visVals) : stacked ? Math.min(...m.cums.flat()) : m.pmin;
    let hi = z ? Math.max(...visVals) : stacked ? Math.max(...m.cums.flat()) : m.pmax;
    if (showFixed) {
      lo = Math.min(lo, m.fixed);
      hi = Math.max(hi, m.fixed);
    }
    let a = lo * du;
    let b = hi * du;
    if (!(b - a > 1e-9)) b = a + (Math.abs(a) * 0.1 || 1);
    const nice = this._niceTicks(a, b, kairosClamp(Math.floor(ch / (44 * k)), 3, 7));
    const ylo = nice.ticks[0] / du;
    const yhi = nice.ticks[nice.ticks.length - 1] / du;
    const yspan = yhi - ylo;
    const tickLabels = nice.ticks.map((v) => this._nf(nice.dec, nice.dec).format(v));

    // Geometry: real pixels, so text keeps its size and scales with the user's text settings.
    const labW = (this._hourLabel(new Date(slots[0].ms0)).length * 6.8 + 6) * k;
    const ml = Math.ceil(Math.max(28 * k, Math.max(...tickLabels.map((s) => s.length)) * 7.2 * k + 12 * k));
    const mr = Math.ceil(Math.max(10 * k, labW / 2));
    const pw = Math.max(40, W - ml - mr);
    const mt = Math.round(30 * k);
    const base = mt + ch;
    const t0 = vT0;
    const tEnd = vT1;
    const tspan = Math.max(1, tEnd - t0);
    const X = (ms) => ml + ((ms - t0) / tspan) * pw;
    const xs = slots.map((s) => X(s.ms0));
    const xe = slots.map((s) => X(s.ms1));
    const cx = (i) => (xs[i] + xe[i]) / 2;
    const inView = (x) => x >= ml - 0.5 && x <= ml + pw + 0.5;
    const yOf = (v) => base - ((v - ylo) / yspan) * ch;
    const hasZero = ylo <= 0 && yhi >= 0;
    const yZero = hasZero ? yOf(0) : base;

    // Adaptive tick density: the smallest step in hours whose labels do not overlap.
    const pxPerHour = pw / Math.max(1, tspan / 3600000);
    // Labels every 2 hours, or every hour on a zoomed chart; a wider step only when the labels would overlap. A short
    // tick marks every full hour without a label.
    const every = (z ? [1, 2, 3, 4, 6, 8, 12] : [2, 3, 4, 6, 8, 12]).find((n) => n * pxPerHour >= labW + 10 * k) || 12;
    const cur = m.cur;
    const solid = cfg.heat_gradient === "vertical";
    return {
      cfg,
      k,
      W,
      m,
      slots,
      prices,
      count,
      eff,
      P,
      L,
      heat,
      z,
      tFull0,
      tFull1,
      vT0,
      vT1,
      v0,
      v1,
      type,
      stacked,
      showAvg,
      showFixed,
      ch,
      label,
      du,
      lo,
      hi,
      nice,
      ylo,
      yhi,
      yspan,
      tickLabels,
      labW,
      ml,
      mr,
      pw,
      mt,
      base,
      tEnd,
      X,
      xs,
      xe,
      cx,
      inView,
      yOf,
      yZero,
      every,
      cur,
      showNow: cfg.show_now_marker !== false && cur >= 0,
      enter: this._animate ? ' class="enter" style="transform-origin:0 ' + yZero + 'px"' : "",
      // "vertical": bars get one solid color by price; a line blends the colors of its points from left to right.
      solid,
      slotColor: (v) => {
        const pct = m.pricePct(v);
        return m.colorAtPct(pct === null ? 0 : Math.round(pct));
      },
      vclip: z ? ' clip-path="url(#kairos-view)"' : "",
      unitW: m.unit.length * 6.6 * k,
    };
  }

  /** Gradient shared by bars and lines in the heatmap view. */
  _chartGradient(c) {
    const { m, heat, type, solid, prices, xs, xe, ml, pw, base, ch, ylo, yspan, slotColor } = c;
    if (!(heat && (type === "bar" || type === "line") && !(solid && type === "bar"))) return "";
    let stops = "";
    let dir = `x1="0" y1="${base}" x2="0" y2="${base - ch}"`;
    if (solid) {
      // Line, vertical mode: one stop per slot, at its x position.
      dir = `x1="${ml}" y1="0" x2="${ml + pw}" y2="0"`;
      prices.forEach((v, i) => {
        const f = kairosClamp(((xs[i] + xe[i]) / 2 - ml) / pw, 0, 1);
        stops += `<stop offset="${f}" stop-color="${slotColor(v)}"/>`;
      });
    } else {
      for (let n = 0; n <= 32; n++) {
        const f = n / 32;
        const pct = m.pricePct(ylo + f * yspan);
        stops += `<stop offset="${f}" stop-color="${m.colorAtPct(pct === null ? 0 : pct)}"/>`;
      }
    }
    return (
      `<defs><linearGradient id="kairos-grad" gradientUnits="userSpaceOnUse" ${dir}>` +
      `${stops}</linearGradient></defs>`
    );
  }

  /** Zoom clip path, axis unit, horizontal and hour grid, and the best window highlight behind the data. */
  _chartFrame(c) {
    const { m, k, z, slots, xs, xe, ml, pw, mt, base, ch, nice, du, tickLabels, yOf, inView, vclip, cfg } = c;
    let s = "";
    if (z) {
      s +=
        `<defs><clipPath id="kairos-view"><rect x="${ml}" y="${mt - 12 * k}" width="${pw}" ` +
        `height="${ch + 12 * k + 2}"/></clipPath></defs>`;
    }
    // Axis unit and horizontal grid with few, rounded ticks.
    s += `<text class="ax" x="0" y="${14 * k}">${this._esc(m.unit)}</text>`;
    nice.ticks.forEach((v, n) => {
      const gy = yOf(v / du);
      s +=
        `<line class="grid" x1="${ml}" x2="${ml + pw}" y1="${gy}" y2="${gy}"/>` +
        `<text class="ax" x="${ml - 6 * k}" y="${gy + 4 * k}" text-anchor="end">${tickLabels[n]}</text>`;
    });
    if (cfg.show_hour_grid && m.kind === "hours") {
      slots.forEach((p, i) => {
        if (i > 0 && p.minute === 0 && inView(xs[i]))
          s += `<line class="grid" x1="${xs[i]}" x2="${xs[i]}" y1="${mt}" y2="${base}"/>`;
      });
    }
    // Best window highlight (cheapest contiguous N hours) behind the data.
    if (m.best) {
      const bx0 = xs[m.best.a];
      const bx1 = xe[m.best.a + m.best.n - 1];
      s +=
        `<rect class="win"${vclip} x="${bx0}" y="${mt}" width="${Math.max(1, bx1 - bx0)}" height="${ch}" ` +
        `rx="${4 * k}"/>`;
    }
    return s;
  }

  /** Shared path helpers for bars and lines, bound to the pixel positions of the chart. */
  _chartPaths(c) {
    const { xs, xe, cx } = c;
    return {
      stepSeg: (ys, i, color) => {
        const step = i > 0 && xs[i] - xe[i - 1] < 1 ? `M${xs[i]},${ys[i - 1]} V${ys[i]}` : `M${xs[i]},${ys[i]}`;
        return `<path d="${step} H${xe[i]}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/>`;
      },
      // Points of one run, extended flat to the run edges so areas start and end at the slot boundaries.
      edgePts: (ys, ra, rb) => {
        const out = [[xs[ra], ys[ra]]];
        for (let i = ra; i <= rb; i++) out.push([cx(i), ys[i]]);
        out.push([xe[rb], ys[rb]]);
        return out;
      },
    };
  }

  /** Bars of one price per slot. */
  _chartBars(c, p) {
    const { m, k, z, prices, count, xs, xe, pw, yOf, yZero, heat, solid, slotColor, L, P, vT0, vT1, tFull0, tFull1 } =
      c;
    const opBar = this._opacity(heat ? "heatmap_bar_opacity" : "price_bar_opacity");
    const fixedFill = m.vatOn ? L.v : L.vatOff;
    const gapPx = this._chartGap(c);
    const barFill = (i, v) =>
      m.isCheap[i] ? P.cheap : heat ? (solid ? slotColor(v) : "url(#kairos-grad)") : fixedFill;
    let data = "";
    if (opBar <= 0) {
      const tops = prices.map(yOf);
      prices.forEach((v, i) => (data += p.stepSeg(tops, i, barFill(i, v))));
    } else {
      prices.forEach((v, i) => {
        const w = Math.max(1, xe[i] - xs[i] - gapPx);
        data +=
          `<path class="bar-el" d="${kairosBarPath(xs[i] + gapPx / 2, w, yOf(v), yZero, k)}" fill="${barFill(i, v)}" ` +
          `fill-opacity="${opBar}"/>`;
      });
    }
    return data;
  }

  /** Gap between bars in pixels, from the slot pitch. */
  _chartGap(c) {
    const { z, pw, count, vT0, vT1, tFull0, tFull1 } = c;
    const pitch = pw / Math.max(1, z ? ((vT1 - vT0) / (tFull1 - tFull0)) * count : count);
    return pitch > 6 ? 1.5 : pitch > 3 ? 1 : 0.5;
  }

  /** Stacked bars: one segment per price layer. */
  _chartStackedBars(c, p) {
    const { m, xs, xe, yOf } = c;
    const opBrkBar = this._opacity("breakdown_bar_opacity");
    const gapPx = this._chartGap(c);
    let data = "";
    if (opBrkBar <= 0) {
      m.layers.forEach((l, n) => {
        const tops = m.cums.map((cum) => yOf(cum[n + 1]));
        m.cums.forEach((cum, i) => (data += p.stepSeg(tops, i, l.c)));
      });
    } else {
      m.cums.forEach((cum, i) => {
        const w = Math.max(1, xe[i] - xs[i] - gapPx);
        for (let n = 1; n < cum.length; n++) {
          const yt = yOf(Math.max(cum[n - 1], cum[n]));
          const yb = yOf(Math.min(cum[n - 1], cum[n]));
          data +=
            `<rect class="bar-el" x="${xs[i] + gapPx / 2}" y="${yt}" width="${w}" ` +
            `height="${Math.max(yb - yt, 0.5)}" fill="${m.layers[n - 1].c}" fill-opacity="${opBrkBar}"/>`;
        }
      });
    }
    return data;
  }

  /** Line with a soft area; the cheapest runs are drawn in the highlight color. */
  _chartLine(c, p) {
    const { m, k, heat, prices, count, xs, xe, yOf, yZero, mt, base, L, P } = c;
    const opLine = this._opacity(heat ? "heatmap_line_opacity" : "price_line_opacity");
    const fixedFill = m.vatOn ? L.v : L.vatOff;
    const ys = prices.map(yOf);
    const paint = heat ? "url(#kairos-grad)" : fixedFill;
    const cheapRuns = [];
    const otherRuns = [];
    let st = -1;
    let want = null;
    prices.forEach((v, i) => {
      const isCheap = m.isCheap[i];
      if (st >= 0 && (isCheap !== want || i === 0)) {
        (want ? cheapRuns : otherRuns).push([st, i - 1]);
        st = -1;
      }
      if (st < 0) {
        st = i;
        want = isCheap;
      }
    });
    if (st >= 0) (want ? cheapRuns : otherRuns).push([st, count - 1]);
    // Price view: the area fades from the line color to transparent (a soft gradient, as in Apple charts).
    const fade = !heat && opLine > 0;
    const areaFill = (color) =>
      fade
        ? `fill="url(#${color === P.cheap ? "kairos-area-c" : "kairos-area"})"`
        : `fill="${color}" fill-opacity="${opLine}"`;
    let data = "";
    if (fade) {
      const grad = (id, color) =>
        `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" ` +
        `stop-opacity="${Math.min(0.9, opLine + 0.15)}"/><stop offset="1" stop-color="${color}" ` +
        `stop-opacity="0.03"/>` +
        `</linearGradient>`;
      data += `<defs>${grad("kairos-area", paint)}${grad("kairos-area-c", P.cheap)}</defs>`;
    }
    const shape = (color, clip) => {
      const cp = clip ? ` clip-path="url(#${clip})"` : "";
      let out = "";
      m.runs.forEach(([ra, rb]) => {
        const pts = p.edgePts(ys, ra, rb);
        const area =
          `M${pts[0][0]},${yZero} L${pts[0][0]},${pts[0][1]}${kairosCurve(pts, false)} ` +
          `L${pts[pts.length - 1][0]},${yZero} Z`;
        out +=
          `<path d="${area}" ${areaFill(color)}${cp}/>` +
          `<path d="${kairosCurve(pts)}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" ` +
          `stroke-linecap="round"${cp}/>`;
      });
      return out;
    };
    const clipRects = (rs) =>
      rs
        .map(([ra, rb]) => `<rect x="${xs[ra]}" y="${mt - 10}" width="${xe[rb] - xs[ra]}" height="${base - mt + 11}"/>`)
        .join("");
    if (cheapRuns.length) {
      data +=
        `<defs><clipPath id="kairos-clip-n">${clipRects(otherRuns)}</clipPath>` +
        `<clipPath id="kairos-clip-c">${clipRects(cheapRuns)}</clipPath></defs>` +
        shape(paint, "kairos-clip-n") +
        shape(P.cheap, "kairos-clip-c");
    } else data += shape(paint, null);
    return data;
  }

  /** Stacked lines: one filled band and one outline per price layer. */
  _chartStackedLines(c, p) {
    const { m, yOf } = c;
    const opBrkLine = this._opacity("breakdown_line_opacity");
    let data = "";
    m.layers.forEach((l, n) => {
      const ysT = m.cums.map((cum) => yOf(cum[n + 1]));
      const ysB = m.cums.map((cum) => yOf(cum[n]));
      m.runs.forEach(([ra, rb]) => {
        const top = p.edgePts(ysT, ra, rb);
        const bottom = p.edgePts(ysB, ra, rb).reverse();
        data +=
          `<path d="${kairosCurve(top)} L${bottom[0][0]},${bottom[0][1]}${kairosCurve(bottom, false)} Z" ` +
          `fill="${l.c}" fill-opacity="${opBrkLine}"/>`;
      });
    });
    m.layers.forEach((l, n) => {
      const ysT = m.cums.map((cum) => yOf(cum[n + 1]));
      m.runs.forEach(([ra, rb]) => {
        data +=
          `<path d="${kairosCurve(p.edgePts(ysT, ra, rb))}" fill="none" stroke="${l.c}" stroke-width="2" ` +
          `stroke-linejoin="round" stroke-linecap="round"/>`;
      });
    });
    return data;
  }

  /** The data marks (bars or lines) of the selected chart type. */
  _chartMarks(c) {
    const p = this._chartPaths(c);
    if (c.type === "bar") return this._chartBars(c, p);
    if (c.type === "stacked_bar") return this._chartStackedBars(c, p);
    if (c.type === "line") return this._chartLine(c, p);
    if (c.type === "stacked_line") return this._chartStackedLines(c, p);
    return "";
  }

  /** Past veil, reference lines (daily average, fixed rate), zero line, and the base axis. */
  _chartRules(c) {
    const { m, cfg, ml, pw, mt, ch, base, xs, cur, yOf, yZero, ylo, L, showAvg, showFixed } = c;
    let s = "";
    // Past intervals at reduced emphasis.
    if (m.eff.day === "today" && cur > 0) {
      s +=
        `<rect class="veil" x="${ml}" y="${mt - 2}" width="${kairosClamp(xs[cur] - ml, 0, pw)}" ` +
        `height="${ch + 2}"/>`;
    }
    // Reference lines: daily average (dashed rule) and Fixed rate (dotted).
    if (showAvg) {
      const ay = yOf(m.av);
      const aw = { small: 1.25, medium: 2.5, large: 4 }[cfg.average_line_size] || 1.25;
      s += `<line class="ref" x1="${ml}" x2="${ml + pw}" y1="${ay}" y2="${ay}" style="stroke-width:${aw}"/>`;
    }
    if (showFixed) {
      const fy = yOf(m.fixed);
      const fw = { small: 2, medium: 3.5, large: 5 }[cfg.fixed_line_size] || 2;
      s +=
        `<line x1="${ml}" x2="${ml + pw}" y1="${fy}" y2="${fy}" stroke="${L.fixed}" stroke-width="${fw}" ` +
        `stroke-dasharray="0.1 ${fw * 2.5}" stroke-linecap="round"/>`;
    }
    if (ylo < 0) s += `<line class="zero" x1="${ml}" x2="${ml + pw}" y1="${yZero}" y2="${yZero}"/>`;
    s += `<line class="axis" x1="${ml}" x2="${ml + pw}" y1="${base}" y2="${base}"/>`;
    return s;
  }

  /** Time axis: hour labels at adaptive density, or day, week, and month labels for longer periods. */
  _chartTimeAxis(c) {
    const { m, k, z, slots, count, xs, xe, ml, pw, base, every, tEnd, inView, cx } = c;
    let s = "";
    const tickAt = (x, date) =>
      `<line class="axis" x1="${x}" x2="${x}" y1="${base}" y2="${base + 4 * k}"/>` +
      `<text class="ax" x="${x}" y="${base + 18 * k}" ` +
      `text-anchor="middle">${this._esc(this._hourLabel(date))}</text>`;
    if (m.kind === "hours") {
      slots.forEach((p, i) => {
        if (!inView(xs[i])) return;
        if (p.minute === 0 && p.hour % every !== 0) {
          s += `<line class="axis" x1="${xs[i]}" x2="${xs[i]}" y1="${base}" y2="${base + 3 * k}"/>`;
        }
        if (p.minute === 0 && p.hour % every === 0) s += tickAt(xs[i], new Date(p.ms0));
      });
      const endParts = this._localParts(new Date(tEnd));
      if (!z && endParts.minute === 0 && endParts.hour % every === 0) s += tickAt(xe[count - 1], new Date(tEnd));
      return s;
    }
    // Multi-day ranges: labels at the start of days (or the middle of day and month bars), at adaptive density.
    const starts = [];
    slots.forEach((p, i) => {
      if (z && !(xe[i] > ml && xs[i] < ml + pw)) return;
      if (m.kind === "months" || m.res === "day" || m.res === "week" || (p.hour === 0 && p.minute === 0)) {
        starts.push(i);
      }
    });
    const nm = m.kind === "months" ? "axm" : starts.length <= 10 ? "axw" : "axn";
    const fmtOpts =
      m.kind === "months"
        ? { month: "short" }
        : starts.length <= 10
          ? { weekday: "short", day: "numeric" }
          : { day: "numeric", month: "short" };
    const lab = (i) =>
      m.res === "week"
        ? this._t("week_s", { n: this._weekNo(slots[i].ms0) })
        : this._dtf(nm, fmtOpts).format(new Date(slots[i].ms0));
    const lw = ((starts.length ? lab(starts[0]).length : 3) * 6.8 + 6) * k;
    const px = pw / Math.max(1, starts.length);
    const steps = m.kind === "months" ? [1, 2, 3, 6] : [1, 2, 3, 4, 7, 14, 30];
    const step = steps.find((n) => n * px >= lw + 10 * k) || steps[steps.length - 1];
    const center = m.res === "day" || m.res === "week" || m.kind === "months";
    starts.forEach((i, n) => {
      const x = center ? cx(i) : xs[i];
      if (!inView(x)) return;
      const long = n % step === 0;
      s += `<line class="axis" x1="${x}" x2="${x}" y1="${base}" y2="${base + (long ? 4 : 3) * k}"/>`;
      if (long) s += `<text class="ax" x="${x}" y="${base + 18 * k}" text-anchor="middle">${this._esc(lab(i))}</text>`;
    });
    return s;
  }

  /** Cheapest and most expensive interval, labeled directly (persistent, no hover needed). */
  _chartExtremes(c) {
    const { m, cfg, k, z, stacked, prices, v0, v1, lo, hi, ml, pw, mt, cx, yOf, L } = c;
    let minI = m.minI;
    let maxI = m.maxI;
    if (z && !stacked) {
      for (let i = v0; i <= v1; i++) {
        if (prices[i] < prices[minI] || minI < v0 || minI > v1) minI = i;
        if (prices[i] > prices[maxI] || maxI < v0 || maxI > v1) maxI = i;
      }
    }
    if (!(cfg.show_extremes !== false && !stacked && (z ? hi - lo : m.pmax - m.pmin) > 1e-9)) return "";
    let s = "";
    [
      [minI, L === KAIROS_LAYERS.dark ? "#30d158" : "#1b7a34"],
      [maxI, L === KAIROS_LAYERS.dark ? "#ff6961" : "#c4161c"],
    ].forEach(([i, color]) => {
      const px = cx(i);
      const py = yOf(prices[i]);
      const txt = this._numText(prices[i]);
      const tw = txt.length * 6.8 * k + 10 * k;
      const lx = kairosClamp(px, ml + tw / 2, ml + pw - tw / 2);
      const ly = py - 9 * k < mt + 4 ? py + 22 * k : py - 9 * k;
      s +=
        `<circle cx="${px}" cy="${py}" r="${4 * k}" fill="${color}" stroke="var(--surface)" stroke-width="2"/>` +
        `<rect class="lblbg" x="${lx - tw / 2}" y="${ly - 12 * k}" width="${tw}" height="${16 * k}" ` +
        `rx="${5 * k}"/>` +
        `<text class="lbl" x="${lx}" y="${ly}" text-anchor="middle">${this._esc(txt)}</text>`;
    });
    return s;
  }

  /** Now indicator: a thin accent rule with a small pill annotation. */
  _chartNow(c) {
    const { k, ml, pw, mt, base, cur, cx, inView, unitW, showNow } = c;
    if (!(showNow && inView(cx(cur)))) return "";
    const nx = cx(cur);
    const nt = this._t("now");
    const pwid = (nt.length * 6.8 + 18) * k;
    const pxl = kairosClamp(nx - pwid / 2, Math.max(ml, unitW + 8 * k), ml + pw - pwid);
    return (
      `<line class="nowline" x1="${nx}" x2="${nx}" y1="${mt - 6 * k}" y2="${base}"/>` +
      `<rect class="nowpill" x="${pxl}" y="${mt - 26 * k}" width="${pwid}" height="${18 * k}" rx="${9 * k}"/>` +
      `<text class="nowtxt" x="${pxl + pwid / 2}" y="${mt - 13 * k}" text-anchor="middle">${this._esc(nt)}</text>`
    );
  }

  /** Zoom buttons (reset, out, in) over the chart; empty when zoom or its buttons are off. */
  _chartZoomButtons(c, showChart) {
    const { cfg, k, mr, mt } = c;
    const zb = (id, icon) =>
      `<button type="button" data-z="${id}" aria-label="${this._esc(this._t("zoom_" + id))}" ` +
      `title="${this._esc(this._t("zoom_" + id))}">${kairosIcon(icon)}</button>`;
    return showChart && this._zoomOn() && (this._coarse() ? cfg.zoom_buttons_touch : cfg.zoom_buttons_desktop) !== false
      ? `<div class="zm" role="group" aria-label="${this._esc(this._t("zoom"))}" ` +
          `style="inset-inline-end:${mr + 6 * k}px;--zy:${Math.round(mt + 6 * k)}px">` +
          `${zb("reset", "restore")}${zb("out", "minus")}${zb("in", "plus")}</div>`
      : "";
  }

  /** Builds the chart SVG (and heatmap SVG) at the pixel width of the chart cell. */
  _chart(m) {
    const c = this._chartContext(m);
    const { k, W, slots, prices, label, ml, pw, mt, ch, base, xs, xe, cx, X, yOf, stacked } = c;
    const showChart = !!c.cfg.show_chart;

    let s = this._chartGradient(c) + this._chartFrame(c);
    if (showChart) {
      s += `<g class="mk"${c.vclip}${c.enter}>${this._chartMarks(c)}</g>`;
      s += this._chartRules(c) + this._chartTimeAxis(c) + this._chartExtremes(c) + this._chartNow(c);
      // Selection overlay.
      s +=
        `<g class="cur" id="cur" aria-hidden="true"><rect class="rule mv" id="cur-rule" x="-0.75" y="${mt}" ` +
        `width="1.5" height="${ch}" rx="0.75"/><circle class="dot mv" id="cur-dot" cx="0" cy="0" r="${4.5 * k}"/></g>`;
    }
    const H1 = base + 26 * k;
    const svgC = showChart
      ? `<svg class="c" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H1}" viewBox="0 0 ${W} ${H1}" ` +
        `role="img" aria-label="${this._esc(label)}" aria-describedby="sumdesc">${s}</svg>`
      : "";

    const meta = {
      W,
      ml,
      pw,
      mt,
      ch,
      base,
      xs,
      xe,
      cx: slots.map((_, i) => cx(i)),
      ys: prices.map(yOf),
      yStack: m.cums.map((cum) => yOf(cum[cum.length - 1])),
      hasChart: showChart,
      X,
      stacked,
    };
    return {
      html:
        `<div class="plot" tabindex="0" role="group" aria-label="${this._esc(label)}" aria-describedby="sumdesc">` +
        `${svgC}<div class="callout" id="callout"></div>${this._chartZoomButtons(c, showChart)}</div>`,
      svg: svgC,
      meta,
    };
  }
}
