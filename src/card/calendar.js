// The day stepper and the calendar. Mixed into KairosCard (see card/assemble.js).

class KairosCardCalendar {
  /* ---------------------------------------------------------------- day stepper and calendar */

  _syncDayStepper() {
    const w = this._el.ctl.querySelector(".dstep");
    if (!w) return;
    const eff = this._eff();
    const p = this._dayParts(eff.day);
    const [prev, next] = w.querySelectorAll("button.nav");
    const earliest = this._hist.earliest;
    // The arrows step one day; for a range they step a whole period (see below).
    if (eff.range) {
      // For a range the arrows step a whole period (week, month, ...); forward only back to the current one.
      prev.disabled = !this._canStepRange(eff);
      next.disabled = this._rangeOffset() >= 0;
    } else {
      prev.disabled = !!earliest && this._key(p) <= earliest;
      next.disabled = this._utc(p) >= this._utc(this._lastDay());
    }
    [prev, next].forEach((b, i) => {
      const name = this._t(eff.range ? ["prev_period", "next_period"][i] : ["prev_day", "next_day"][i]);
      b.setAttribute("aria-label", name);
      b.title = name;
    });
    const cb = this._el.ctl.querySelector("#cbtn");
    cb.setAttribute("aria-expanded", String(this._calOpen));
    this._renderCal();
  }

  /**
   * Calendar popover with three levels: days of a month, the 12 months of a year, and a range of years.
   * The title drills up (month > year > years); selecting a year or month drills back down.
   */
  _renderCal() {
    const wrap = this._el.ctl.querySelector("#calwrap");
    if (!wrap) return;
    if (!this._calOpen) {
      wrap.innerHTML = "";
      return;
    }
    const eff = this._eff();
    const sel = this._dayParts(eff.day);
    if (!this._calView) {
      this._calView = { y: sel.y, m: sel.m };
    }
    // One popover: the quick ranges next to (or, on narrow cards, above) the calendar.
    const ranges = `<nav class="prng" aria-label="${this._esc(this._t("tab_ranges"))}">${this._rangesHtml(eff)}</nav>`;
    const { y, m } = this._calView;
    const mode = this._calMode;
    const today = this._ymd(new Date());
    const last = this._lastDay();
    const P = KAIROS_HEAT[this._scheme];
    const esc = (v) => this._esc(v);
    const colorOf = (v, lo, hi) => {
      if (!(hi - lo > 1e-9)) return P.yellow;
      const t = (v - lo) / (hi - lo);
      return t <= 0.5
        ? kairosInterpolateColor(P.dgreen, P.yellow, t * 2)
        : kairosInterpolateColor(P.yellow, P.dred, (t - 0.5) * 2);
    };
    const cs = eff.range === "custom" ? this._rangeSpec("custom") : null;
    const csFrom = cs ? this._key(this._ymd(new Date(cs.start + 12 * 36e5))) : "";
    const csTo = cs ? this._key(this._ymd(new Date(cs.end - 12 * 36e5))) : "";
    const inRange = (key) => !!cs && key >= csFrom && key <= csTo;
    const mm = (yy, i) => `${yy}-${String(i + 1).padStart(2, "0")}`;
    const items = []; // { label, v, attr, pressed, disabled }
    let title;
    let prevL;
    let nextL;
    let upL = "";
    let lead = 0;
    let weekdays = "";

    if (mode === "days") {
      this._loadMonthDays(y, m);
      title = this._dtf("mon", { month: "long", year: "numeric" }).format(new Date(Date.UTC(y, m, 15, 12)));
      prevL = this._t("prev_month");
      nextL = this._t("next_month");
      upL = this._t("cal_up_month");
      lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
      const attrAvg = this._attrAverages();
      const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      for (let d = 1; d <= count; d++) {
        const p = { y, m, d };
        const key = this._key(p);
        let v = null;
        if (this._utc(p) <= this._utc(last)) {
          if (attrAvg[key] !== undefined) v = attrAvg[key];
          else if (this._hist.days[key] !== undefined) v = this._price(this._hist.days[key]);
        }
        const long = this._dtf("dlong", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(new Date(Date.UTC(y, m, d, 12)));
        items.push({
          label: String(d),
          v,
          data: `data-d="${this._nameOfDate(p)}"`,
          long,
          pressed: !eff.range && key === this._key(sel),
          anchor: key === this._calAnchor,
          inr: inRange(key),
        });
      }
      weekdays = Array.from({ length: 7 }, (_, i) =>
        new Intl.DateTimeFormat(this._loc(), {
          weekday: "short",
          timeZone: "UTC",
        }).format(new Date(Date.UTC(2024, 0, 1 + i))),
      )
        .map((x) => `<span class="wd">${esc(x)}</span>`)
        .join("");
    } else if (mode === "months") {
      this._loadMonths(y, y);
      title = String(y);
      prevL = this._t("prev_year");
      nextL = this._t("next_year");
      upL = this._t("cal_up_year");
      for (let i = 0; i < 12; i++) {
        const raw = this._hist.months[mm(y, i)];
        const future = y > today.y || (y === today.y && i > today.m);
        const long = this._dtf("mlong", {
          month: "long",
          year: "numeric",
        }).format(new Date(Date.UTC(y, i, 15, 12)));
        items.push({
          label: new Intl.DateTimeFormat(this._loc(), {
            month: "short",
            timeZone: "UTC",
          }).format(new Date(Date.UTC(y, i, 15, 12))),
          v: raw !== undefined && !future ? this._price(raw) : null,
          data: `data-mo="${i}"`,
          long,
          pressed: !eff.range && sel.y === y && sel.m === i,
        });
      }
    } else {
      const base = y - (((y % 12) + 12) % 12);
      this._loadMonths(base, base + 11);
      title = `${base} \u2013 ${base + 11}`;
      prevL = this._t("prev_years");
      nextL = this._t("next_years");
      for (let yy = base; yy < base + 12; yy++) {
        const vals = Array.from({ length: 12 }, (_, i) => this._hist.months[mm(yy, i)]).filter((v) => v !== undefined);
        items.push({
          label: String(yy),
          v: vals.length && yy <= today.y ? this._price(vals.reduce((a, b) => a + b, 0) / vals.length) : null,
          data: `data-yr="${yy}"`,
          long: String(yy),
          pressed: !eff.range && sel.y === yy,
        });
      }
    }

    const vs = items.filter((x) => x.v !== null).map((x) => x.v);
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);
    const cells = items
      .map((x) =>
        x.v === null
          ? `<button type="button" disabled class="dv0"><span>${esc(x.label)}</span></button>`
          : `<button type="button" ${x.data} aria-pressed="${x.pressed || !!x.anchor}"${x.inr ? ' class="inr"' : ""} ` +
            `style="--c:${colorOf(x.v, lo, hi)}" ` +
            `aria-label="${esc(`${x.long}, ${this._t("average")} ${this._fmtU(x.v)}`)}"><span>${esc(x.label)}</span>` +
            `<span class="dv">${this._numText(x.v)}</span><i class="hb"></i></button>`,
      )
      .join("");
    const nav = (dir, label) =>
      `<button type="button" data-cal="${dir}" ` +
      `aria-label="${esc(label)}">${kairosIcon(dir < 0 ? "left" : "right")}</button>`;
    const head = upL
      ? `<button type="button" class="pt" data-up="1" aria-label="${esc(`${title}, ${upL}`)}">${esc(title)}` +
        `${kairosIcon("down")}</button>`
      : `<b class="pt">${esc(title)}</b>`;
    const note = this._calAnchor
      ? this._t("cal_pick_end")
      : this._hist.err
        ? this._t("cal_nohist")
        : this._hist.pending > 0
          ? this._t("cal_loading")
          : "";
    wrap.innerHTML =
      `<div class="pop" id="pop" role="dialog" aria-label="${esc(this._t("choose_day"))}"><div class="pbody">` +
      ranges +
      `<div class="pcal"><div class="ph">${nav(-1, prevL)}${head}${nav(1, nextL)}</div>` +
      `<div class="pg${mode === "days" ? "" : " pg3"}">${weekdays}` +
      `${'<span class="pad"></span>'.repeat(lead)}${cells}</div>` +
      `<div class="pf cap" role="status">${esc(note)}</div></div></div></div>`;
  }

