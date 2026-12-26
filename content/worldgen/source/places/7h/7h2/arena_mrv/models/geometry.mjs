/** Arena MRV: the white and bronze striped shell on its esplanade, the open roof and the sunken bowl. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.66 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
  field: { slot: 'wall', localRef: 'palette:#6f8f4c', name: 'Pitch grass', roughness: 0.95 },
  seats: { slot: 'wall', localRef: 'palette:#a5aaa5', name: 'Seats', roughness: 0.84 },
  dark: { slot: 'window', localRef: 'palette:#3a3d3e', name: 'Shaded openings', roughness: 0.6 },
};
const white = rgb('efece4'),
  bronze = rgb('8d7a69'),
  bronzeRoof = rgb('80746b'),
  band = rgb('9aa3ad'),
  gutter = rgb('4a4541'),
  black = rgb('25272a'),
  shade = rgb('3c3f40'),
  under = rgb('5b6062'),
  underLight = rgb('b4bcc0'),
  concrete = rgb('b5b0a6'),
  paving = rgb('a39f98'),
  parapet = rgb('d5d1c7'),
  returns = rgb('8b8780'),
  steel = rgb('d9d6ce'),
  red = rgb('c8352f'),
  gold = rgb('e2ad2c'),
  screen = rgb('2f4a63'),
  line = rgb('f1f2ec');
const greens = ['6d8f49', '79994f'].map(rgb);
const seats = ['c4c7c2', 'aab0ab', 'b8bcb7', '99a09b'].map(rgb);

// Half sizes of the mapped outline, its corner radius, and the opening of the roof.
const A = 98,
  B = 119,
  R = 48;
const BAND = [61, 83, 21],
  HOLE = [52, 74, 12];
const ROOF = 45,
  TOP = 47.2,
  OPEN = 18.5,
  PITCH = -4,
  LEDGE = 4.4;
// Shell section: height and distance inside the mapped outline.
const section = [
  [0, 2.2],
  [10, 1.3],
  [OPEN, 0.6],
  [26, 0.05],
  [31, 0],
  [36, 0.6],
  [39.5, 1.7],
  [42.3, 3.3],
  [44.2, 5.1],
  [ROOF, 6.6],
];
// Stripes in one quarter turn: 13 along the side, 5 in each corner, 9 along the end.
const SIDE = 13,
  END = 9,
  CORNER = 5;

/** Point on a rounded rectangle. `leg` 0..3 is the straight run or the corner that `t` runs along. */
function onRing([a, b, r], corner, t) {
  // Quarter by quarter, seen from above, from the middle of the -X side over +Z.
  const [quarter, part] = corner;
  const turn = (quarter * Math.PI) / 2;
  const [w, l] = quarter % 2 ? [b, a] : [a, b];
  let x, z;
  if (part === 0) [x, z] = [-w, (t * 2 - 1) * (l - r)];
  else {
    const f = (t * Math.PI) / 2;
    [x, z] = [-(w - r) - r * Math.cos(f), l - r + r * Math.sin(f)];
  }
  const c = Math.round(Math.cos(turn)),
    s = Math.round(Math.sin(turn));
  // A turn that carries -X to +Z, +Z to +X.
  return [x * c + z * s, -x * s + z * c];
}
/** The same place on the roof rings: straight across from the sides, fanned out in the corners. */
function inner(ring, corner, t) {
  const [a, b, r] = ring;
  const [quarter, part] = corner;
  const own = quarter % 2 ? a - r : b - r; // half of the straight run of the ring
  const half = quarter % 2 ? A - R : B - R;
  const other = quarter % 2 ? b - r : a - r;
  const otherHalf = quarter % 2 ? B - R : A - R;
  const arc = (R * Math.PI) / 2;
  if (part === 0) {
    const at = (t * 2 - 1) * half;
    if (Math.abs(at) <= own) return onRing(ring, [quarter, 0], (at / own + 1) / 2);
    const total = half - own + arc + otherHalf - other;
    const f = (Math.abs(at) - own) / total;
    return at > 0 ? onRing(ring, [quarter, 1], f) : onRing(ring, [(quarter + 3) % 4, 1], 1 - f);
  }
  const total = half - own + arc + otherHalf - other;
  return onRing(ring, [quarter, 1], (half - own + t * arc) / total);
}
const inset = (d) => [A - d, B - d, R - d];

