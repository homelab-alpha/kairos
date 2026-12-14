// Rendering of the summary, the statistics, the cheapest blocks, the footer, and the data tables. Mixed into KairosCard
// (see card/assemble.js).

class KairosCardRender {
  /* ------------------------------------------------------------------ rendering */

  _renderOk(m, st) {
    this._m = m;
    this._rendered = true;
    this._el.root.classList.remove("busy");
    if (this._animate) {
      // Soft cross-fade of the content when the day or range changes.
      this._el.root.classList.remove("swap");
      void this._el.root.offsetWidth;
      this._el.root.classList.add("swap");
    }
    const cfg = this._config;
    const chart = cfg.show_chart ? this._chart(m) : { html: "", meta: null };
    m.meta = chart.meta;
    this._syncControls();
    const chartHtml =
      chart.html +
      this._legendHtml(m) +
      `<div class="sr" id="sumdesc">${this._esc(this._summaryText(m))}</div>` +
      `<div class="sr" id="live" role="status" aria-live="polite"></div>`;
    this._setRegions({
      sum: this._summaryHtml(m),
      chart: chartHtml,
      stats: this._statsHtml(m),
      extra: this._extraHtml(m),
      data: this._dataHtml(m),
      foot: this._footHtml(m, st),
    });
    this._syncZoomUi();
    this._show(this._hover);
    this._prefetch();
  }

  /** Loads the neighbouring past days in the background, so stepping from day to day is instant. */
  _prefetch() {
    const eff = this._eff();
    if (eff.range) return;
    const p = this._dayParts(eff.day);
    const today = this._utc(this._ymd(new Date()));
    [-1, -2, -3, 1].forEach((off) => {
      const n = this._addDays(p, off);
      if (this._utc(n) < today) this._loadHours(this._key(n));
    });
  }

  _slotRange(s) {
    const a = new Date(s.start);
    const end = new Date(s.end);
    if (this._res === "week") {
      const last = new Date(end.getTime() - 36e5);
      const n = this._t("week_n", { n: this._weekNo(a.getTime()) });
      return `${n} \u00b7 ${this._stampMs(a.getTime())} \u2013 ${this._stampMs(last.getTime())}`;
    }
    if (this._kind === "months" || this._res === "day") return this._stampMs(a.getTime());
    return `${this._multi ? this._stampMs(a.getTime()) : this._hhmm(a)} \u2013 ${this._hhmm(end)}`;
  }

  _bandBadge(band) {
    const icon = band === "low" ? "arrowDown" : band === "high" ? "arrowUp" : "flat";
    return `<span class="badge band-${band}">${kairosIcon(icon)}${this._th("lvl_" + band)}</span>`;
  }

  /** Header summary: the current price as the hero, with unit, price band, and trend. */
  _summaryHtml(m) {
    const has = m.cur >= 0 && !m.range;
    const val = has ? m.prices[m.cur] : m.av;
    const cap = has ? this._nowText() : m.avgLabel;
    let chips = "";
    if (has) {
      chips += this._bandBadge(m.bands[m.cur]);
      if (m.cur + 1 < m.count) {
        const d = this._pctDiff(m.prices[m.cur + 1], val);
        if (d !== null) {
          const icon = d === 0 ? "flat" : d < 0 ? "arrowDown" : "arrowUp";
          chips +=
            `<span class="trend">${kairosIcon(icon)}${this._th(m.hourly ? "next_h" : "next_q")} ` +
            `${d === 0 ? "" : d < 0 ? "\u2212" : "+"}${this._pctText(d)}</span>`;
        }
      }
    }
    return (
      `<div class="cap" id="cap"${has ? ' data-live="1"' : ""}>${this._esc(cap)}</div>` +
      `<div class="price"><span class="big">${this._numText(val)}</span>` +
      `<span class="unit">${this._esc(m.unit)} \u00B7 ${this._esc(m.vatLabel)}</span></div>` +
      (chips
        ? `<div class="chips">${chips}</div>`
        : // Without a current slot (yesterday, tomorrow) an invisible row keeps the layout height identical.
          `<div class="chips" aria-hidden="true" style="visibility:hidden"><span class="badge">&nbsp;</span></div>`)
    );
  }

