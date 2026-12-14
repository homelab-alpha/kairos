// Source marks in the header: Nord Pool, ENTSO-E, and the Kairos brand mark (KAIROS_MARKS).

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
 * ENTSO-E mark, redrawn as inline SVG (no external image needed).
 * Shapes are drawn in order on a 512 x 512 grid: a `path` is a list of path segments, an `ellipse` is [cx, cy, rx, ry].
 * `opacity` is the fill opacity; `rule` is the fill rule.
 */
const KAIROS_ENTSOE_MARK = [
  {
    path: [
      "M137 224",
      "C127 151 176 79 245 43",
      "C302 13 369 2 411 35",
      "C461 73 484 143 474 210",
      "C469 245 454 274 432 297",
      "C395 339 340 360 279 361",
      "C213 362 161 326 142 278",
      "C135 260 134 242 137 224Z",
    ],
    fill: "#A5A0D0",
  },
  { ellipse: [207, 274, 170, 123], fill: "#514593", opacity: 0.88 },
  {
    path: [
      "M179 225",
      "C214 180 271 166 326 177",
      "C388 189 439 228 456 282",
      "C476 345 453 414 406 458",
      "C366 495 301 501 245 478",
      "C192 457 159 418 151 366",
      "C143 313 151 263 179 225Z",
    ],
    fill: "#7169AD",
    opacity: 0.88,
  },
  { ellipse: [228, 274, 149, 159], fill: "#292078", opacity: 0.82 },
  {
    path: [
      "M330 283",
      "H154",
      "C157 331 183 364 224 364",
      "C253 364 275 346 287 316",
      "L329 322",
      "C312 370 273 397 223 397",
      "C157 397 112 349 112 275",
      "C112 202 156 150 222 150",
      "C287 150 330 197 330 266",
      "Z",
      "M156 251",
      "H288",
      "C285 209 260 183 223 183",
      "C187 183 162 209 156 251Z",
    ],
    fill: "#FFBE00",
    rule: "evenodd",
  },
];

function kairosEntsoEMark() {
  const shapes = KAIROS_ENTSOE_MARK.map((s) => {
    const paint =
      `fill="${s.fill}"` + (s.opacity ? ` fill-opacity="${s.opacity}"` : "") + (s.rule ? ` fill-rule="${s.rule}"` : "");
    if (s.ellipse) {
      const [cx, cy, rx, ry] = s.ellipse;
      return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${paint}/>`;
    }
    return `<path d="${s.path.join(" ")}" ${paint}/>`;
  }).join("");
  return '<svg class="mark" viewBox="0 0 512 512" aria-hidden="true" focusable="false">' + `${shapes}</svg>`;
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
  entsoe: kairosEntsoEMark,
};