/** Every stripe as { bronze, straight, cuts: [[corner, t] ...] } once around. */
function stripes(fine) {
  const list = [];
  for (let quarter = 0; quarter < 4; quarter++) {
    const n = quarter % 2 ? END : SIDE;
    for (let i = 0; i < n; i++)
      list.push({
        quarter,
        dark: i % 2 === 0,
        straight: true,
        index: i,
        count: n,
        cuts: [
          [[quarter, 0], i / n],
          [[quarter, 0], (i + 1) / n],
        ],
      });
    for (let i = 0; i < CORNER; i++) {
      const cuts = [];
      for (let k = 0; k <= fine; k++) cuts.push([[quarter, 1], (i + k / fine) / CORNER]);
      list.push({ quarter, dark: i % 2 === 1, straight: false, index: i, count: CORNER, cuts });
    }
  }
  return list;
}
const lift = ([x, z], y) => [x, y, z];
function face(out, slot, p, tint) {
  const u = p[1].map((v, i) => v - p[0][i]),
    v = p[3].map((w, i) => w - p[0][i]);
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  let length = Math.hypot(...n);
  if (length < 1e-6) {
    const w = p[2].map((q, i) => q - p[0][i]);
    n = [w[1] * v[2] - w[2] * v[1], w[2] * v[0] - w[0] * v[2], w[0] * v[1] - w[1] * v[0]];
    length = Math.hypot(...n);
  }
  quad(
    out,
    slot,
    p,
    n.map((q) => q / length),
    tint,
  );
}
/** Upright or sloping strip between two rings of points; it looks outward, or inward when `back`. */
function strip(out, slot, low, high, tint, back = false) {
  for (let i = 1; i < low.length; i++) {
    const p = [low[i - 1], low[i], high[i], high[i - 1]];
    face(out, slot, back ? [p[1], p[0], p[3], p[2]] : p, tint);
  }
}

