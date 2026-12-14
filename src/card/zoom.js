// Zoom of the time axis. Mixed into KairosCard (see card/assemble.js).

class KairosCardZoom {
  /* ------------------------------------------------------------------ zoom (time axis) */

  /** Whether zoom is enabled for the device in use (touch screens use zoom_touch, others zoom_desktop). */
  _zoomOn() {
    const c = this._config;
    return this._coarse() ? !!c.zoom_touch : !!c.zoom_desktop;
  }

  /** Whether the primary pointer is a touch screen. */
  _coarse() {
    try {
      return !!(window.matchMedia && window.matchMedia("(pointer:coarse)").matches);
    } catch (err) {
      return false;
    }
  }

  /** Smallest visible fraction of the span: about six slots. */
  _minZoom() {
    return Math.min(1, 6 / Math.max(1, this._m ? this._m.count : 1));
  }

  /** Horizontal position of a pointer inside the plot area, as a fraction 0..1. */
  _plotFrac(clientX) {
    const m = this._m;
    const svgC = this._el.chart.querySelector("svg.c");
    if (!m || !m.meta || !svgC) return 0.5;
    const r = svgC.getBoundingClientRect();
    if (!r.width) return 0.5;
    const sx = ((clientX - r.left) * m.meta.W) / r.width;
    return kairosClamp((sx - m.meta.ml) / m.meta.pw, 0, 1);
  }

  /** Sets the zoom window from a start fraction and a width; a full window clears the zoom. */
  _applyZoom(a, w) {
    const nw = kairosClamp(w, this._minZoom(), 1);
    const na = kairosClamp(a, 0, 1 - nw);
    const next = nw >= 0.999 ? null : { a: na, b: na + nw };
    const same = (!next && !this._zoom) || (next && this._zoom && next.a === this._zoom.a && next.b === this._zoom.b);
    if (same) return;
    this._zoom = next;
    if (this._zoomRaf) return;
    this._zoomRaf = requestAnimationFrame(() => {
      this._zoomRaf = 0;
      this._redrawChart();
    });
  }

  /** Zooms by a factor (below 1 zooms in) around a fraction of the visible window. */
  _zoomBy(factor, focus = 0.5) {
    const z = this._zoom || { a: 0, b: 1 };
    const w = z.b - z.a;
    const nw = kairosClamp(w * factor, this._minZoom(), 1);
    this._applyZoom(z.a + focus * w - focus * nw, nw);
  }

  /**
   * Zooms by a factor from a button or a key. With a selected slot, the new window is centered on that slot, so a
   * zoomed chart can move to any part of the day without dragging: select a slot, then zoom.
   */
  _zoomStep(factor) {
    const m = this._m;
    const i = this._pinned;
    if (!m || i === null || i === undefined || i < 0 || i >= m.count) {
      this._zoomBy(factor);
      return;
    }
    const z = this._zoom || { a: 0, b: 1 };
    const nw = kairosClamp((z.b - z.a) * factor, this._minZoom(), 1);
    const t0 = m.slots[0].ms0;
    const span = m.slots[m.count - 1].ms1 - t0;
    const f = (m.slots[i].ms0 + m.slots[i].ms1 - 2 * t0) / (2 * span);
    this._applyZoom(f - nw / 2, nw);
  }

  /** Brings a slot into the zoom window. */
  _reveal(i) {
    const m = this._m;
    if (!this._zoom || !m) return;
    const t0 = m.slots[0].ms0;
    const span = m.slots[m.count - 1].ms1 - t0;
    const f = (m.slots[i].ms0 + m.slots[i].ms1 - 2 * t0) / (2 * span);
    const { a, b } = this._zoom;
    if (f < a || f > b) this._applyZoom(f - (b - a) / 2, b - a);
  }

  /** Redraws the chart graphic in place (the container stays, so pointer capture survives a gesture). */
  _redrawChart() {
    const m = this._m;
    if (!m || !m.meta || !this._config.show_chart) return;
    this._animate = false;
    const chart = this._chart(m);
    m.meta = chart.meta;
    const old = this._el.chart.querySelector("svg.c");
    if (old && chart.svg) old.outerHTML = chart.svg;
    this._syncZoomUi();
    this._show(this._hover);
  }

  _syncZoomUi() {
    const q = (id) => this._el.chart.querySelector(`button[data-z="${id}"]`);
    const out = q("out");
    if (!out) return;
    const z = this._zoom;
    out.parentElement.classList.toggle("on", !!z);
    out.disabled = !z;
    q("reset").hidden = !z;
    q("in").disabled = !!z && z.b - z.a <= this._minZoom() + 1e-6;
  }
}
