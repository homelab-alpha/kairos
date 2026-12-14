// The update cycle: render, head, status, and loading states. Mixed into KairosCard (see card/assemble.js).

class KairosCardUpdate {
  /* ------------------------------------------------------------------ update cycle */

  /**
   * Freezes the card height (it can only grow) and remembers the scroll position of the page and of every scrolling
   * ancestor. The returned function restores both, so a re-render never makes the page jump.
   */
  _scrollGuard(hold) {
    const spots = [];
    for (let n = this; n; n = n.assignedSlot || n.parentNode || n.host) {
      if (n.nodeType === 1 && n.scrollTop > 0) spots.push([n, n.scrollTop]);
    }
    const keep = this.offsetHeight;
    if (keep > 0) this.style.minHeight = keep + "px";
    const restore = () => spots.forEach(([n, top]) => n.scrollTop !== top && (n.scrollTop = top));
    // With `hold` the height stays frozen while the person keeps stepping; the next update releases it.
    // The scroll position is restored once, right after the render. A later restore would undo scrolling by the person.
    return () => {
      restore();
      requestAnimationFrame(() => {
        if (!hold) this.style.minHeight = "";
      });
    };
  }

  /** Re-renders without moving the page: the card height and every scroll position are kept during the update. */
  _update() {
    if (this._still) return this._render();
    this.style.minHeight = "";
    const guard = this._scrollGuard();
    try {
      this._render();
    } finally {
      guard();
    }
  }

  _render() {
    if (!this._config || !this._el) return;
    this._measure();
    if (!this._hass) {
      this._renderLoading();
      return;
    }
    this._probeHistory();
    const id = this._entityId();
    const st = this._hass.states[id];
    const q = Math.floor(Date.now() / 900000);
    const viewKey = [st ? st.last_updated : "none", JSON.stringify(this._config), JSON.stringify(this._ui)].join("|");
    const key = [
      viewKey,
      st ? st.state : "",
      q,
      this._cw,
      this._mode,
      this._scheme,
      this._loc(),
      this._tz(),
      this._hour12(),
      this._showData,
    ].join("|");
    if (key === this._renderKey) return;
    this._renderKey = key;
    // Animate only when the person changes what is shown (config, day, view), not on a data or clock refresh.
    const animKey = JSON.stringify(this._config) + "|" + JSON.stringify(this._ui);
    this._animate = animKey !== this._animKey && !this._still;
    this._animKey = animKey;

    this._m = null;
    this._renderControls();
    this._renderHead();
    let notice = null;
    if (!st) {
      notice = this._status("warn", this._t("e_missing"), this._esc(id), false);
    } else {
      try {
        const m = this._buildModel(st);
        if (m) {
          this._renderOk(m, st);
          return;
        }
        if (st.state === "unavailable")
          notice = this._status("warn", this._t("e_unavail"), this._t("e_unavail_d"), true);
        else if (st.state === "unknown" || this._histPending) {
          // While a day loads, keep the previous content (dimmed) instead of replacing it with a skeleton:
          // the layout keeps its height, so stepping from day to day does not jump.
          if (this._histPending && this._rendered) {
            this._el.root.classList.add("busy");
            return;
          }
          notice = this._skeleton();
        } else notice = this._emptyStatus();
      } catch (err) {
        console.error("kairos-card: unable to render the chart", err);
        this._m = null;
        notice = this._status("warn", this._t("e_render"), this._esc(err && err.message ? err.message : err), true);
      }
    }
    this._rendered = false;
    this._el.root.classList.remove("busy");
    this._setRegions({ chart: notice });
  }

  _setRegions(map) {
    ["sum", "chart", "stats", "extra", "data", "foot"].forEach((k) => {
      this._el[k].innerHTML = map[k] || "";
    });
  }

