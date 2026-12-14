// The experimental Dashboard resource button: check, update, save, leave edit mode, and reload.
// Mixed into KairosCardEditor (see editor/assemble.js).

class KairosCardEditorUpdate {
  /** Shows a message on every row of the update action; `bad` marks an error. */
  _resNote(text, bad) {
    this.shadowRoot.querySelectorAll('[data-do="update_resource"]').forEach((btn) => {
      const row = btn.closest(".er");
      row.classList.toggle("bad", !!bad);
      row.querySelector(".d").textContent = text;
    });
  }

  /** The card dialog of Home Assistant that holds this editor, found through the shadow roots, or null. */
  _dialog() {
    let n = this;
    for (;;) {
      const root = n.getRootNode();
      if (!root || !root.host) return null;
      if (root.host.tagName === "HUI-DIALOG-EDIT-CARD") return root.host;
      n = root.host;
    }
  }

  /**
   * Closes the card dialog: presses Save when there are changes, and Cancel when there is nothing to save (Save is
   * disabled). Waits until the dialog has closed. Returns false when it did not close.
   */
  async _saveDialog(dlg) {
    const box = dlg.shadowRoot && dlg.shadowRoot.querySelector('[slot="primaryAction"]');
    const btns = box ? [...box.querySelectorAll("ha-button, mwc-button, button")] : [];
    if (!btns.length) return true;
    const save = btns[btns.length - 1];
    const off = save.disabled || save.hasAttribute("disabled");
    (off ? btns[0] : save).click();
    for (let i = 0; i < 25; i++) {
      await new Promise((r) => setTimeout(r, 200));
      if (!dlg.isConnected || !dlg.shadowRoot || !dlg.shadowRoot.querySelector('[slot="primaryAction"]')) return true;
    }
    return false;
  }

  _href() {
    return window.location.href;
  }

  _pressDone() {
    return kairosPressDone();
  }

  /** Leaves the dashboard edit mode by removing `?edit=1` from the address. Returns the new address or null. */
  _leaveEditMode() {
    const url = new URL(this._href());
    if (!url.searchParams.has("edit")) return null;
    url.searchParams.delete("edit");
    const next = url.pathname + url.search + url.hash;
    window.history.replaceState(window.history.state, "", next);
    window.dispatchEvent(
      new CustomEvent("location-changed", { detail: { replace: true }, bubbles: true, composed: true }),
    );
    return next;
  }

  /** Loads the page again so the browser takes the resource with the new `?v=`; with an address it loads that one. */
  _reloadPage(url) {
    if (url) window.location.replace(url);
    else window.location.reload();
  }

  /** Reload: save the card, leave the dashboard edit mode, then reload the page. */
  async _reload() {
    const dlg = this._dialog();
    if (dlg) {
      this._resNote(this._u("saving"));
      if (!(await this._saveDialog(dlg))) {
        this._resNote(this._u("not_saved"), true);
        return;
      }
    }
    // Done ends the edit mode the way the user would; the address is cleaned up as well, whatever happens.
    const pressed = this._pressDone();
    await new Promise((r) => setTimeout(r, pressed ? 600 : 300));
    const url = this._leaveEditMode();
    await new Promise((r) => setTimeout(r, 300));
    // The page loads from the address without `?edit=1`, so it starts outside the edit mode; the flag lets the
    // new page press Done again if Home Assistant brings the edit mode back.
    try {
      window.sessionStorage.setItem(KAIROS_EXIT_EDIT_KEY, String(Date.now()));
    } catch (e) {
      /* storage is optional */
    }
    this._reloadPage(url);
  }

  /**
   * Tells whether the resource is behind the file on the server; the buttons stay usable either way. The button stays
   * hidden until the first check tells that the card was installed by hand (`_resManaged` is then `false`), so it does
   * not show for a moment on a card that the Marketplace manages.
   */
  async _checkResource() {
    this._resNote(this._u("checking"));
    try {
      const st = await kairosCheckResource(this._hass);
      this._resManaged = st.managed;
      this._syncManaged();
      if (st.managed) {
        this._setStep("check");
        this._resNote(this._u("managed"));
        return;
      }
      this._setStep(st.available ? "update" : "check");
      this._resNote(this._u(st.available ? "update_available" : "up_to_date", { version: st.version }));
    } catch (err) {
      // An error shows the button, so the user can try again.
      this._resManaged = false;
      this._syncManaged();
      this._resNote(this._errText(err), true);
    }
  }

  /** Hides the smart button while it is unknown whether the Marketplace manages the resource, and when it does. */
  _syncManaged() {
    const hide = this._resManaged !== false;
    this.shadowRoot.querySelectorAll('[data-do="update_resource"]').forEach((b) => (b.hidden = hide));
  }

  /** Sets the step of the smart button on every row: `check`, then `update`, then `reload` (like a revolving door). */
  _setStep(step) {
    this._resStep = step;
    this.shadowRoot.querySelectorAll('[data-do="update_resource"]').forEach((b) => {
      b.dataset.step = step;
      b.textContent = this._u(step);
    });
  }

  /** Runs an action row: the smart button does the step it shows (check, update, or reload). */
  async _runAction() {
    const all = this.shadowRoot.querySelectorAll(".abtn");
    all.forEach((b) => (b.disabled = true));
    const step = this._resStep || "check";
    try {
      if (step === "check") await this._checkResource();
      else if (step === "reload") await this._reload();
      else {
        this._resNote(this._u("working"));
        const res = await kairosUpdateResource(this._hass);
        // An update that was not needed (the resource was already current) goes back to Check.
        this._setStep(res.key === "up_to_date" ? "check" : "reload");
        this._resNote(this._u(res.key, { version: res.version }));
      }
    } catch (err) {
      this._resNote(this._errText(err), true);
    }
    all.forEach((b) => (b.disabled = false));
    this._syncManaged();
  }
}
