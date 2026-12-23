/** Artwork and small parts for round instruments: what `instrument-geometry.mjs` prints and turns.
 *
 * Every function here is drawing only: SVG in the -1..1 box of `gauge-atlas.mjs`, or geometry that
 * faces the pilot along local -Z. Angles run clockwise from the top as the pilot sees them, the
 * same sign as a positive rotation about local +Z in that frame.
 *
 * A `style` sets the period: 'modern' civil gauges, 'period' (1940s to 60s airliners and warbirds,
 * cream print), 'military' (US and western grey-ball instruments), 'soviet' and 'glider'. The
 * styles are typical looks, not copies of one maker's part.
 */
import {
  artArc,
  artBox,
  artDisc,
  artLine,
  artText,
  artTextWidth,
  artTick,
  polar,
} from './gauge-atlas.mjs';
import { T } from './mesh-kit.mjs';

const TAU = Math.PI * 2;

export const GAUGE_STYLES = {
  modern: {
    font: 'technical',
    ink: '#f3f2ea',
    face: '#121517',
    rim: '#090b0c',
    needle: '#f6f5ee',
    accent: '#ff7a1c',
    hub: '#23282b',
    bezel: '#262b2e',
    sky: '#2f7ec4',
    ground: '#6d4a2a',
    cap: 'round',
  },
  period: {
    font: 'period',
    ink: '#ece6cb',
    face: '#131412',
    rim: '#0a0a09',
    needle: '#efe9cf',
    accent: '#e6d9a0',
    hub: '#1b1c1a',
    bezel: '#2a2b29',
    sky: '#4c6f86',
    ground: '#1c1d1b',
    cap: 'round',
  },
  military: {
    font: 'technical',
    ink: '#eef0ea',
    face: '#101314',
    rim: '#080a0b',
    needle: '#f4f4ee',
    accent: '#ffb52e',
    hub: '#1c2022',
    bezel: '#1d2123',
    sky: '#aeb9bf',
    ground: '#14181a',
    cap: 'butt',
  },
  soviet: {
    font: 'modern',
    ink: '#f2f1e8',
    face: '#131617',
    rim: '#0a0c0d',
    needle: '#f5f4ec',
    accent: '#ff8a2b',
    hub: '#1a1e20',
    bezel: '#1b1f21',
    sky: '#4f9ccc',
    ground: '#5a4330',
    cap: 'butt',
  },
};

const plate = (s) => artDisc(1.02, s.rim) + artDisc(0.965, s.face);

/**
 * A scale: `angle(value)` places readings, `major` are the numbered ones, `minor` the small ticks
 * between, `labels[value]` overrides a numeral ('' for a bare tick), `bands` are
 * [from, to, colour, radius?] arcs, `marks` are [value, colour] radial lines (limits), `caption` is
 * one line or several.
 */
