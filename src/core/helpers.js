// Small helpers of the card and the editor: colors, hours, clamp, and keyboard handling of radio groups.

/** Linearly interpolates between two hex colors. t is clamped to 0..1. */
function kairosInterpolateColor(color1, color2, t) {
  const a = Math.max(0, Math.min(1, t));
  const rgb = (hex) => {
    const v = hex.replace("#", "");
    return {
      r: parseInt(v.slice(0, 2), 16),
      g: parseInt(v.slice(2, 4), 16),
      b: parseInt(v.slice(4, 6), 16),
    };
  };
  const c1 = rgb(color1);
  const c2 = rgb(color2);
  const ch = (s, e) => Math.round(s + (e - s) * a);
  const hx = (v) => v.toString(16).padStart(2, "0");
  return "#" + hx(ch(c1.r, c2.r)) + hx(ch(c1.g, c2.g)) + hx(ch(c1.b, c2.b));
}

/**
 * True when slot "b" belongs to the same clock hour as the directly preceding slot "a".
 * The minute must increase: on the day that daylight saving time ends, the hour 02:00-03:00 occurs twice
 * in a row, and the second occurrence (minute drops back to 0) must start a new hour.
 */
function kairosSameHour(a, b) {
  return a.hour === b.hour && b.minute > a.minute;
}

const kairosClamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * Arrow keys, Home, and End move to and choose the next radio in a radio group, as in the ARIA radio group pattern.
 * The arrows wrap at the ends, and Left and Right follow the text direction (RTL). Disabled radios are skipped.
 * Returns true when the key was handled.
 */
function kairosRadioKey(e) {
  const btn = e.target.closest && e.target.closest('[role="radio"]');
  const group = btn && btn.closest('[role="radiogroup"]');
  if (!group || e.altKey || e.ctrlKey || e.metaKey) return false;
  const rtl = getComputedStyle(group).direction === "rtl";
  const step = {
    ArrowDown: 1,
    ArrowUp: -1,
    ArrowRight: rtl ? -1 : 1,
    ArrowLeft: rtl ? 1 : -1,
  }[e.key];
  const all = [...group.querySelectorAll('[role="radio"]')];
  const on = all.filter((b) => !b.disabled && b.getAttribute("aria-disabled") !== "true");
  if (!on.length || (!step && e.key !== "Home" && e.key !== "End")) return false;
  let next;
  if (e.key === "Home") next = on[0];
  else if (e.key === "End") next = on[on.length - 1];
  else next = on[(on.indexOf(btn) + step + on.length) % on.length] || on[0];
  e.preventDefault();
  if (next !== btn) {
    const v = next.dataset.v;
    next.click();
    // A click can build the group again; focus the radio with the same value.
    const now = group.isConnected ? next : null;
    const root = btn.getRootNode();
    const target = now && now.isConnected ? now : root.querySelector(`[role="radio"][data-v="${CSS.escape(v)}"]`);
    if (target) target.focus();
  }
  return true;
}

/** Keeps one tab stop per radio group: the checked radio, or the first one when none is checked. */
function kairosRadioTabs(btns, idx) {
  const stop = idx >= 0 ? idx : 0;
  btns.forEach((b, i) => (b.tabIndex = i === stop ? 0 : -1));
}

/**
 * Copies the methods, getters, and setters of each mixin class onto the prototype of `target`, as if they were
 * written in its class. Throws when a name already exists, so one source file cannot silently replace a method of
 * another.
 */
function kairosMix(target, ...mixins) {
  for (const mixin of mixins) {
    for (const name of Object.getOwnPropertyNames(mixin.prototype)) {
      if (name === "constructor") continue;
      if (Object.prototype.hasOwnProperty.call(target.prototype, name)) {
        throw new Error(`Kairos: ${mixin.name}.${name} already exists on ${target.name}`);
      }
      Object.defineProperty(target.prototype, name, Object.getOwnPropertyDescriptor(mixin.prototype, name));
    }
  }
}