function shell(out, detail) {
  const rows =
    detail === 0
      ? [0, 4, 9]
      : detail === 1
        ? [0, 2, 4, 6, 9]
        : detail === 2
          ? [0, 2, 4, 5, 6, 7, 8, 9]
          : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (const stripe of stripes([1, 2, 3, 5][detail])) {
    const { cuts, dark, straight } = stripe;
    const at = (d, y) => cuts.map(([c, t]) => lift(onRing(inset(d), c, t), y));
    for (let j = 1; j < rows.length; j++) {
      const [y0, d0] = section[rows[j - 1]],
        [y1, d1] = section[rows[j]];
      if (dark && detail && y1 <= OPEN) continue;
      strip(out, 'shell', at(d0, y0), at(d1, y1), dark ? bronze : white);
    }
    if (detail === 0 && dark) strip(out, 'dark', at(1.3, 0), at(0.2, OPEN), shade);
    // Roof: dark joint, stripe, flat band beside the opening.
    const roof = (ring, y) => cuts.map(([c, t]) => lift(inner(ring, c, t), y));
    if (detail > 1) strip(out, 'steel', at(6.6, ROOF), at(7.3, ROOF + 0.05), gutter);
    strip(
      out,
      'shell',
      at(detail > 1 ? 7.3 : 6.6, detail > 1 ? ROOF + 0.05 : ROOF),
      roof(BAND, TOP - 0.2),
      dark ? bronzeRoof : white,
    );
    if (dark && detail) bay(out, stripe, at, detail);
  }
}
/** The open bay below a bronze stripe: shaded depth, floor edges and the steel crosses. */
function bay(out, stripe, at, detail) {
  const deep = 6;
  const back = at(deep, 0);
  strip(out, 'dark', back, at(deep, OPEN), shade);
  strip(out, 'steel', at(0.6, OPEN), at(deep, OPEN), shade, true);
  for (const [i, turned] of [
    [0, false],
    [back.length - 1, true],
  ]) {
    const p = [at(2.2, 0)[i], back[i], at(deep, OPEN)[i], at(0.6, OPEN)[i]];
    face(out, 'wall', turned ? [p[1], p[0], p[3], p[2]] : p, returns);
  }
  if (detail < 2) return;
  strip(out, 'wall', at(deep - 0.5, 0), at(deep - 0.5, 6.2), concrete);
  strip(out, 'wall', at(deep - 0.5, 6.2), at(deep, 6.2), concrete);
  const first = 0,
    last = back.length - 1;
  const p = (i, y) => {
    const d = 2.2 - (1.6 * y) / OPEN + 0.5;
    return at(d, y)[i];
  };
  const middle = (y) => p(first, y).map((v, i) => (v + p(last, y)[i]) / 2);
  const w = 0.32;
  beam(out, 'steel', p(first, 11.4), p(last, 11.4), w, w, steel);
  beam(out, 'steel', p(first, 11.4), middle(OPEN), w, w, steel);
  beam(out, 'steel', middle(OPEN), p(last, 11.4), w, w, steel);
  if (detail < 3) return;
  beam(out, 'steel', p(first, OPEN - 0.2), middle(11.4), w, w, steel);
  beam(out, 'steel', middle(11.4), p(last, OPEN - 0.2), w, w, steel);
  beam(out, 'steel', middle(11.4), middle(OPEN), w, w, steel);
}

/** Dark balcony on a low wall along the straight runs. */
function ledges(out, detail) {
  if (!detail) return;
  for (const stripe of stripes(1)) {
    if (!stripe.straight) continue;
    // The ends have one long balcony. Along the sides it stands before the bays only.
    const long = stripe.quarter % 2 === 1;
    if (!long && !stripe.dark) continue;
    const at = (d, y) => stripe.cuts.map(([c, t]) => lift(onRing([A - d, B - d, R], c, t), y));
    strip(out, 'wall', at(-0.2, 0), at(-0.2, LEDGE - 0.9), concrete);
    strip(out, 'steel', at(-0.6, LEDGE - 0.9), at(-0.6, LEDGE), black);
    strip(out, 'steel', at(-0.6, LEDGE), at(5.4, LEDGE), black);
    strip(out, 'steel', at(-0.2, LEDGE - 0.9), at(-0.6, LEDGE - 0.9), black);
    const ends = long ? [stripe.index === 0, stripe.index === stripe.count - 1] : [true, true];
    ends.forEach((open, i) => {
      if (!open) return;
      const p = [at(-0.6, 0)[i], at(2.4, 0)[i], at(2.4, LEDGE)[i], at(-0.6, LEDGE)[i]];
      face(out, 'steel', i ? [p[1], p[0], p[3], p[2]] : p, black);
    });
    if (detail > 1) {
      const post = (i, k) => {
        const [a, b] = [at(-0.35, 0), at(-0.35, LEDGE - 0.9)];
        const mix = (q) => q[0].map((v, n) => v + (q[1][n] - v) * k);
        beam(out, 'wall', mix(a), mix(b), 0.4, 0.4, parapet);
      };
      post(0, 0.02);
      if (detail > 2) post(0, 0.5);
    }
  }
}

function ringPoints(ring, side, corner) {
  const list = [];
  for (let quarter = 0; quarter < 4; quarter++) {
    const n = quarter % 2 ? Math.max(1, Math.round(side * 0.7)) : side;
    for (let i = 0; i < n; i++) list.push(onRing(ring, [quarter, 0], i / n));
    for (let i = 0; i < corner; i++) list.push(onRing(ring, [quarter, 1], i / corner));
  }
  list.push(list[0]);
  return list;
}