  _openCal() {
    this._calOpen = true;
    this._calAnchor = null;
    this._calView = null;
    this._calMode = "days";
    document.addEventListener("pointerdown", this._onDocDown, true);
    this._syncDayStepper();
    requestAnimationFrame(() => {
      const t =
        this.shadowRoot.querySelector('#pop button[aria-pressed="true"]') ||
        this.shadowRoot.querySelector("#pop button:not(:disabled)");
      if (t) t.focus({ preventScroll: true });
    });
  }

  _closeCal(focus) {
    if (!this._calOpen) return;
    this._calOpen = false;
    this._calAnchor = null;
    document.removeEventListener("pointerdown", this._onDocDown, true);
    this._syncDayStepper();
    if (focus) {
      const l = this.shadowRoot.getElementById("cbtn");
      if (l) l.focus({ preventScroll: true });
    }
  }

  /** Two taps pick a period: the first sets the start, the second the end (the same day twice is one day). */
  _pickCalDay(day) {
    if (!this._calAnchor) {
      this._calAnchor = day;
      this._renderCal();
      const b = this.shadowRoot.querySelector(`#pop button[data-d="${day}"]`);
      if (b) b.focus({ preventScroll: true });
      return;
    }
    const a = this._calAnchor;
    this._calAnchor = null;
    if (a === day) return this._pickDay(day);
    const ka = this._key(this._dayParts(a));
    const kb = this._key(this._dayParts(day));
    const [from, to] = ka < kb ? [ka, kb] : [kb, ka];
    this._ui = {
      ...this._ui,
      range: "custom",
      day: undefined,
      custom: { from, to },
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

  _pickDay(day) {
    this._ui = { ...this._ui, day, range: undefined };
    this._hover = null;
    this._pinned = null;
    this._calOpen = false;
    document.removeEventListener("pointerdown", this._onDocDown, true);
    this._update();
    const l = this.shadowRoot.getElementById("cbtn");
    if (l) l.focus({ preventScroll: true });
  }

  _stepValue() {
    const hourly = this._eff().period === "hour";
    const cq = this._cheapest();
    const val = hourly ? (cq > 0 ? Math.max(1, Math.round(cq / 4)) : 0) : cq;
    return { val, max: Math.max(hourly ? 12 : 48, val), hourly };
  }
}
