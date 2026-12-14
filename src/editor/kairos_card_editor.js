// The class KairosCardEditor.

/** Visual editor: collapsible inset-grouped sections with iOS-style rows. */
class KairosCardEditor extends HTMLElement {
  constructor() {
    super();
    this._config = {};
    this._hass = null;
    this._built = false;
    // Expanded sections (by title); the first sections start open.
    this._open = new Set(KAIROS_FORM.filter((x) => x.open).map((x) => x.title));
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    this._config = { ...config };
    if (!this._built) this._build();
    else this._sync();
  }

  set hass(hass) {
    this._hass = hass;
    // The language is only known once Home Assistant passes `hass`: build the texts again when it differs.
    if (this._built && this._builtLang !== this._lang()) this._build();
    this.shadowRoot.querySelectorAll("[data-picker]").forEach((picker) => (picker.hass = hass));
    this._applyScheme();
    if (!this._resChecked && hass) {
      this._resChecked = true;
      this._checkResource();
    }
  }

  _applyScheme() {
    const dark = !!(this._hass && this._hass.themes && this._hass.themes.darkMode);
    const tok = this.shadowRoot.getElementById("tok");
    if (tok) tok.textContent = kairosTokens(dark ? "dark" : "light", true);
  }

  _loc() {
    const h = this._hass;
    return (
      (h && ((h.locale && h.locale.language) || h.language)) ||
      (typeof navigator !== "undefined" && navigator.language) ||
      "en"
    );
  }

  _lang() {
    return String(this._loc()).toLowerCase().split("-")[0];
  }

  /** Editor text of a group (label, hint, opt, section, ui) in the language of Home Assistant, else English. */
  _e(group, key) {
    const d = KAIROS_ED[this._lang()] || KAIROS_ED.en;
    return (d[group] && d[group][key]) || KAIROS_ED.en[group][key];
  }

  /** A button text or message of the editor; `{name}` placeholders are filled from `vars`. */
  _u(key, vars) {
    return kairosFmt(this._e("ui", key), vars);
  }

  /** Text of an error: an editor message when it has a key, else its own message. */
  _errText(err) {
    return err && err.kairosKey ? this._u(err.kairosKey, err.kairosVars) : String((err && err.message) || err);
  }

  _label(k) {
    const t = this._e("label", k);
    if (t) return t;
    const s = k.replace(/_/g, " ");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /** Label of an option value; the start day (`row` day) has its own texts such as "This week". */
  _optLabel(o, row) {
    return (row === "day" && this._e("opt", "day:" + o)) || this._e("opt", String(o)) || this._label(o);
  }

  _section(title) {
    return this._e("section", title) || title;
  }

  _val(k, row) {
    const v = this._config[k];
    // The period follows the start day: a stored value that does not apply to it shows the default of that day.
    if (k === "period") {
      const pf = kairosPeriodsFor(this._config.day ?? KAIROS_DEFAULTS.day);
      return pf.o.includes(v) ? v : pf.d;
    }
    if (v !== undefined) return v;
    return row && row.d !== undefined ? row.d : KAIROS_DEFAULTS[k];
  }
}

KairosCard.guardEditMode = kairosGuardEditMode;
{
  let flag = 0;
  try {
    flag = Number(window.sessionStorage.getItem(KAIROS_EXIT_EDIT_KEY) || 0);
    window.sessionStorage.removeItem(KAIROS_EXIT_EDIT_KEY);
  } catch (e) {
    flag = 0;
  }
  kairosGuardEditMode(flag, () => window.location.href);
}
