// Source marks in the header: Nord Pool and the Kairos brand mark (KAIROS_MARKS).

/**
 * Nord Pool mark: the pixel-column mark, redrawn as inline SVG (no external image needed).
 * Columns are [x index, [top, bottom, color]...] on a 116 x 138 grid.
 */
const KAIROS_NORD_POOL_MARK = [
  [
    [46, 83, "#86bfdf"],
    [83, 111, "#63b3e1"],
  ],
  [
    [19, 59, "#67abd3"],
    [59, 104, "#4fa1cb"],
  ],
  [
    [26, 69, "#6fb0a8"],
    [69, 120, "#51998d"],
  ],
  [
    [0, 45, "#a9cdc7"],
    [45, 130, "#41897e"],
  ],
  [
    [22, 45, "#5f9c7a"],
    [45, 83, "#41905a"],
    [83, 135, "#31726a"],
  ],
  [
    [11, 83, "#5f9a43"],
    [83, 137, "#2e6b60"],
  ],
  [
    [11, 64, "#8dba3f"],
    [64, 120, "#37785a"],
  ],
  [
    [47, 75, "#aed06f"],
    [75, 104, "#479547"],
  ],
  [
    [38, 64, "#b4d78c"],
    [64, 94, "#8eb94e"],
  ],
];

function kairosNordPoolMark() {
  const w = 116 / 9;
  const rects = KAIROS_NORD_POOL_MARK.map((col, i) =>
    col
      .map(
        ([a, b, c]) =>
          `<rect x="${(i * w).toFixed(2)}" y="${a}" width="${(w + 0.3).toFixed(2)}" height="${b - a + 0.3}" ` +
          `fill="${c}"/>`,
      )
      .join(""),
  ).join("");
  return '<svg class="mark" viewBox="0 0 116 138" aria-hidden="true" focusable="false">' + `${rects}</svg>`;
}

/**
 * Kairos mark: the price line with quarter-hour steps and one highlighted dip. The line follows the label color and
 * the dip uses the brand accent (see `.logo.brand` in the styles and .github/branding/brand_guide.md).
 */
function kairosBrandMark() {
  return (
    '<svg class="mark" viewBox="34 26 84 84" aria-hidden="true" focusable="false">' +
    '<path d="M40 60 H52 V48 H64 V84 H76 V66 H88 V54 H100 V72 H112" class="bl" fill="none" ' +
    'stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle class="bd" cx="70" cy="84" r="7.5"/></svg>'
  );
}

/** Marks by source key (see KAIROS_SOURCES). A source without an entry shows its `icon`. */
const KAIROS_MARKS = {
  custom: kairosBrandMark,
  nord_pool: kairosNordPoolMark,
};
