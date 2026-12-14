// Input handling: pointer, wheel, hover, keyboard, and clicks. Mixed into KairosCard (see card/assemble.js).

class KairosCardInput {
  /* ------------------------------------------------------------------ input handling */

  _onPointerDown(e) {
    const plot = e.target.closest && e.target.closest(".plot");
    if (!plot || !this._m) return;
    if (e.target.closest(".zm")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.pointerType !== "mouse" && this._config.zoom_touch) {
      // A second finger pans a zoomed chart; scrubbing stops.
      this._pts = this._pts || new Map();
      this._pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this._pts.size === 2 && this._m.meta && this._m.count > 1) {
        try {
          plot.setPointerCapture(e.pointerId);
        } catch (err) {
          /* ignore */
        }
        this._drag = null;
        this._clearSelection();
        const [p, q] = [...this._pts.values()];
        this._pinch = { x: (p.x + q.x) / 2, z: this._zoom };
        return;
      }
      if (this._pts.size > 2) return;
    } else if (e.pointerType === "mouse" && this._zoom && this._config.zoom_desktop) {
      this._pan = { x: e.clientX, z: this._zoom, moved: false };
    }
    const i = this._pick(e, false);
    this._drag = {
      id: e.pointerId,
      type: e.pointerType,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      start: i,
    };
    if (e.pointerType === "mouse") {
      // Click pins the selection; clicking the pinned slot releases it.
      if (i === null) return;
      this._ptrY = null;
      const same = this._pinned === i;
      this._select(same ? null : i, !same);
      if (same) this._clearSelection();
      return;
    }
    // Touch and pen: press and drag to scrub. Pointer capture keeps the drag alive outside the plot.
    try {
      plot.setPointerCapture(e.pointerId);
    } catch (err) {
      /* ignore */
    }
    this._ptrY = e.clientY - plot.getBoundingClientRect().top;
    if (i !== null) this._select(i, false);
  }

  _onPointerMove(e) {
    const plot = e.target.closest && e.target.closest(".plot");
    if (!plot || !this._m) return;
    if (e.pointerType !== "mouse" && this._pts && this._pts.has(e.pointerId)) {
      this._pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this._pinch && this._pts.size === 2) {
        const [p, q] = [...this._pts.values()];
        const z = this._pinch.z;
        if (z) {
          const meta = this._m.meta;
          const r = this._el.chart.querySelector("svg.c").getBoundingClientRect();
          const dx = (((p.x + q.x) / 2 - this._pinch.x) * meta.W) / r.width;
          const w = z.b - z.a;
          this._applyZoom(z.a - (dx / meta.pw) * w, w);
        }
        return;
      }
    }
    if (e.pointerType === "mouse" && this._pan && e.buttons & 1) {
      const meta = this._m.meta;
      const r = plot.querySelector("svg.c").getBoundingClientRect();
      const dx = ((e.clientX - this._pan.x) * meta.W) / r.width;
      if (this._pan.moved || Math.abs(dx) > 4) {
        if (!this._pan.moved) {
          this._pan.moved = true;
          this._clearSelection();
        }
        const w = this._pan.z.b - this._pan.z.a;
        this._applyZoom(this._pan.z.a - (dx / meta.pw) * w, w);
        return;
      }
    }
    if (e.pointerType === "mouse") {
      if (this._pan && this._pan.moved) return;
      if (this._pinned !== null) return;
      const i = this._pick(e, false);
      this._ptrY = null;
      if (i !== null) this._select(i);
      else if (this._hover !== null) this._clearSelection();
      return;
    }
    const d = this._drag;
    if (!d || d.id !== e.pointerId) return;
    if (Math.abs(e.clientX - d.x) > 6 || Math.abs(e.clientY - d.y) > 6) d.moved = true;
    this._ptrY = e.clientY - plot.getBoundingClientRect().top;
    const i = this._pick(e, true);
    if (i !== null) this._select(i, false);
  }

  _onPointerUp(e, cancelled) {
    if (e.pointerType === "mouse") {
      this._pan = null;
    } else if (this._pts) {
      this._pts.delete(e.pointerId);
      if (this._pinch) {
        if (this._pts.size < 2) this._pinch = null;
        this._drag = null;
        return;
      }
    }
    const d = this._drag;
    if (!d || d.id !== e.pointerId || e.pointerType === "mouse") return;
    this._drag = null;
    // Double tap: zoom in around the tapped point; double tap again to zoom out.
    if (this._config.zoom_touch && !cancelled && !d.moved && d.start !== null) {
      const now = Date.now();
      const last = this._lastTap;
      if (last && now - last.t < 350 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 32) {
        this._lastTap = null;
        this._clearSelection();
        if (this._zoom) this._applyZoom(0, 1);
        else this._zoomBy(0.25, this._plotFrac(e.clientX));
        return;
      }
      this._lastTap = { t: now, x: e.clientX, y: e.clientY };
    }
    // A drag releases back to "now"; a tap pins the slot until the idle timeout.
    if (cancelled || d.moved || d.start === null) this._clearSelection();
    else this._select(d.start, true);
  }

  _onPointerLeave(e) {
    if (e.pointerType === "mouse" && this._pinned === null && this._hover !== null) this._clearSelection();
  }

  _onWheel(e) {
    const m = this._m;
    const plot = e.target.closest && e.target.closest(".plot");
    if (!plot || !m || !m.meta || !m.meta.hasChart || m.count < 2 || e.target.closest(".zm")) return;
    if (!this._config.zoom_desktop) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
    const dx = e.deltaX * unit;
    const dy = e.deltaY * unit;
    const z = this._zoom;
    const pinch = e.ctrlKey; // a trackpad pinch arrives as a wheel event with ctrlKey
    // Sideways scrolling pans a zoomed chart.
    if (z && Math.abs(dx) > Math.abs(dy) && !pinch) {
      e.preventDefault();
      const w = z.b - z.a;
      this._applyZoom(z.a + (dx / m.meta.pw) * w, w);
      return;
    }
    const factor = Math.exp(dy * (pinch ? 0.01 : 0.0015));
    if (!z && factor > 1) return; // already fully zoomed out: let the page scroll
    e.preventDefault();
    this._zoomBy(factor, this._plotFrac(e.clientX));
  }

  /** Hovering a price in the price-view tables shows that slot in the chart (hover is optional, never required). */
  _onCellHover(e, enter) {
    if (e.pointerType !== "mouse" || this._pinned !== null) return;
    const td = e.target.closest && e.target.closest("td[data-s]");
    if (!td) return;
    if (enter) {
      this._ptrY = null;
      this._select(Number(td.dataset.s));
    } else if (!(e.relatedTarget && td.contains(e.relatedTarget))) this._clearSelection();
  }

  _onKey(e) {
    if (kairosRadioKey(e)) return;
    if (e.key === "Escape" && this._calOpen) {
      e.preventDefault();
      this._closeCal(true);
      return;
    }
    const td = e.target.closest && e.target.closest("td[data-s]");
    if (td && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      const i = Number(td.dataset.s);
      if (this._pinned === i) this._clearSelection();
      else this._select(i, true);
      return;
    }
    const plot = e.target.closest && e.target.closest(".plot");
    const m = this._m;
    if (!plot || !m) return;
    const last = m.count - 1;
    if (!e.ctrlKey && !e.metaKey && !e.altKey && m.meta && m.meta.hasChart && this._zoomOn()) {
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        this._zoomStep(0.5);
        return;
      }
      if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        this._zoomStep(2);
        return;
      }
      if (e.key === "0") {
        e.preventDefault();
        this._applyZoom(0, 1);
        return;
      }
    }
    const from = this._hover !== null && this._hover !== undefined ? this._hover : m.cur >= 0 ? m.cur : -1;
    const page = m.hourly ? 3 : 4;
    const rtl = getComputedStyle(plot).direction === "rtl";
    let i = null;
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd || e.key === "ArrowUp") i = Math.min(last, from + 1);
    else if (e.key === back || e.key === "ArrowDown") i = Math.max(0, from < 0 ? 0 : from - 1);
    else if (e.key === "PageUp") i = Math.max(0, from < 0 ? 0 : from - page);
    else if (e.key === "PageDown") i = Math.min(last, from + page);
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = last;
    else if (e.key === "Escape") {
      this._clearSelection();
      return;
    }
    if (i === null) return;
    e.preventDefault();
    this._ptrY = null;
    this._reveal(i);
    this._select(i, true);
  }

  _onClick(e) {
    if (this._calOpen && !(e.target.closest && e.target.closest(".dwrap"))) this._closeCal(false);
    const zb = e.target.closest && e.target.closest("button[data-z]");
    if (zb && !zb.disabled) {
      if (zb.dataset.z === "reset") this._applyZoom(0, 1);
      else this._zoomStep(zb.dataset.z === "in" ? 0.5 : 2);
      return;
    }
    const dd = e.target.closest && e.target.closest("button[data-d]");
    if (dd && !dd.disabled) {
      this._pickCalDay(dd.dataset.d);
      return;
    }
    const rb = e.target.closest && e.target.closest("button[data-r]");
    if (rb) {
      this._pickRange(rb.dataset.r);
      return;
    }
    const mo = e.target.closest && e.target.closest("button[data-mo]");
    if (mo && !mo.disabled) {
      this._calView = { y: this._calView.y, m: Number(mo.dataset.mo) };
      this._calMode = "days";
      this._renderCal();
      return;
    }
    const yr = e.target.closest && e.target.closest("button[data-yr]");
    if (yr && !yr.disabled) {
      this._calView = { y: Number(yr.dataset.yr), m: this._calView.m };
      this._calMode = "months";
      this._renderCal();
      return;
    }
    const up = e.target.closest && e.target.closest("button[data-up]");
    if (up) {
      this._calMode = this._calMode === "days" ? "months" : "years";
      this._renderCal();
      return;
    }
    const cm = e.target.closest && e.target.closest("button[data-cal]");
    if (cm) {
      const v = this._calView || {
        y: new Date().getFullYear(),
        m: new Date().getMonth(),
      };
      const dir = Number(cm.dataset.cal);
      if (this._calMode === "days") {
        const n = v.y * 12 + v.m + dir;
        this._calView = { y: Math.floor(n / 12), m: n % 12 };
      } else
        this._calView = {
          y: v.y + dir * (this._calMode === "years" ? 12 : 1),
          m: v.m,
        };
      this._renderCal();
      return;
    }
    const b = e.target.closest && e.target.closest("button[data-k]");
    if (b && !b.disabled && b.getAttribute("aria-disabled") !== "true") {
      clearTimeout(this._idle);
      this._idle = null;
      if (b.dataset.k === "day_step") {
        const cur = this._eff();
        if (cur.range) {
          // Range stepper: one whole period back or forward (never beyond the current period).
          const off = Math.min(0, this._rangeOffset() + Number(b.dataset.v));
          this._ui = { ...this._ui, rangeOffset: off };
        } else {
          // Day stepper: one calendar day back or forward (up to the last day that has prices).
          const n = this._addDays(this._dayParts(cur.day), Number(b.dataset.v));
          if (this._utc(n) <= this._utc(this._lastDay())) this._ui = { ...this._ui, day: this._nameOfDate(n) };
        }
      } else if (b.dataset.k === "cheapest_step") {
        // Stepper: one quarter per step, one hour per step in hour mode.
        const { val, max, hourly } = this._stepValue();
        const next = Math.max(0, Math.min(max, val + Number(b.dataset.v)));
        this._ui = { ...this._ui, cheapest: hourly ? next * 4 : next };
        // Re-render without a cross-fade and without letting the page scroll position change.
        const guard = this._scrollGuard(true);
        this._still = true;
        this._hover = null;
        this._pinned = null;
        try {
          this._update();
        } finally {
          this._still = false;
          guard();
        }
        if (!b.disabled) b.focus({ preventScroll: true });
        return;
      } else if (b.dataset.k === "period" && this._eff().range) {
        this._ui = { ...this._ui, res: b.dataset.v };
      } else {
        this._ui = { ...this._ui, [b.dataset.k]: b.dataset.v };
      }
      this._hover = null;
      this._pinned = null;
      this._update();
      return;
    }
    const a = e.target.closest && e.target.closest("[data-act]");
    if (a) {
      const act = a.dataset.act;
      if (act === "cal") {
        if (this._calOpen) this._closeCal(true);
        else this._openCal();
      } else if (act === "edit") {
        this._openEditor();
      } else if (act === "retry") {
        const id = this._entityId();
        if (this._hass && this._hass.callService) {
          Promise.resolve(
            this._hass.callService("homeassistant", "update_entity", {
              entity_id: id,
            }),
          ).catch(() => {});
        }
        this._renderKey = "";
        this._update();
      } else if (act === "today") {
        this._ui = {
          ...this._ui,
          day: "today",
          ...(this._eff().range ? { res: undefined, period: undefined } : {}),
        };
        this._update();
      } else if (act === "data") {
        // Toggle the data table in place: no re-render, so the scroll position and focus stay where they are.
        this._showData = !this._showData;
        const table = this.shadowRoot.getElementById("dtbl");
        if (table) table.classList.toggle("sr", !this._showData);
        a.setAttribute("aria-expanded", String(this._showData));
        a.innerHTML = kairosIcon("table") + this._t(this._showData ? "hide_data" : "show_data");
        // Keep the render key in sync so the next update does not rebuild the card for this change.
        this._renderKey = this._renderKey.replace(/(true|false)$/, String(this._showData));
      }
      return;
    }
    const td = e.target.closest && e.target.closest("td[data-s]");
    if (td) {
      const i = Number(td.dataset.s);
      if (this._pinned === i) this._clearSelection();
      else this._select(i, true);
    }
  }
}
