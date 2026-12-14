// Inline icons in the SF Symbols style (KAIROS_ICONS) and kairosIcon.

/** Original inline icons in the SF Symbols style: 24 px grid, 1.75 stroke, round caps and joins. */
const KAIROS_ICONS = {
  bolt: '<path d="M13 2.5 5.5 13.5H11l-1 8 7.5-11H12z"/>',
  left: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  right: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  up: '<path d="M5.5 14.5 12 8l6.5 6.5"/>',
  down: '<path d="M5.5 9.5 12 16l6.5-6.5"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="3.5"/><path d="M8 3.5v4M16 3.5v4M4 10.5h16"/>',
  arrowUp: '<path d="M12 19V5.5M6.5 11 12 5.5 17.5 11"/>',
  arrowDown: '<path d="M12 5v13.5M6.5 13 12 18.5 17.5 13"/>',
  flat: '<path d="M5 12h14"/>',
  warn: '<path d="M12 4 3 19.5h18z"/><path d="M12 10v4.5M12 17.2v.1"/>',
  euro: '<path d="M16.5 7.2a6 6 0 1 0 0 9.6M5 10.2h8M5 13.8h8"/>',
  flame:
    '<path d="M12 21a6 6 0 0 0 6-6c0-3.5-2.5-5.5-3.5-9-2 1-3 2.8-3 4.5-1.5-.5-2.3-1.7-2.5-3C7.5 9 6 11.5 6 15a6 6 ' +
    '0 0 0 6 6z"/>',
  receipt: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9.5 8.5h5M9.5 12.5h5"/>',
  bars: '<path d="M6 20v-8M12 20V5M18 20v-5"/>',
  lines: '<path d="m3.5 17 6-6.5 4 4 7-8"/>',
  retry: '<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.5 4.5V9H15"/>',
  sliders: '<path d="M5 8h14M5 16h14"/><circle cx="9" cy="8" r="2.2"/><circle cx="15" cy="16" r="2.2"/>',
  pencil: '<path d="M4.5 19.5 5.3 15 15.8 4.5a2.1 2.1 0 0 1 3 3L8.3 18z"/><path d="m14 6.3 3.7 3.7"/>',
  pencil_square:
    '<path d="M11 5H7a2.5 2.5 0 0 0-2.5 2.5v9A2.5 2.5 0 0 0 7 19h9a2.5 2.5 0 0 0 2.5-2.5V13"/><path d="M17.8 4.7a1.9 ' +
    '1.9 0 0 1 2.7 2.7L12.5 15.4 9 16l.6-3.5z"/>',
  gear:
    '<path d="M10.36 4.89L10.69 2.69L13.31 2.69L13.64 4.89A7.3 7.3 0 0 1 15.87 5.81L17.66 4.49L19.51 6.34L18.19 ' +
    "8.13A7.3 7.3 0 0 1 19.11 10.36L21.31 10.69L21.31 13.31L19.11 13.64A7.3 7.3 0 0 1 18.19 15.87L19.51 17.66L17.66 " +
    "19.51L15.87 18.19A7.3 7.3 0 0 1 13.64 19.11L13.31 21.31L10.69 21.31L10.36 19.11A7.3 7.3 0 0 1 8.13 18.19L6.34 " +
    "19.51L4.49 17.66L5.81 15.87A7.3 7.3 0 0 1 4.89 13.64L2.69 13.31L2.69 10.69L4.89 10.36A7.3 7.3 0 0 1 5.81 " +
    '8.13L4.49 6.34L6.34 4.49L8.13 5.81A7.3 7.3 0 0 1 10.36 4.89ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>',
  table: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4 10h16M10 10v9"/>',
  target: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8.5 12.5 12 16l3.5-3.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M6 12h12M12 6v12"/>',
  fit: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>',
  restore: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4.5 4.5v4.2h4.2"/>',
};

/** Returns an inline SVG icon; decorative (aria-hidden) by design. */
function kairosIcon(name) {
  return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${KAIROS_ICONS[name] || ""}</svg>`;
}

/* ==================================================================================================
 * BRAND MARKS (header logos)
 * A source shows a mark when KAIROS_MARKS has an entry for its key in KAIROS_SOURCES; otherwise it shows an `mdi` icon.
 * To add a mark: write a function that returns an inline SVG string (class "mark"), then add it to KAIROS_MARKS.
 * ================================================================================================== */