function roofEdge(out, detail) {
  const side = [1, 1, 4, 8][detail],
    corner = [2, 3, 4, 6][detail];
  const at = (ring, y) => ringPoints(ring, side, corner).map((p) => lift(p, y));
  const hole = (d) => [HOLE[0] + d, HOLE[1] + d, HOLE[2] + d];
  strip(out, 'shell', at(BAND, TOP - 0.2), at(hole(0), TOP), band);
  strip(out, 'steel', at(hole(0), TOP - 0.9), at(hole(0), TOP), steel, true);
  if (detail === 0) {
    strip(out, 'dark', at(hole(0), 42.8), at(hole(0), TOP - 0.9), shade, true);
    return;
  }
  // Underside: the clear strip beside the opening, then the dark lining.
  strip(out, 'steel', at(hole(0), 43), at(hole(14), 43.4), underLight);
  strip(out, 'steel', at(hole(14), 43.4), at([89, 110, 39], 41), under);
  strip(out, 'steel', at(hole(0), 43), at(hole(0), 43.5), steel, true);
  strip(out, 'dark', at(hole(0.6), 43.4), at(hole(0.6), TOP - 0.8), shade, true);
  if (detail < 2) return;
  const low = at(hole(0.2), 43.4),
    high = at(hole(0.2), TOP - 0.8);
  const steps = detail > 2 ? 3 : 1;
  for (let i = 1; i < low.length; i++)
    for (let k = 0; k < steps; k++) {
      const mix = (a, b, f) => a.map((v, n) => v + (b[n] - v) * f);
      const f0 = k / steps,
        f1 = (k + 1) / steps;
      const a = mix(low[i - 1], low[i], f0),
        b = mix(low[i - 1], low[i], f1),
        c = mix(high[i - 1], high[i], (f0 + f1) / 2);
      beam(out, 'steel', a, c, 0.26, 0.26, steel);
      beam(out, 'steel', c, b, 0.26, 0.26, steel);
    }
}

