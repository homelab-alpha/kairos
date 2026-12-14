// Builds the form of the editor from KAIROS_FORM and wires its controls.
// Mixed into KairosCardEditor (see editor/assemble.js).

class KairosCardEditorForm {
  /** Sections that are open: all of them, or only the ones marked `open` when the option is off. */
  _openSet() {
    const all = this._config.editor_expand_sections !== false;
    return new Set(KAIROS_FORM.filter((x) => all || x.open).map((x) => x.title));
  }

  /** Applies the expand option to every section, as the user flips it. */
  _applyOpen() {
    this._open = this._openSet();
    this.shadowRoot.querySelectorAll(".sec").forEach((sec) => {
      const open = this._open.has(KAIROS_FORM[Number(sec.dataset.sec)].title);
      sec.dataset.open = String(open);
      const b = sec.querySelector(".sh");
      if (b) b.setAttribute("aria-expanded", String(open));
    });
  }

  _build() {
    this._built = true;
    this._builtLang = this._lang();
    this._open = this._openSet();
    const esc = kairosEsc;
    const chevrons =
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 9.5 5-4.5 5 4.5M7 14.5l5 4.5 5-4.5"/>` + `</svg>`;
    const rowHtml = (r) => {
      const label = esc(this._label(r.k));
      const hint = esc(this._e("hint", r.k) || "");
      const ph = KAIROS_DEFAULTS[r.k] !== undefined && KAIROS_DEFAULTS[r.k] !== null ? esc(KAIROS_DEFAULTS[r.k]) : "";
      // Wide controls sit below their label; compact ones on the right (like iOS Settings).
      const stack = ["entity", "list", "text", "bands"].includes(r.t) || (r.t === "seg" && r.o.length > 2);
      let ctl = "";
      if (r.t === "seg") {
        ctl =
          `<div class="seg" role="radiogroup" aria-label="${label}" data-g="${r.k}" style="--n:${r.o.length}">` +
          `<span class="th"></span>` +
          r.o
            .map(
              (o) =>
                `<button type="button" role="radio" aria-checked="false" data-k="${r.k}" data-v="${o}">` +
                `${esc(this._optLabel(o, r.k))}</button>`,
            )
            .join("") +
          `</div>`;
      } else if (r.t === "bool") {
        ctl =
          `<button type="button" class="sw" role="switch" aria-checked="false" data-b="${r.k}" aria-label="${label}">` +
          `<span class="swl">${label}</span><span class="track"><span class="mark"></span><span class="k"></span>` +
          `</span></button>`;
      } else if (r.t === "select") {
        ctl =
          `<div class="sl"><select data-s="${r.k}" aria-label="${label}">` +
          r.o.map((o) => `<option value="${o}">${esc(this._optLabel(o, r.k))}</option>`).join("") +
          `</select>${chevrons}</div>`;
      } else if (r.t === "num") {
        ctl =
          `<div class="nf"><input type="text" inputmode="decimal" data-n="${r.k}" aria-label="${label}" ` +
          `placeholder="${esc(r.ph || "")}" ` +
          `aria-describedby="d-${r.k}"><span class="u" aria-hidden="true">${r.u ? esc(r.u) : ""}</span></div>`;
      } else if (r.t === "action") {
        ctl =
          `<button type="button" class="abtn" data-do="${r.act || r.k}" data-step="check"` +
          `${this._resManaged === false ? "" : " hidden"}>` +
          `${this._u("check")}</button>`;
      } else if (r.t === "list") {
        ctl = `<input type="text" class="wide" data-l="${r.k}" aria-label="${label}" placeholder="sensor.a, sensor.b">`;
      } else if (r.t === "bands") {
        ctl = `<input type="text" class="wide" data-bd="${r.k}" aria-label="${label}" placeholder="auto">`;
      } else if (r.t === "entity") {
        ctl = customElements.get("ha-entity-picker")
          ? `<ha-entity-picker data-picker="${r.k}" allow-custom-entity></ha-entity-picker>`
          : `<input type="text" class="wide" data-t="${r.k}" aria-label="${label}" placeholder="${ph}">`;
      } else {
        ctl = `<input type="text" class="wide" data-t="${r.k}" aria-label="${label}" placeholder="${ph}">`;
      }
      const num = r.t === "num" ? ` data-min="${r.min ?? ""}" data-max="${r.max ?? ""}" data-int="${!!r.int}"` : "";
      return (
        `<div class="er${stack ? " stack" : ""}" data-row="${r.k}"${r.dep ? ` data-dep="${r.dep}"` : ""}` +
        `${r.only ? ` data-only="${r.only.join("=")}"` : ""}${num}>` +
        `<div class="lb"><span class="t">${label}</span>` +
        `<span class="d" id="d-${r.k}" ` +
        `data-hint="${hint}"${r.t === "action" ? ' aria-live="polite"' : ""}>${hint}</span></div>${ctl}</div>`
      );
    };
    const chev =
      `<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ` +
      `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 5.5 6.5 6.5-6.5 6.5"/></svg>`;
    this.shadowRoot.innerHTML =
      `<style id="tok"></style><style>${KAIROS_EDITOR_CSS}</style><div class="ed">` +
      KAIROS_FORM.map((sec, i) => {
        const open = this._open.has(sec.title);
        return (
          `<div class="sec" data-sec="${i}" data-open="${open}">` +
          `<button type="button" class="sh" aria-expanded="${open}" aria-controls="sec-${i}">` +
          `<span>${esc(this._section(sec.title))}</span>${chev}</button>` +
          `<div class="body"><div class="list" id="sec-${i}" role="group" ` +
          `aria-label="${esc(this._section(sec.title))}">${sec.rows.map(rowHtml).join("")}</div></div></div>`
        );
      }).join("") +
      `<div class="foot">Kairos · v${KAIROS_VERSION}</div></div>`;
    this._applyScheme();
    const root = this.shadowRoot;
    if (!this._wired) this._wire(root);
    root.querySelectorAll("[data-picker]").forEach((picker) => {
      picker.hass = this._hass;
      picker.includeDomains = ["sensor"];
    });
    this._sync();
  }