  /** Pill with the difference to the daily average: icon + percentage + words (never color alone). */
  _deltaHtml(v, m) {
    const d = this._pctDiff(v, m.av);
    if (d === null) return "";
    if (d === 0)
      return `<span class="pill" style="--pc:var(--label2)">${kairosIcon("flat")}${this._th("equal")}</span>`;
    return (
      `<span class="pill" ` +
      `style="--pc:var(${d < 0 ? "--green" : "--red"})">${kairosIcon(d < 0 ? "arrowDown" : "arrowUp")}` +
      `${this._pctText(d)} ${this._th(d < 0 ? "below" : "above")}</span>`
    );
  }

  /** Legend of the breakdown layers under the chart, so a layer is not identified by its color alone. */
  _legendHtml(m) {
    const cfg = this._config;
    if (!m.stacked || !m.meta || cfg.show_legend === false || !m.brk.length) return "";
    const items = m.brk
      .slice()
      .reverse()
      .map((b) => `<li><i style="background:${b.c}"></i>${this._esc(b.label)}</li>`)
      .join("");
    return `<ul class="lgd" aria-label="${this._esc(this._t("legend"))}">${items}</ul>`;
  }

  _statsHtml(m) {
    const cfg = this._config;
    if (cfg.show_stats === false || cfg.show_legend === false) return "";
    // Tile: round icon badge + label, large value with unit, a caption, and a delta pill.
    const tile = (c, icon, label, v, caption, note) => {
      const [num, unit] = this._valueParts(v);
      return (
        `<div class="stat" style="--c:${c}"><div class="sl"><span class="sic">${kairosIcon(icon)}</span>` +
        `<span class="slt">${this._esc(label)}</span></div><div class="sb">` +
        `<div class="sv">${this._esc(num)}${unit ? `<span class="su">${this._esc(unit)}</span>` : ""}</div>` +
        `<div class="sx">${this._esc(caption)}</div>${note ? `<div class="sn">${note}</div>` : ""}</div></div>`
      );
    };
    const at = (i) => this._stampMs(new Date(m.slots[i].start).getTime());
    // Percentage pills are only shown in the breakdown view.
    const note = (v) => (m.stacked ? this._deltaHtml(v, m) : "");
    const tiles = [
      tile(m.P.dgreen, "arrowDown", this._t("lowest"), m.pmin, at(m.minI), note(m.pmin)),
      tile(m.P.yellow, "flat", m.avgLabel, m.av, this._t("all_slots", { slot: m.slotPlural }), note(m.av)),
      tile(m.P.dred, "arrowUp", this._t("highest"), m.pmax, at(m.maxI), note(m.pmax)),
    ];
    if (m.hasFixed) {
      tiles.push(
        tile(m.L.fixed, "euro", cfg.fixed_label || this._t("fixed_label"), m.fixed, this._t("fixed"), note(m.fixed)),
      );
    }
    const big = this._mode === "large" || this._mode === "kiosk";
    const cols = big || (this._mode === "compact" && tiles.length > 3) ? 2 : tiles.length;
    return (
      `<div class="sgrid" data-c="${cols}" style="--cols:${cols}" role="group" ` +
      `aria-label="${this._esc(this._t("tiles"))}">${tiles.join("")}</div>`
    );
  }