function stands(out, detail) {
  const side = [1, 3, 14, 36][detail],
    corner = [1, 3, 6, 14][detail];
  const at = (ring, y) => ringPoints(ring, side, corner).map((p) => lift(p, y));
  const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
  const tier = (from, y0, to, y1, rows, seed) => {
    for (let k = 0; k < rows; k++) {
      const low = at(mix(from, to, k / rows), y0 + ((y1 - y0) * k) / rows),
        high = at(mix(from, to, (k + 1) / rows), y0 + ((y1 - y0) * (k + 1)) / rows);
      for (let i = 1; i < low.length; i++) {
        const pick = detail > 1 ? (i * 7 + k * 5 + ((i * k) % 3) + seed) % 4 : 1;
        face(out, 'seats', [low[i], low[i - 1], high[i - 1], high[i]], seats[pick]);
      }
    }
  };
  const lower = [39, 58.5, 4],
    lowerTop = [60.5, 81.5, 18],
    club = [65, 86, 20],
    upper = [62, 83, 19],
    upperTop = [89, 110, 39];
  const rows = [1, 2, 7, 15][detail];
  tier(lower, PITCH + 1.2, lowerTop, PITCH + 10.4, rows, 0);
  if (detail) {
    strip(out, 'dark', at(lower, PITCH), at(lower, PITCH + 1.2), black, true);
    strip(out, 'steel', at(lowerTop, PITCH + 10.4), at(lowerTop, PITCH + 11.4), red, true);
    tier(lowerTop, PITCH + 11.4, club, PITCH + 14, detail > 2 ? 3 : 1, 2);
    strip(out, 'dark', at(club, PITCH + 14), at(club, PITCH + 16.9), shade, true);
    strip(out, 'steel', at(upper, PITCH + 16.7), at(club, PITCH + 16.9), under);
  }
  strip(
    out,
    'wall',
    at(upper, detail ? PITCH + 16.7 : PITCH + 11),
    at(upper, PITCH + 18),
    parapet,
    true,
  );
  tier(upper, PITCH + 17.6, upperTop, PITCH + 36, detail ? rows + (detail > 1 ? 2 : 0) : 1, 1);
  strip(out, 'dark', at(upperTop, PITCH + 36), at(upperTop, 41), shade, true);
  if (detail < 2) return;
  // Exits of the upper tier.
  for (let quarter = 0; quarter < 4; quarter++)
    for (const t of quarter % 2 ? [0.2, 0.5, 0.8] : [0.14, 0.38, 0.62, 0.86]) {
      const n = quarter % 2 ? 2 * (upper[0] - upper[2]) : 2 * (upper[1] - upper[2]);
      const cut = (f, y, e) => {
        const ring = mix(upper, upperTop, f);
        const run = quarter % 2 ? 2 * (ring[0] - ring[2]) : 2 * (ring[1] - ring[2]);
        return lift(onRing(ring, [quarter, 0], 0.5 + ((t - 0.5) * n + e) / run), y);
      };
      const y = (f) => PITCH + 17.6 + 18.4 * f + 0.12;
      face(
        out,
        'dark',
        [
          cut(0.3, y(0.3), 1.6),
          cut(0.3, y(0.3), -1.6),
          cut(0.44, y(0.44), -1.6),
          cut(0.44, y(0.44), 1.6),
        ],
        black,
      );
    }
}

function flat(out, slot, x0, x1, z0, z1, y, tint) {
  quad(
    out,
    slot,
    [
      [x0, y, z1],
      [x1, y, z1],
      [x1, y, z0],
      [x0, y, z0],
    ],
    [0, 1, 0],
    tint,
  );
}
function pitch(out, detail) {
  flat(out, 'field', -40, 40, -59.5, 59.5, PITCH, greens[0]);
  if (!detail) return;
  const n = 14;
  for (let i = 0; i < n; i += 2)
    flat(
      out,
      'field',
      -34,
      34,
      -52.5 + (105 * i) / n,
      -52.5 + (105 * (i + 1)) / n,
      PITCH + 0.03,
      greens[1],
    );
  const y = PITCH + 0.07,
    w = detail > 1 ? 0.1 : 0.2;
  const row = (x0, x1, z) => flat(out, 'steel', x0, x1, z - w, z + w, y, line);
  const column = (x, z0, z1) => flat(out, 'steel', x - w, x + w, z0, z1, y, line);
  for (const z of [-52.5, 0, 52.5]) row(-34, 34, z);
  for (const x of [-34, 34]) column(x, -52.5, 52.5);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const run = (x, z) => column(x, Math.min(s * z, s * 52.5), Math.max(s * z, s * 52.5));
    for (const [half, z] of [
      [20.16, 36],
      [9.16, 47],
    ]) {
      row(-half, half, s * z);
      run(-half, z);
      run(half, z);
    }
    const goal = [
      [-3.66, PITCH, s * 52.5],
      [-3.66, PITCH + 2.44, s * 52.5],
      [3.66, PITCH + 2.44, s * 52.5],
      [3.66, PITCH, s * 52.5],
    ];
    for (let i = 1; i < 4; i++) beam(out, 'steel', goal[i - 1], goal[i], 0.16, 0.16, line);
  }
  const m = detail > 2 ? 32 : 20;
  for (let i = 0; i < m; i++) {
    const p = (k, r) => [
      r * Math.cos((2 * Math.PI * k) / m),
      y,
      r * Math.sin((2 * Math.PI * k) / m),
    ];
    face(
      out,
      'steel',
      [p(i + 1, 9.15 - w), p(i + 1, 9.15 + w), p(i, 9.15 + w), p(i, 9.15 - w)],
      line,
    );
  }
}