  /** Attaches the event handlers of the editor once; they work on the rows, which are built again on a new language. */
  _wire(root) {
    this._wired = true;
    root.addEventListener("keydown", (e) => kairosRadioKey(e));
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("sh")) {
        const sec = b.closest(".sec");
        const open = sec.dataset.open !== "true";
        sec.dataset.open = String(open);
        b.setAttribute("aria-expanded", String(open));
        const title = KAIROS_FORM[Number(sec.dataset.sec)].title;
        if (open) this._open.add(title);
        else this._open.delete(title);
        return;
      }
      if (b.disabled) return;
      if (b.dataset.do) this._runAction(b);
      else if (b.dataset.k) this._set(b.dataset.k, b.dataset.v);
      else if (b.dataset.b) this._set(b.dataset.b, b.getAttribute("aria-checked") !== "true");
    });
    // Numbers are checked while typing: an out-of-range value is flagged and never reaches the card.
    root.addEventListener("input", (e) => {
      const t = e.target;
      if (t.dataset && t.dataset.n) this._checkNum(t);
    });
    root.addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset.s) this._set(t.dataset.s, t.value);
      else if (t.dataset.t) this._set(t.dataset.t, t.value.trim());
      else if (t.dataset.l) {
        const list = t.value
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean);
        this._set(t.dataset.l, list.length ? list : undefined);
      } else if (t.dataset.bd) {
        const v = t.value.trim().toLowerCase();
        const nums = v.split(/[\s,;]+/).map((x) => parseFloat(x.replace(",", ".")));
        const ok = v === "" || v === "auto" || (nums.length === 2 && nums.every(Number.isFinite));
        this._flag(t, !ok, this._u("enter_bands"));
        if (v === "" || v === "auto") this._set(t.dataset.bd, undefined);
        else if (ok) this._set(t.dataset.bd, nums);
      } else if (t.dataset.n) {
        const n = this._checkNum(t);
        if (n !== false) this._set(t.dataset.n, n);
      }
    });
    root.addEventListener("value-changed", (e) => {
      const p = e.target.closest && e.target.closest("[data-picker]");
      if (p) {
        e.stopPropagation();
        this._set(p.dataset.picker, e.detail && e.detail.value);
      }
    });
  }
}