export function dialArt({
  angle,
  major,
  minor = [],
  labels = {},
  bands = [],
  marks = [],
  caption = '',
  style = 'modern',
  numeralHeight,
  numeralRadius,
  captionHeight,
  captionAt,
  extra = '',
}) {
  const s = GAUGE_STYLES[style];
  const at = major.map((value) => [value, angle(value)]);
  const sorted = at.map(([, a]) => ((a % TAU) + TAU) % TAU).sort((a, b) => a - b);
  // The widest empty part of the scale, where the caption goes when it is at the top or bottom.
  let gap = TAU,
    middle = Math.PI,
    closest = TAU;
  if (sorted.length > 1) {
    gap = 0;
    for (let i = 0; i < sorted.length; i++) {
      const next = sorted[(i + 1) % sorted.length] + (i === sorted.length - 1 ? TAU : 0),
        step = next - sorted[i];
      if (step > 1e-3) closest = Math.min(closest, step);
      if (step > gap) {
        gap = step;
        middle = (sorted[i] + step / 2) % TAU;
      }
    }
  }
  const text = (value) => String(labels[value] ?? value);
  const longest = Math.max(1, ...major.map((value) => text(value).length));
  // As large as neighbours and the hub allow: real faces are filled by their numerals.
  // The numerals' height also keeps the longest inside a third of the face.
  let tall =
    numeralHeight ??
    Math.max(
      0.095,
      Math.min(0.205, 0.36 / (0.62 * longest), (closest * 0.62) / (0.5 + 0.42 * longest)),
    );
  const ring = () => numeralRadius ?? 0.765 - tall * (0.32 + 0.26 * longest);
  const set = () =>
    at
      .filter(([value]) => text(value))
      .map(([value, a]) => {
        const [x, y] = polar(a, ring());
        return { label: text(value), a, x, y, w: artTextWidth(text(value), tall, s.font) };
      });
  const clash = (p, q) =>
    Math.abs(p.x - q.x) < (p.w + q.w) / 2 + 0.03 && Math.abs(p.y - q.y) < tall;
  // Smaller where neighbours would touch, as makers do on a crowded scale. The two ends of a
  // full-circle scale fall on one place whatever the size.
  const crowded = () =>
    set().some((p, i, all) =>
      all.some((q, j) => j > i && 1 - Math.cos(p.a - q.a) > 0.02 && clash(p, q)),
    );
  if (numeralHeight === undefined) while (tall > 0.1 && crowded()) tall *= 0.94;
  let art = plate(s);
  for (const [from, to, colour, radius = 0.92] of bands)
    art += artArc(angle(from), angle(to), radius, 0.055, colour);
  for (const value of minor)
    if (!major.some((m) => Math.abs(m - value) < 1e-9))
      art += artTick(angle(value), 0.86, 0.945, 0.016, s.ink);
  for (const [, a] of at) art += artTick(a, 0.795, 0.945, 0.032, s.ink);
  for (const [value, colour] of marks) art += artTick(angle(value), 0.76, 0.965, 0.045, colour);
  // Numerals, leaving out one that would still print over another (the end on the start).
  const printed = [];
  for (const numeral of set()) {
    if (printed.some((other) => clash(numeral, other))) continue;
    printed.push(numeral);
    art += artText(numeral.label, numeral.x, numeral.y, tall, { font: s.font, fill: s.ink });
  }
  const given = (Array.isArray(caption) ? caption : String(caption).split('\n')).filter(Boolean);
  if (given.length) {
    // Where the caption clears the numerals and the hub: in a gap of the scale at the top or
    // bottom first, then under or over the hub, as most faces have it; stacked a word to a line
    // or smaller where that is what it takes.
    const words = given.flatMap((line) => line.split(' ')).filter(Boolean),
      layouts = captionAt === undefined && words.length > given.length ? [given, words] : [given];
    const low = gap > 1.1 && Math.abs(middle - Math.PI) < 0.6,
      high = gap > 1.1 && (middle < 0.6 || middle > TAU - 0.6);
    const heights =
      captionAt === undefined
        ? [
            ...(low ? [0.56] : high ? [-0.5] : []),
            0.36,
            -0.36,
            0.3,
            -0.3,
            0.25,
            -0.25,
            0.44,
            -0.44,
            0.52,
            0.6,
          ]
        : [captionAt];
    let best;
    for (const lines of layouts) {
      const unit = Math.max(...lines.map((line) => artTextWidth(line, 1, s.font))),
        full = captionHeight ?? Math.min(0.125, 0.78 / unit);
      for (const shrink of captionHeight ? [1] : [1, 0.85, 0.7, 0.6])
        for (const [rank, y] of heights.entries()) {
          const size = full * shrink,
            tallest = lines.length * size * 1.35,
            widest = unit * size;
          let cost = (1 - shrink) * 0.6 + rank * 0.012 + (lines === given ? 0 : 0.05);
          if (Math.abs(y) < tallest / 2 + 0.12) cost += 1;
          // Inside the ring of ticks at its corners.
          if (Math.hypot(widest / 2, Math.abs(y) + tallest / 2) > 0.8) cost += 1;
          for (const q of printed) {
            const dx = (q.w + widest) / 2 + 0.015 - Math.abs(q.x),
              dy = (tall + tallest) / 2 + 0.01 - Math.abs(q.y - y);
            if (dx > 0 && dy > 0) cost += 0.4 + Math.min(dx, dy) * 4;
          }
          if (best === undefined || cost < best.cost - 1e-9) best = { cost, lines, y, size };
        }
    }
    best.lines.forEach((line, i) => {
      art += artText(
        line,
        0,
        best.y + (i - (best.lines.length - 1) / 2) * best.size * 1.35,
        best.size,
        {
          font: s.font,
          fill: s.ink,
        },
      );
    });
  }
  return art + extra;
}

