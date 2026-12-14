// Selection of a slot: the callout, announcements, and picking. Mixed into KairosCard (see card/assemble.js).

class KairosCardSelection {
  /* ------------------------------------------------------------------ selection */

  _info(i) {
    const m = this._m;
    const s = m.slots[i];
    return {
      s,
      price: m.prices[i],
      band: m.bands[i],
      range: this._slotRange(s),
    };
  }

  _calloutHtml(i) {
    const m = this._m;
    const { s, price, band, range } = this._info(i);
    let html =
      `<div class="cl-t">${this._esc(range)}${i === m.cur ? " \u00B7 " + this._esc(this._t("now")) : ""}</div>` +
      `<div class="cl-p">${this._numText(price)} <span>${this._esc(m.unit)}</span></div>` +
      `<div class="cl-b band-${band}">` +
      kairosIcon(band === "low" ? "arrowDown" : band === "high" ? "arrowUp" : "flat") +
      `${this._th("lvl_" + band)}</div>`;
    if (m.stacked) {
      html += m.brk
        .map(
          (b) =>
            `<div class="cl-l"><i style="background:${b.c}"></i>${this._esc(b.label)}<b>${this._numText(s[b.k])}</b>` +
            `</div>`,
        )
        .join("");
    }
    return html;
  }

  /** Updates the selection overlay, callout, and live region for the selected (or current) slot. */
  _show(idx) {
    const m = this._m;
    if (!m || !m.meta) return;
    const root = this.shadowRoot;
    const meta = m.meta;
    const sel = idx !== null && idx !== undefined && idx >= 0 && idx < m.count;
    const i = sel ? idx : m.cur;

    const cur = root.getElementById("cur");
    const co = root.getElementById("callout");
    if (cur) cur.classList.toggle("on", sel && meta.hasChart);
    if (!sel) {
      if (co) co.classList.remove("on");
      return;
    }
    const px = meta.cx[i];
    const py = m.stacked ? meta.yStack[i] : meta.ys[i];
    if (px < meta.ml - 0.5 || px > meta.ml + meta.pw + 0.5) {
      if (cur) cur.classList.remove("on");
      if (co) co.classList.remove("on");
      return;
    }
    if (cur && meta.hasChart) {
      root.getElementById("cur-rule").style.transform = `translate(${px}px,0)`;
      root.getElementById("cur-dot").style.transform = `translate(${px}px,${py}px)`;
    }
    if (co) {
      co.innerHTML = this._calloutHtml(i);
      co.classList.add("on");
      const plot = co.parentElement;
      const pwid = plot.clientWidth || meta.W;
      const cw = co.offsetWidth || 120;
      const chh = co.offsetHeight || 60;
      const x = kairosClamp(px - cw / 2, 0, Math.max(0, pwid - cw));
      let y = 4;
      if (this._ptrY !== null && this._ptrY !== undefined) {
        y = kairosClamp(this._ptrY - chh - 28, 0, Math.max(0, (plot.clientHeight || meta.base) - chh));
      }
      co.style.transform = `translate(${x}px,${y}px)`;
    }
    this._announce(i);
  }

  /** Debounced live-region announcement so scrubbing does not flood screen readers. */
  _announce(i) {
    clearTimeout(this._announceT);
    this._announceT = setTimeout(() => {
      const m = this._m;
      const live = this.shadowRoot.getElementById("live");
      if (!m || !live || i < 0 || i >= m.count) return;
      live.textContent =
        this._info(i).range + ", " + this._fmt(m.prices[i]) + (i === m.cur ? ", " + this._t("now") : "");
    }, 450);
  }

  _select(i, pin) {
    this._hover = i;
    if (pin !== undefined) this._pinned = pin ? i : null;
    if (this._selRaf) return;
    this._selRaf = requestAnimationFrame(() => {
      this._selRaf = 0;
      this._show(this._hover);
    });
    this._touch();
  }

  _clearSelection() {
    this._pinned = null;
    this._hover = null;
    this._ptrY = null;
    clearTimeout(this._idle);
    this._idle = null;
    this._show(null);
  }

  /** Maps a pointer position to a slot index (chart or heatmap); null when outside and not clamping. */
  _pick(e, clamp) {
    const m = this._m;
    const meta = m && m.meta;
    if (!meta) return null;
    const plot = this._el.chart.querySelector(".plot");
    if (!plot) return null;
    const svgC = plot.querySelector("svg.c");
    if (svgC) {
      const r = svgC.getBoundingClientRect();
      if (!r.width) return null;
      let sx = ((e.clientX - r.left) * meta.W) / r.width;
      if (!clamp && (sx < meta.ml || sx > meta.ml + meta.pw)) return null;
      sx = kairosClamp(sx, meta.ml, meta.ml + meta.pw);
      let a = 0;
      let b = m.count - 1;
      while (a < b) {
        const mid = (a + b) >> 1;
        if (meta.cx[mid] < sx) a = mid + 1;
        else b = mid;
      }
      if (a > 0 && Math.abs(meta.cx[a - 1] - sx) <= Math.abs(meta.cx[a] - sx)) a -= 1;
      return a;
    }
    return null;
  }
}