  _extraHtml(m) {
    const cfg = this._config;
    let out = "";
    const rows = [];
    if (cfg.show_legend !== false && m.eff.heat && m.nc > 0 && m.ranges.length) rows.push(this._cheapestHtml(m));
    if (m.best) {
      rows.push(
        `<div><div class="grp"><div class="row"><span class="sq" style="background:var(--accent)"></span>` +
          `<span>${this._esc(this._t("best", { n: this._nf(0, 2).format(m.best.hours) }))}<div class="n">` +
          `${this._esc(m.best.range)}</div></span><span class="v">${this._esc(this._fmt(m.best.avg))}</span></div>` +
          `</div></div>`,
      );
    }
    return out + rows.join("");
  }

  /** Duration as "5 h", "1 h 15 min", or "15 min", rounded up to whole minutes. */
  _durText(ms) {
    const min = Math.max(1, Math.ceil(ms / 60000 - 1e-9));
    const h = Math.floor(min / 60);
    const mm = min % 60;
    return [h ? `${h} h` : "", mm ? `${mm} min` : ""].filter(Boolean).join(" ");
  }

  /**
   * Cheapest summary: total time and average price of the cheapest slots, the next (or current) window as a
   * highlighted card, and the other windows as chips. Other days show their first window without a countdown.
   */
  _cheapestHtml(m) {
    const esc = (s) => this._esc(s);
    // Same notation as the tiles: the number with the unit (ct/kWh) in a smaller size.
    const price = (v) => {
      const [num, unit] = this._valueParts(v);
      return esc(num) + (unit ? `<span class="cs-u">${esc(unit)}</span>` : "");
    };
    const x = m.hourly ? this._cheapestHours(m.nc) : this._cheapestQuarters(m.cq);
    const rg = m.ranges;
    const total = rg.reduce((a, r) => a + (r.ms1 - r.ms0), 0);
    const count = rg.reduce((a, r) => a + r.ct, 0);
    const avg = rg.reduce((a, r) => a + r.sm, 0) / count;
    const live = m.eff.day === "today";
    const now = Date.now();
    // Today: the first window that has not ended yet. Other days: the first window.
    const ni = live ? rg.findIndex((r) => r.ms1 > now) : 0;
    const next = ni >= 0 ? rg[ni] : null;
    const earlier = rg.slice(0, ni >= 0 ? ni : rg.length);
    const later = ni >= 0 ? rg.slice(ni + 1) : [];

    let card = "";
    if (next) {
      let label = esc(this._t("win_first"));
      let countdown = "";
      if (live) {
        const active = next.ms0 <= now;
        const key = active ? "win_now" : "win_in";
        const target = active ? next.ms1 : next.ms0;
        label = esc(this._t(active ? "win_active" : "win_next"));
        countdown =
          `<div class="cs-nc" id="cd" data-k="${key}" data-t="${target}">` +
          `${esc(this._t(key, { t: this._durText(target - now) }))}</div>`;
      }
      card =
        `<div class="cs-next" style="--c:${m.P.cheap}"><div><div class="cs-nl">${label}</div>` +
        `<div class="cs-nr">${esc(next.range)}</div>${countdown}</div><div class="cs-na">` +
        `<div class="cs-nv">${price(next.avg)}</div>` +
        `<div class="cs-nd">${esc(this._durText(next.ms1 - next.ms0))}</div></div></div>`;
    }
    const chips = (title, list) =>
      list.length
        ? `<div><div class="cs-gl">${esc(this._t(title))}</div><div class="cs-chips">` +
          list.map((r) => `<span class="cs-chip"><span>${esc(r.range)}</span><b>${price(r.avg)}</b></span>`).join("") +
          `</div></div>`
        : "";
    return (
      `<div class="csum" role="group" aria-label="${esc(this._t("cheapest_x", { x }))}">` +
      `<div class="sh">${esc(this._t("cheapest_x", { x }))}</div>` +
      `<div class="cs-top"><div class="cs-k"><div class="cs-c">${esc(this._t("win_total"))}</div>` +
      `<div class="cs-dur">${esc(this._durText(total))}</div></div><div class="cs-k">` +
      `<div class="cs-c">${esc(this._t("win_avg"))}</div><div class="cs-v">${price(avg)}</div>` +
      `${this._deltaHtml(avg, m)}</div></div>` +
      card +
      chips("win_earlier", earlier) +
      chips("win_later", later) +
      `</div>`
    );
  }