/** Paved walk around the shell. On the south and east it stands on tall columns above lower ground. */
function esplanade(out, detail) {
  const side = [1, 2, 6, 10][detail],
    corner = [3, 4, 6, 10][detail];
  const at = (d, y) => ringPoints([A + d, B + d, R + d], side, corner).map((p) => lift(p, y));
  strip(out, 'wall', at(20, 0.12), at(-6.5, 0.12), paving);
  strip(out, 'wall', at(20, -1.5), at(20, 1.05), parapet);
  if (!detail) return;
  strip(out, 'wall', at(20, 1.05), at(19.6, 1.05), parapet);
  strip(out, 'wall', at(19.6, 0.12), at(19.6, 1.05), parapet, true);
  strip(out, 'wall', at(12, -17), at(12, -1.4), concrete);
  strip(out, 'wall', at(12, -1.5), at(20, -1.5), concrete);
  if (detail < 2) return;
  const ring = [A + 18.8, B + 18.8, R + 18.8];
  for (const [corner0, count] of [
    [[1, 0], 9],
    [[1, 1], 9],
    [[2, 0], 12],
  ])
    for (let i = 0; i < count; i++) {
      const [x, z] = onRing(ring, corner0, (i + 0.5) / count);
      beam(out, 'wall', [x, -17, z], [x, -1.4, z], 0.9, 0.9, parapet);
    }
}