/** A three-pointer altimeter face: hundreds round the dial, a setting window and its caption. */
export function altimeterArt({
  style = 'modern',
  caption = ['ALT', 'FEET'],
  window = '29.92',
} = {}) {
  const s = GAUGE_STYLES[style];
  let art = plate(s);
  for (let i = 0; i < 50; i++) {
    const a = (i * TAU) / 50;
    art += artTick(a, i % 5 ? 0.865 : 0.8, 0.945, i % 5 ? 0.016 : 0.032, s.ink);
    if (i % 5 === 0) art += artText(i / 5, ...polar(a, 0.655), 0.21, { font: s.font, fill: s.ink });
  }
  if (window) {
    art += artBox(0.43, 0, 0.32, 0.17, s.ink) + artBox(0.43, 0, 0.29, 0.14, '#0b0d0e');
    art += artText(window, 0.43, 0, 0.085, { font: s.font, fill: s.ink });
  }
  // The cross-hatched low-altitude flag under the hub.
  for (let i = -2; i <= 2; i++)
    art += artLine([i * 0.055 - 0.04, 0.44], [i * 0.055 + 0.03, 0.34], 0.022, s.ink);
  caption.forEach((line, i) => {
    art += artText(line, 0, -0.42 + i * 0.13, 0.085, { font: s.font, fill: s.ink });
  });
  return art;
}

/** A compass card, north up, to turn under a fixed index. `letters: false` prints 36 for N. */
export function compassArt({ style = 'modern', letters = true, face = true, step = 5 } = {}) {
  const s = GAUGE_STYLES[style];
  let art = face ? artDisc(1.02, s.face) : '';
  for (let deg = 0; deg < 360; deg += step) {
    const a = (deg * Math.PI) / 180;
    art += artTick(a, deg % 10 ? 0.89 : 0.83, 0.97, deg % 10 ? 0.016 : 0.028, s.ink);
    if (deg % 30 === 0) {
      const cardinal = deg % 90 === 0;
      const label = cardinal && letters ? 'NESW'[deg / 90] : deg === 0 ? '36' : String(deg / 10);
      art += artText(label, ...polar(a, 0.68), cardinal ? 0.2 : 0.165, {
        font: s.font,
        fill: s.ink,
        spin: a,
      });
    }
  }
  return art;
}

/** The bank scale printed on the ring round an attitude ball. */
export function bankRingArt({ style = 'modern' } = {}) {
  const s = GAUGE_STYLES[style];
  let art = artDisc(1.02, s.rim);
  for (const deg of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) {
    const a = (deg * Math.PI) / 180,
      long = [0, 30, 60].includes(Math.abs(deg));
    art += artTick(a, long ? 0.82 : 0.86, 0.95, long ? 0.035 : 0.022, s.ink);
  }
  for (const side of [-1, 1]) art += artTick((side * Math.PI) / 2, 0.82, 0.95, 0.035, s.ink);
  return art;
}

/** Attitude ball art over half a globe: x is longitude and y latitude, 90 degrees each way. */
export function attitudeBallArt({ style = 'modern', sky, ground } = {}) {
  const s = GAUGE_STYLES[style],
    up = sky ?? s.sky,
    down = ground ?? s.ground,
    dark = '#15181a';
  const y = (deg) => -deg / 90,
    x = (deg) => deg / 90;
  const over = style === 'military' ? dark : s.ink;
  let art = artBox(0, -0.5, 2.1, 1.02, up) + artBox(0, 0.5, 2.1, 1.02, down);
  art += artBox(0, 0, 2.1, 0.018, s.ink);
  for (const deg of [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80])
    for (const side of [1, -1]) {
      const ink = side > 0 ? over : s.ink,
        long = deg % 10 === 0;
      const half = long ? 13 : 6;
      art += artLine([x(-half), y(side * deg)], [x(half), y(side * deg)], 0.011, ink);
      if (long && deg <= 60)
        for (const edge of [-1, 1])
          art += artText(deg, x(edge * (half + 5.5)), y(side * deg), 0.045, {
            font: s.font,
            fill: ink,
          });
    }
  // Lines running down the ground half to the nadir, as perspective ground lines on many balls.
  if (style !== 'period')
    for (const lon of [-60, -36, -16, 16, 36, 60])
      art += artLine([x(lon * 0.55), y(-1)], [x(lon * 1.2), y(-85)], 0.006, s.ink);
  return art;
}