  _cheapestHours(n) {
    return n + " " + this._t(n === 1 ? "h1" : "hs");
  }

  _cheapestQuarters(n) {
    return `${n} ${this._t(n === 1 ? "q1" : "qs")} (${this._durText(n * 15 * 60000)})`;
  }

  _footHtml(m, st) {
    const parts = [];
    const lu = st.last_updated ? new Date(st.last_updated) : null;
    if (lu && Number.isFinite(lu.getTime()))
      parts.push(`<span>${this._esc(this._t("updated", { time: this._hhmm(lu) }))}</span>`);
    const now = Date.now();
    const stale =
      (m.eff.day === "today" && now >= m.slots[m.count - 1].ms1) ||
      (!this._histKey(m.eff.day) && lu && Number.isFinite(lu.getTime()) && now - lu.getTime() > 30 * 3600000) ||
      st.state === "unavailable";
    if (stale) parts.push(`<span class="stale">${kairosIcon("warn")}${this._th("stale")}</span>`);
    // "Show data" is only offered in the breakdown view; the table stays available to screen readers everywhere.
    if (this._mode !== "kiosk" && m.stacked) {
      parts.push(
        `<button type="button" class="lnk" data-act="data" aria-expanded="${this._showData}" aria-controls="dtbl">` +
          `${kairosIcon("table")}${this._th(this._showData ? "hide_data" : "show_data")}</button>`,
      );
    }
    if (this._config.edit_link && this._canEdit()) {
      parts.push(`<button type="button" class="lnk edit" data-act="edit">${this._esc(this._t("edit_link"))}</button>`);
    }
    return parts.join("");
  }

  /** Price tables (price view) and the accessible data table. */
  _dataHtml(m) {
    return this._tablesHtml(m) + this._dataTableHtml(m);
  }

  _dataTableHtml(m) {
    const cols = m.stacked ? m.brk : [];
    const head =
      `<th scope="col">${this._th("col_time")}</th><th scope="col">${this._th("col_price")}</th>` +
      (cols.length
        ? cols.map((c) => `<th scope="col">${this._esc(c.label)}</th>`).join("")
        : `<th scope="col">${this._th("col_level")}</th>`);
    const body = m.slots
      .map((s, i) => {
        const extra = cols.length
          ? cols.map((c) => `<td>${this._numText(s[c.k])}</td>`).join("")
          : `<td>${this._th("lvl_" + m.bands[i])}</td>`;
        return (
          `<tr><th scope="row">${this._esc(this._slotRange(s))}</th>` +
          `<td>${this._numText(m.prices[i])}</td>${extra}</tr>`
        );
      })
      .join("");
    return (
      `<div class="dt${this._showData && m.stacked ? "" : " sr"}" id="dtbl"><table><caption>` +
      `${this._esc(this._t("data_cap", { day: this._dayName(m.eff.day) }) + " (" + m.unit + ")")}</caption>` +
      `<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`
    );
  }

