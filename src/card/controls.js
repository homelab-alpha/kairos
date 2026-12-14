// The controls (view, resolution, chart style), patched instead of re-created. Mixed into KairosCard (see
// card/assemble.js).

class KairosCardControls {
  /* ------------------------------------------------------------------ controls (patched, not re-created) */

  _renderControls() {
    if (!this._config.show_controls || this._mode === "kiosk") {
      this._el.ctl.innerHTML = "";
      this._ctlKey = "";
      return;
    }
    const html = this._controlsHtml();
    if (html !== this._ctlKey) {
      this._ctlKey = html;
      this._el.ctl.innerHTML = html;
    }
    this._syncControls();
  }

  _controlsHtml() {
    const c = this._config;
    const eff = this._eff();
    const on = (opt) => c[opt] !== false;
    const esc = (s) => this._esc(s);

    // Segmented control: mutually exclusive choices. Icon-only options use their name as label and tooltip.
    const seg = (key, groupName, options) => {
      const items = options.filter(Boolean);
      if (items.length < 2) return "";
      const buttons = items
        .map((o) => {
          const name = o.name || o.text;
          const dis = o.disabled ? ' aria-disabled="true"' : "";
          const desc = o.describedby ? ` aria-describedby="${o.describedby}"` : "";
          return (
            `<button type="button" role="radio" aria-checked="false" data-k="${key}" data-v="${o.v}" ` +
            `aria-label="${esc(name)}" title="${esc(o.title || name)}"${dis}${desc}>` +
            `${o.icon ? kairosIcon(o.icon) : ""}${o.text ? `<span>${esc(o.text)}</span>` : ""}</button>`
          );
        })
        .join("");
      return (
        `<div class="seg" role="radiogroup" aria-label="${esc(groupName)}" data-g="${key}" ` +
        `style="--n:${items.length}">${`<span class="th"></span>`}${buttons}</div>`
      );
    };

    // Day control: a stepper "< Today >" (Today returns to today) and a separate calendar button on the right.
    const chev = (d) => kairosIcon(d < 0 ? "left" : "right");
    const days = on("show_day_button")
      ? `<div class="dgrp"><div class="dwrap">` +
        `<div class="dstep" role="group" aria-label="${esc(this._t("g_day"))}">` +
        `<button type="button" class="nav" data-k="day_step" data-v="-1" aria-label="${esc(this._t("prev_day"))}" ` +
        `title="${esc(this._t("prev_day"))}">${chev(-1)}</button>` +
        `<button type="button" class="dlabel" data-act="today" aria-label="${esc(this._t("go_today"))}" ` +
        `title="${esc(this._t("go_today"))}"><span class="dl1">${esc(this._t("go_today"))}</span></button>` +
        `<button type="button" class="nav" data-k="day_step" data-v="1" aria-label="${esc(this._t("next_day"))}" ` +
        `title="${esc(this._t("next_day"))}">${chev(1)}</button></div>` +
        `<button type="button" class="cbtn" id="cbtn" data-act="cal" aria-haspopup="dialog" aria-expanded="false" ` +
        `aria-label="${esc(this._t("choose_day"))}" ` +
        `title="${esc(this._t("choose_day"))}">${kairosIcon("calendar")}</button>` +
        `<div id="calwrap"></div></div></div>`
      : "";
    const period = on("show_period_button")
      ? seg("period", this._t("g_period"), [
          ...this._periodChoices(eff.range).map((v) => ({
            v,
            text: this._t(PERIOD_KEYS[v][0]),
            name: this._t(PERIOD_KEYS[v][1]),
          })),
        ])
      : "";
    const style = on("show_chart_type_button")
      ? seg("chart_type", this._t("g_chart"), [
          { v: "bar", icon: "bars", name: this._t("n_bar") },
          { v: "line", icon: "lines", name: this._t("n_line") },
        ])
      : "";
    const views = seg("view", this._t("g_view"), [
      on("show_price_button") ? { v: "price", icon: "euro", name: this._t("v_price") } : null,
      on("show_heatmap_button") ? { v: "heatmap", icon: "flame", name: this._t("v_heat") } : null,
      on("show_breakdown_button") ? { v: "breakdown", icon: "receipt", name: this._t("v_brk") } : null,
    ]);
    // Stepper for the cheapest slots; heatmap view on today and tomorrow only, while the legend is visible.
    let step = "";
    if (c.show_cheapest_stepper === true && this._cheapestApplies() && c.show_legend) {
      step =
        `<div class="step" role="group" id="stp">` +
        `<button type="button" data-k="cheapest_step" data-v="-1" aria-label="${esc(this._t("fewer"))}" ` +
        `title="${esc(this._t("fewer"))}">${kairosIcon("minus")}</button>` +
        `<span class="stv" aria-hidden="true"></span>` +
        `<button type="button" data-k="cheapest_step" data-v="1" aria-label="${esc(this._t("more"))}" ` +
        `title="${esc(this._t("more"))}">${kairosIcon("plus")}</button></div>`;
    }
    const tools = [views, period, style, step].filter(Boolean).join("");
    if (!days && !tools) return "";
    return `<div class="bar">${days}${tools ? `<div class="tools">${tools}</div>` : ""}</div>`;
  }

  /** Updates the state of the persistent controls so the segmented thumb can animate. */
  _syncControls() {
    this._syncDayStepper();
    const eff = this._eff();
    const cur = {
      day: eff.day,
      period: eff.period,
      chart_type: this._resolvedStyle || eff.style,
      view: eff.view,
    };
    this._el.ctl.querySelectorAll(".seg").forEach((seg) => {
      const btns = [...seg.querySelectorAll("button")];
      const v = cur[seg.dataset.g];
      let idx = btns.findIndex((b) => b.dataset.v === v);
      btns.forEach((b, i) => b.setAttribute("aria-checked", String(i === idx)));
      kairosRadioTabs(btns, idx);
      if (idx < 0) idx = 0;
      seg.style.setProperty("--i", idx);
      seg.classList.toggle("none", btns.findIndex((b) => b.dataset.v === v) < 0);
    });
    const stp = this._el.ctl.querySelector("#stp");
    if (stp) {
      const { val, max } = this._stepValue();
      stp.querySelector(".stv").textContent = String(val);
      const hourly = eff.period === "hour";
      const name = `${this._t(hourly ? "step_h" : "step_q")}: ${val > 0 ? val : this._t("off")}`;
      stp.setAttribute("aria-label", name);
      stp.title = name;
      const [minus, plus] = stp.querySelectorAll("button");
      minus.disabled = val <= 0;
      plus.disabled = val >= max;
    }
  }
}