const glyphs = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.2, 0.36, 0.8, 0.36],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 0.75, 1],
    [0.75, 1, 0.95, 0.76],
    [0.95, 0.76, 0.75, 0.5],
    [0.75, 0.5, 0, 0.5],
    [0.45, 0.5, 1, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 0.9, 1],
    [0, 0.5, 0.8, 0.5],
    [0, 0, 0.9, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.25],
    [0.5, 0.25, 1, 1],
    [1, 1, 1, 0],
  ],
  V: [
    [0, 1, 0.5, 0],
    [0.5, 0, 1, 1],
  ],
  C: [
    [1, 0.9, 0.7, 1],
    [0.7, 1, 0.2, 1],
    [0.2, 1, 0, 0.75],
    [0, 0.75, 0, 0.25],
    [0, 0.25, 0.2, 0],
    [0.2, 0, 0.7, 0],
    [0.7, 0, 1, 0.1],
  ],
};
/** Name in dark letters on brackets, on the west side and the south end. */
function names(out, detail) {
  if (detail < 1) return;
  const letters = [...'ARENAMRV'];
  const widths = letters.map((l, i) => (i < 5 ? 4.1 : l === 'M' ? 5.4 : 4.6)),
    gap = 1.15;
  const total = widths.reduce((a, b) => a + b, 0) + gap * (letters.length - 1);
  for (const place of [(s, y, d) => [-A - d, y, s], (s, y, d) => [s, y, B + d]]) {
    let s = -total / 2;
    letters.forEach((l, i) => {
      const w = widths[i],
        thick = i < 5 ? 0.75 : 1.5;
      for (const [x0, y0, x1, y1] of glyphs[l]) {
        const p = (x, y) => place(s + 0.3 + x * (w - 0.6), 23.4 + thick / 2 + y * (7 - thick), 0.9);
        beam(out, 'steel', p(x0, y0), p(x1, y1), thick, 0.7, black);
      }
      s += w + gap;
    });
  }
}
/** Club crest with its star on the white corner stripe over the forecourt. */
function crest(out, detail) {
  const e = Math.SQRT1_2;
  const r = R + 0.35;
  const foot = [-(A - R) - r * e, B - R + r * e];
  const at = (s, y, d) => [foot[0] + s * e - d * e, y, foot[1] + s * e + d * e];
  const plate = (points, d, slot, tint) => {
    for (let i = 1; i < points.length - 2; i += 2)
      face(
        out,
        slot,
        [points[0], points[i], points[i + 1], points[i + 2]].map(([s, y]) => at(s, y, d)),
        tint,
      );
  };
  const outline = (k) =>
    [
      [0, -7],
      [4.2, -3.6],
      [5.6, 1],
      [5.4, 6.2],
      [2.8, 5.6],
      [0, 6.6],
      [-2.8, 5.6],
      [-5.4, 6.2],
      [-5.6, 1],
      [-4.2, -3.6],
    ].map(([s, y]) => [s * k, 23.6 + y * k]);
  const shield = (k, d, tint) => {
    const p = outline(k);
    plate([p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9]], d, 'steel', tint);
  };
  shield(1, 0.55, line);
  shield(0.92, 0.75, black);
  if (detail > 0) {
    for (const s of [-3.3, -1.1, 1.1, 3.3]) {
      const low = 23.6 - 6 + Math.abs(s) * 0.95;
      face(
        out,
        'steel',
        [
          at(s - 0.5, low + 0.3, 0.95),
          at(s + 0.5, low + 0.3, 0.95),
          at(s + 0.5, 25.2, 0.95),
          at(s - 0.5, 25.2, 0.95),
        ],
        line,
      );
    }
    face(
      out,
      'steel',
      [at(-4.9, 25.6, 0.95), at(4.9, 25.6, 0.95), at(4.9, 25.9, 0.95), at(-4.9, 25.9, 0.95)],
      line,
    );
  }
  if (detail > 1)
    [...'CAM'].forEach((l, i) => {
      for (const [x0, y0, x1, y1] of glyphs[l]) {
        const p = (x, y) => at(-3.6 + i * 2.65 + x * 1.9, 26.5 + y * 1.7, 0.95);
        beam(out, 'steel', p(x0, y0), p(x1, y1), 0.34, 0.2, line);
      }
    });
  const star = (i, r2) => {
    const f = Math.PI / 2 + (i * Math.PI) / 5;
    return at(r2 * Math.cos(f), 33.2 + r2 * Math.sin(f), 0.9);
  };
  for (let i = 0; i < 5; i++)
    face(
      out,
      'steel',
      [at(0, 33.2, 0.9), star(2 * i - 1, 0.75), star(2 * i, 1.95), star(2 * i + 1, 0.75)],
      gold,
    );
}
/** Video walls below the roof in two opposite corners. */
function screens(out, detail) {
  if (!detail) return;
  for (const s of [-1, 1]) {
    const at = (x, y, d) => [s * (-38 + x), y, s * (-76.5 + d)];
    const front = (d) => [at(-8, 33.6, d), at(8, 33.6, d), at(8, 41.2, d), at(-8, 41.2, d)];
    face(out, 'steel', front(0), black);
    const p = [at(-7.6, 34, 0.2), at(7.6, 34, 0.2), at(7.6, 40.8, 0.2), at(-7.6, 40.8, 0.2)];
    face(out, 'steel', p, screen);
    const q = front(0);
    face(
      out,
      'steel',
      [q[1], q[0], q[3], q[2]].map(([x, y, z]) => [x, y, z - s * 0.4]),
      black,
    );
  }
}

function arena(out, detail) {
  shell(out, detail);
  ledges(out, detail);
  roofEdge(out, detail);
  stands(out, detail);
  pitch(out, detail);
  esplanade(out, detail);
  names(out, detail);
  if (detail) crest(out, detail);
  screens(out, detail);
}
const over = { over: ['wall', 'dark', 'field', 'seats', 'shell', 'steel'] };
export const buildSkyline = layered((out) => arena(out, 0), over);
export const buildDistrict = layered((out) => arena(out, 1), over);
export const buildStreet = layered((out) => arena(out, 2), over);
export const buildCloseup = layered((out) => arena(out, 3), over);