  _status(icon, title, detail, retry) {
    return (
      `<div class="status" role="status">${kairosIcon(icon)}<div class="st">${title}</div>` +
      `<div class="sd">${detail}</div>` +
      (retry ? `<button type="button" class="btn" data-act="retry">${this._th("retry")}</button>` : "") +
      `</div>`
    );
  }

  _emptyStatus() {
    const alt =
      this._eff().day !== "today"
        ? `<button type="button" class="btn" data-act="today">${this._th("show_today")}</button>`
        : "";
    return (
      `<div class="status" role="status">${kairosIcon("clock")}<div class="st">${this._th("empty")}</div>` +
      `<div class="sd">${this._th(this._histKey(this._eff().day) ? "cal_nohist" : "empty_d")}</div>${alt}</div>`
    );
  }

  _skeleton() {
    return (
      `<div role="status" aria-label="${this._esc(this._t("loading"))}" aria-busy="true">` +
      `<div class="skel" style="height:${this._mode === "compact" ? 200 : 260}px"></div>` +
      `<div class="skel" style="height:64px;margin-top:16px"></div></div>`
    );
  }

  _renderLoading() {
    this._renderKey = "";
    this._renderHead();
    this._setRegions({
      sum: `<div class="skel" style="height:56px;width:60%"></div>`,
      chart: this._skeleton(),
    });
  }

  _renderHead() {
    const c = this._config;
    if (!c.show_header) {
      this._el.head.innerHTML = "";
      return;
    }
    const eff = this._eff();
    const day = this._dayName(eff.day);
    // The source gives the title and logo; the custom source uses the title and icon of the configuration.
    const src = KAIROS_SOURCES[c.source] || KAIROS_SOURCES.custom;
    // `title` and `icon` belong to the custom source; the other sources show their own title and logo.
    const own = (c.source || "custom") === "custom";
    const text = this._esc(String((own && c.title) || src.title).replace(/\{day\}/g, day));
    const iconLogo = (name) =>
      customElements.get("ha-icon")
        ? `<span class="logo custom"><ha-icon icon="${this._esc(name)}"></ha-icon></span>`
        : `<span class="logo custom">${kairosIcon("bolt")}</span>`;
    let logo = "";
    if (own && c.icon === false) logo = "";
    else if (own && c.icon) logo = iconLogo(c.icon);
    else if (own) logo = `<span class="logo brand">${KAIROS_MARKS.custom()}</span>`;
    else logo = KAIROS_MARKS[c.source] ? `<span class="logo">${KAIROS_MARKS[c.source]()}</span>` : iconLogo(src.icon);
    // Subtitle: the selected day and its date in the Home Assistant time zone.
    let date = "";
    try {
      date = this._dtf("date", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(this._dayDate(eff.day));
    } catch (err) {
      date = "";
    }
    // A specific date is its own label, so the long date alone is enough.
    let sub = date ? (this._isDateKey(eff.day) ? date : `${day} \u00B7 ${date}`) : day;
    const sp = eff.range ? this._rangeSpec(eff.range) : null;
    if (sp) {
      const md = (ms, y) =>
        this._dtf(
          y ? "mdy" : "md",
          y ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" },
        ).format(new Date(ms));
      sub = `${day} \u00B7 ${md(sp.start)} \u2013 ${md(sp.end - 1, true)}`;
    }
    sub = this._esc(sub);
    const ttl =
      `<div class="ttl">${logo}<div class="tt"><div class="tt-t">${text}</div><div class="tt-s">${sub}</div>` +
      `</div></div>`;
    this._el.head.innerHTML =
      c.edit_button && this._canEdit()
        ? `<div class="hrow">${ttl}<button type="button" class="cbtn" data-act="edit" ` +
          `aria-label="${this._esc(this._t("edit_card"))}">` +
          kairosIcon(KAIROS_EDIT_ICONS.includes(c.edit_button_icon) ? c.edit_button_icon : "sliders") +
          "</button></div>"
        : ttl;
  }
}