  /** Price view: three tables (off-peak 1, peak, off-peak 2); rows = clock hours, columns = quarters. */
  _tablesHtml(m) {
    // The off-peak / peak tables belong to the breakdown view of a single day.
    if (m.eff.view !== "breakdown" || m.range) return "";
    const q = m.quarters;
    const qHours = [];
    q.forEach((x, i) => {
      const g = qHours[qHours.length - 1];
      if (g && kairosSameHour(q[g[g.length - 1]], x)) g.push(i);
      else qHours.push([i]);
    });
    const qRows = Math.max(1, Math.min(4, ...qHours.map((g) => g.length)));
    const qp = q.map((x) => x.price);
    const qLo = Math.min(...qp);
    const qHi = Math.max(...qp);
    let nowQ = -1;
    if (m.eff.day === "today") {
      const t = Date.now();
      q.forEach((x, i) => {
        if (x.ms0 <= t && t < x.ms1) nowQ = i;
      });
    }
    const cellText = (v) => (m.ct && v >= 1 ? this._nf(2, 2).format(v) : this._numText(v));
    const tzn = this._tzName(new Date(q[0].start));
    const periods = [
      { id: "off1", title: this._t("off1"), from: 0, to: 8 },
      { id: "peak", title: this._t("peak"), from: 8, to: 20 },
      { id: "off2", title: this._t("off2"), from: 20, to: 24 },
    ];
    const head = Array.from({ length: qRows }, (_, k) => `<th scope="col">:${this._pad(k * 15)}</th>`).join("");
    const html = periods
      .map((pr) => {
        const groups = qHours
          .map((g, hi) => ({ g, hi }))
          .filter(({ g }) => q[g[0]].hour >= pr.from && q[g[0]].hour < pr.to);
        if (!groups.length) return "";
        const vals = groups.flatMap(({ g }) => g.map((i) => qp[i]));
        const avgV = vals.reduce((a, b) => a + b, 0) / vals.length;
        const rowsHtml = groups
          .map(({ g, hi }) => {
            const cells = Array.from({ length: qRows }, (_, k) => {
              const qi = g[k];
              if (qi === undefined) return "<td></td>";
              const v = qp[qi];
              const spread = qHi - qLo > 1e-9;
              const cls = qi === nowQ ? "now" : spread && v === qLo ? "min" : spread && v === qHi ? "max" : "";
              const name =
                this._hhmm(new Date(q[qi].start)) + ", " + this._fmt(v) + (qi === nowQ ? ", " + this._t("now") : "");
              const text = qi === nowQ ? `<b>${cellText(v)}</b>` : cellText(v);
              return (
                `<td class="${cls}" data-s="${m.hourly ? hi : qi}" tabindex="0" ` +
                `aria-label="${this._esc(name)}">${text}</td>`
              );
            }).join("");
            return (
              `<tr class="${g.includes(nowQ) ? "nowrow" : ""}"><th ` +
              `scope="row">${this._pad(q[g[0]].hour)}${this._dstMark(new Date(q[g[0]].start))}</th>${cells}</tr>`
            );
          })
          .join("");
        return (
          `<section class="tbl"><header><div><div class="tt" id="kairos-t-${pr.id}">${this._esc(pr.title)}</div>` +
          `<div class="ts">${this._pad(pr.from)}:00 \u2013 ${this._pad(pr.to % 24)}:00 ${this._esc(tzn)}</div></div>` +
          `<div class="ta">${this._th("average")} <b>${this._esc(this._fmtU(avgV))}</b></div></header>` +
          `<table aria-labelledby="kairos-t-${pr.id}"><thead><tr><th scope="col">${this._th("hour")}</th>${head}</tr>` +
          `</thead>` +
          `<tbody>${rowsHtml}</tbody></table></section>`
        );
      })
      .join("");
    return `<div class="tables">${html}</div>`;
  }

  _summaryText(m) {
    const now =
      m.cur >= 0
        ? this._t("sum_now", {
            price: this._fmt(m.prices[m.cur]),
            level: this._t("lvl_" + m.bands[m.cur]),
          })
        : "";
    return this._t("summary", {
      day: this._dayName(m.eff.day),
      vat: m.vatLabel,
      slot: m.slotWord,
      lo: this._fmt(m.pmin),
      lot: this._stampMs(new Date(m.slots[m.minI].start).getTime()),
      hi: this._fmt(m.pmax),
      hit: this._stampMs(new Date(m.slots[m.maxI].start).getTime()),
      av: this._fmt(m.av),
      avl: m.avgLabel,
      now,
    });
  }
}