/** The compass band of a drum: 360 degrees across the box, reading as the drum turns behind. */
export function drumArt({ style = 'modern' } = {}) {
  const s = GAUGE_STYLES[style];
  let art = artBox(0, 0, 2.1, 2.1, s.face);
  // The band shows its far end to the pilot's right as heading grows, so degrees run rightward.
  for (let deg = 0; deg < 360; deg += 5) {
    const px = -1 + (2 * (deg + 2.5)) / 360;
    art += artBox(px, 0.62, 0.0032, deg % 10 ? 0.38 : 0.62, s.ink);
  }
  return art;
}

/** Turn-and-slip face: standard-rate marks, wings-level index and the slip tube's window. */
export function turnArt({ style = 'modern', coordinator = true } = {}) {
  const s = GAUGE_STYLES[style];
  let art = plate(s);
  if (coordinator) {
    for (const side of [-1, 1]) {
      art += artTick((side * Math.PI) / 2, 0.74, 0.95, 0.04, s.ink);
      art += artTick(side * (Math.PI / 2 + 0.36), 0.74, 0.95, 0.04, s.ink);
      art += artText(side < 0 ? 'L' : 'R', side * 0.6, 0.5, 0.13, { font: s.font, fill: s.ink });
    }
    art += artText('TURN COORDINATOR', 0, -0.52, 0.07, { font: s.font, fill: s.ink });
    art += artText('2 MIN', 0, 0.74, 0.08, { font: s.font, fill: s.ink });
  } else {
    for (const a of [-0.42, 0, 0.42]) art += artBox(...polar(a, 0.72), 0.1, 0.16, s.ink);
    art += artText('TURN', 0, -0.36, 0.1, { font: s.font, fill: s.ink });
  }
  art += artBox(0, 0.42, 0.86, 0.23, '#050606', 'rx="0.1"');
  art += artBox(0, 0.42, 0.82, 0.19, '#cfd3bf', 'rx="0.09"');
  for (const side of [-1, 1]) art += artBox(side * 0.115, 0.42, 0.018, 0.19, '#15181a');
  return art;
}

/** Course-deviation face: ten-degree card ring, dots and the ident lines. */
export function cdiArt({ style = 'modern', caption = 'VOR' } = {}) {
  const s = GAUGE_STYLES[style];
  let art = compassArt({ style });
  art += artDisc(0.5, s.rim) + artDisc(0.485, s.face);
  for (const i of [-3, -2, -1, 1, 2, 3]) {
    art += artDisc(0.028, s.ink, i * 0.13, 0);
    art += artDisc(0.028, s.ink, 0, i * 0.13);
  }
  art += `<circle cx="0" cy="0" r="0.07" stroke="${s.ink}" stroke-width="0.018" fill="none"/>`;
  art += artText(caption, -0.24, 0.27, 0.08, { font: s.font, fill: s.ink });
  return art;
}

/** An aircraft clock: twelve hours, a minute ring and a small seconds dial. */
export function clockArt({ style = 'modern' } = {}) {
  const s = GAUGE_STYLES[style];
  let art = plate(s);
  for (let i = 0; i < 60; i++)
    art += artTick((i * TAU) / 60, i % 5 ? 0.88 : 0.82, 0.945, i % 5 ? 0.013 : 0.03, s.ink);
  for (let h = 1; h <= 12; h++)
    art += artText(h, ...polar((h * TAU) / 12, 0.66), 0.17, { font: s.font, fill: s.ink });
  art += `<circle cx="0" cy="0.34" r="0.2" stroke="${s.ink}" stroke-width="0.012" fill="none"/>`;
  return art;
}

/** A plain faced blank (a blanking plate, or a powered-down instrument) with a caption. */
export function blankArt({ style = 'modern', caption = '' } = {}) {
  const s = GAUGE_STYLES[style];
  return plate(s) + artText(caption, 0, 0, 0.14, { font: s.font, fill: s.ink });
}

const flat = (points, z) => {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  const geometry = new T.ShapeGeometry(shape);
  // Drawn facing +Z; the pilot is along -Z.
  return geometry.rotateY(Math.PI).translate(0, 0, z);
};
const hubOf = (r, z, colour) => [
  new T.CylinderGeometry(r, r, 0.0022, 14).rotateX(Math.PI / 2).translate(0, 0, z - 0.0006),
  colour,
];
/**
 * Parts for `swatchedParts`: a pointer of `length` lying in z = 0, turning about its origin.
 * Kinds: 'lance' (long with a pointed tip), 'broad' (short, shouldered), 'thin', 'outer' (a
 * triangle on a stalk, an altimeter's ten-thousands), 'plane' (a turn coordinator's aircraft).
 */
