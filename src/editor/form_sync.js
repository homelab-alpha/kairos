// Keeps the form and the config in step: reads, checks, and sets values.
// Mixed into KairosCardEditor (see editor/assemble.js).

class KairosCardEditorSync {
  /** Marks a row invalid (red outline, message in place of the hint) or clears it. */
  _flag(input, bad, msg) {
    const row = input.closest(".er");
    const d = row && row.querySelector(".d");
    input.setAttribute("aria-invalid", String(bad));
    if (row) row.classList.toggle("bad", bad);
    if (d) d.textContent = bad ? msg : d.dataset.hint;
  }

  /** Parses and validates a number field: returns the number, undefined (empty), or false (invalid). */
  _checkNum(input) {
    const row = input.closest(".er");
    const raw = input.value.trim().replace(",", ".");
    const min = row.dataset.min === "" ? -Infinity : Number(row.dataset.min);
    const max = row.dataset.max === "" ? Infinity : Number(row.dataset.max);
    const int = row.dataset.int === "true";
    if (raw === "") {
      this._flag(input, false);
      return undefined;
    }
    const n = Number(raw);
    const range = Number.isFinite(min) && Number.isFinite(max) ? this._u("range", { min, max }) : "";
    const ok = Number.isFinite(n) && n >= min && n <= max && (!int || Number.isInteger(n));
    this._flag(input, !ok, this._u(int ? "enter_int" : "enter_num", { range }));
    return ok ? n : false;
  }

  _set(key, val) {
    const c = { ...this._config };
    if (val === undefined || val === null || val === "") delete c[key];
    else c[key] = val;
    // A period that does not apply to the new start day goes back to that day's default.
    if (
      key === "day" &&
      c.period !== undefined &&
      !kairosPeriodsFor(c.day ?? KAIROS_DEFAULTS.day).o.includes(c.period)
    ) {
      delete c.period;
    }
    this._config = c;
    if (key === "editor_expand_sections") this._applyOpen();
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: c },
        bubbles: true,
        composed: true,
      }),
    );
    this._sync();
  }

  /** Shows only the periods that apply to the start day. */
  _syncPeriod() {
    const seg = this.shadowRoot.querySelector('.seg[data-g="period"]');
    if (!seg) return;
    const opts = kairosPeriodsFor(this._config.day ?? KAIROS_DEFAULTS.day).o;
    if (seg.dataset.o === opts.join()) return;
    seg.dataset.o = opts.join();
    seg.style.setProperty("--n", opts.length);
    seg.innerHTML =
      `<span class="th"></span>` +
      opts
        .map(
          (o) =>
            `<button type="button" role="radio" aria-checked="false" data-k="period" data-v="${o}">` +
            `${this._optLabel(o, "period")}</button>`,
        )
        .join("");
    const row = seg.closest(".er");
    if (row) row.classList.toggle("stack", opts.length > 2);
  }

  /** Updates values in place so inputs keep focus while the user types. */
  _sync() {
    const root = this.shadowRoot;
    const rows = {};
    KAIROS_FORM.forEach((s) => s.rows.forEach((r) => (rows[r.k] = r)));
    this._syncPeriod();
    root.querySelectorAll(".seg").forEach((seg) => {
      const v = String(this._val(seg.dataset.g, rows[seg.dataset.g]));
      const btns = [...seg.querySelectorAll("button")];
      const idx = btns.findIndex((b) => b.dataset.v === v);
      btns.forEach((b, i) => b.setAttribute("aria-checked", String(i === idx)));
      kairosRadioTabs(btns, idx);
      seg.style.setProperty("--i", Math.max(0, idx));
      seg.classList.toggle("none", idx < 0);
    });
    root.querySelectorAll("[data-b]").forEach((b) => b.setAttribute("aria-checked", String(!!this._val(b.dataset.b))));
    const active = root.activeElement;
    root.querySelectorAll("[data-s],[data-t],[data-n]").forEach((el) => {
      // A field with an invalid entry keeps what the user typed, so the message stays next to it.
      if (el === active || el.getAttribute("aria-invalid") === "true") return;
      const k = el.dataset.s || el.dataset.t || el.dataset.n;
      const v = this._config[k];
      el.value =
        v === undefined || v === null
          ? el.dataset.n
            ? String(KAIROS_DEFAULTS[k] ?? "")
            : el.dataset.s
              ? String(KAIROS_DEFAULTS[k])
              : ""
          : String(v);
      if (el.dataset.n) this._flag(el, false);
    });
    root.querySelectorAll("[data-l]").forEach((el) => {
      if (el === active) return;
      const v = this._config[el.dataset.l];
      el.value = Array.isArray(v) ? v.join(", ") : "";
    });
    root.querySelectorAll("[data-bd]").forEach((el) => {
      if (el === active || el.getAttribute("aria-invalid") === "true") return;
      const v = this._config[el.dataset.bd];
      el.value = Array.isArray(v) ? v.join(", ") : v && typeof v === "object" ? `${v.low}, ${v.high}` : "";
      this._flag(el, false);
    });
    root.querySelectorAll("[data-picker]").forEach((picker) => {
      picker.value = this._config[picker.dataset.picker] || this._val(picker.dataset.picker) || "";
    });
    // The Update section at the top of the editor follows the `update_menu` option.
    const top = root.querySelector('[data-row="update_resource_top"]');
    const topSec = top && top.closest(".sec");
    if (topSec) topSec.style.display = this._val("update_menu") ? "" : "none";
    // Rows that belong to one value of another option (title and icon: source custom) are hidden for the others.
    root.querySelectorAll(".er[data-only]").forEach((row) => {
      const [k, v] = row.dataset.only.split("=");
      row.style.display = String(this._val(k)) === v ? "" : "none";
    });
    // Rows that depend on another option are greyed out and inert while it is off.
    root.querySelectorAll(".er[data-dep]").forEach((row) => {
      const off = !this._val(row.dataset.dep);
      row.classList.toggle("off", off);
      row.querySelectorAll("input,select,button").forEach((el) => {
        el.disabled = off;
      });
    });
  }
}