export function needleParts(length, { kind = 'lance', style = 'modern', colour, hub, z = 0 } = {}) {
  const s = GAUGE_STYLES[style],
    ink = colour ?? s.needle,
    L = length,
    boss = hub ?? L * 0.11;
  const tail = [
    flat(
      [
        [-0.03 * L, 0],
        [-0.045 * L, -0.24 * L],
        [0.045 * L, -0.24 * L],
        [0.03 * L, 0],
      ],
      z,
    ),
    s.hub,
  ];
  if (kind === 'plane') {
    const w = L * 0.045;
    return [
      [
        flat(
          [
            [-L, -w * 0.5],
            [L, -w * 0.5],
            [L, w * 0.5],
            [-L, w * 0.5],
          ],
          z,
        ),
        ink,
      ],
      [
        flat(
          [
            [-w * 0.45, 0],
            [w * 0.45, 0],
            [w * 0.45, L * 0.32],
            [-w * 0.45, L * 0.32],
          ],
          z,
        ),
        ink,
      ],
      [
        flat(
          [
            [-L * 0.22, L * 0.24],
            [L * 0.22, L * 0.24],
            [L * 0.22, L * 0.28],
            [-L * 0.22, L * 0.28],
          ],
          z,
        ),
        ink,
      ],
      hubOf(L * 0.12, z, ink),
    ];
  }
  const outline = {
    lance: [
      [-0.022, 0],
      [-0.034, 0.72],
      [0, 1],
      [0.034, 0.72],
      [0.022, 0],
    ],
    broad: [
      [-0.03, 0],
      [-0.035, 0.42],
      [-0.095, 0.66],
      [0, 1],
      [0.095, 0.66],
      [0.035, 0.42],
      [0.03, 0],
    ],
    thin: [
      [-0.013, 0],
      [-0.009, 1],
      [0.009, 1],
      [0.013, 0],
    ],
    outer: [
      [-0.01, 0],
      [-0.01, 0.86],
      [-0.075, 1],
      [0.075, 1],
      [0.01, 0.86],
      [0.01, 0],
    ],
  }[kind];
  const parts = [
    [
      flat(
        outline.map(([x, y]) => [x * L, y * L]),
        z,
      ),
      ink,
    ],
  ];
  if (kind !== 'outer') parts.push(tail);
  parts.push(hubOf(boss, z, s.hub));
  return parts;
}

/** A turned bezel round a face of `radius`: a dark lip proud of the face and a wall behind it. */
export function bezelGeometry(
  radius,
  { lip = 0.0045, back = 0.0085, inner = 0.95, outer = 1.075, segments = 36 } = {},
) {
  const profile = [
    [inner, -0.0012],
    [inner + 0.02, -lip],
    [1.03, -lip - 0.0006],
    [outer - 0.012, -lip * 0.72],
    [outer, -lip * 0.3],
    [outer, back],
  ].map(([r, z]) => new T.Vector2(r * radius, z));
  const geometry = new T.LatheGeometry(profile, segments).rotateX(Math.PI / 2);
  // Lathe about +Y, then +Y to +Z. Make the lip face the pilot whichever way it was wound.
  const p = geometry.getAttribute('position'),
    index = geometry.getIndex();
  const v = [0, 1, 2].map((k) => new T.Vector3().fromBufferAttribute(p, index.getX(6 + k)));
  const n = v[1].sub(v[0]).cross(v[2].sub(v[0]));
  if (n.z > 0) {
    for (let i = 0; i < index.count; i += 3) {
      const b = index.getX(i + 1);
      index.setX(i + 1, index.getX(i + 2));
      index.setX(i + 2, b);
    }
    geometry.computeVertexNormals();
  }
  return geometry;
}
/** A square instrument flange with rounded corners behind a bezel, and its four screws' places. */
export function flangeGeometry(half, z, corner = 0.22) {
  const c = half * corner,
    shape = new T.Shape();
  shape.moveTo(-half + c, -half);
  shape.lineTo(half - c, -half);
  shape.lineTo(half, -half + c);
  shape.lineTo(half, half - c);
  shape.lineTo(half - c, half);
  shape.lineTo(-half + c, half);
  shape.lineTo(-half, half - c);
  shape.lineTo(-half, -half + c);
  shape.closePath();
  return new T.ShapeGeometry(shape).rotateY(Math.PI).translate(0, 0, z);
}
