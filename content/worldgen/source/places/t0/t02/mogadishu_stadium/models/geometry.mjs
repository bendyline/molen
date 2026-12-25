/**
 * Mogadishu Stadium after its rebuilding, from open photographs of 2011 to 2022: a bowl of 28 rows
 * in the shape of a stadium curve, cream with light blue bench edges under a pink parapet, stair
 * openings between white cheeks, eight lattice floodlight masts on the rim, a grandstand building
 * with a white canopy in the west, a glazed cabin over the south end, and a cream gallery on
 * columns around the outside. Artificial turf and a red track cut open on the west side.
 *
 * Meters. +X runs south along the pitch, +Z faces west to the main stand. The origin is the
 * middle of the bowl at field level.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const plain = (name, slot, roughness) => ({
  localRef: 'palette:#ffffff',
  name,
  slot,
  roughness,
  metallic: 0,
});
export const surfaces = {
  sand: plain('sandy ground', 'foundation', 0.97),
  track: plain('red athletics surface', 'foundation', 0.91),
  turf: plain('artificial turf', 'foundation', 0.97),
  seats: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.85, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  lines: plain('white sports lines', 'trim', 0.93),
};

const cream = [0.74, 0.62, 0.38],
  paleCream = [0.76, 0.69, 0.5],
  lightBlue = [0.18, 0.5, 0.67],
  seatBlue = [0.05, 0.3, 0.6],
  pink = [0.74, 0.39, 0.37],
  white = [0.78, 0.77, 0.72],
  railBlue = [0.02, 0.13, 0.5],
  steel = [0.52, 0.53, 0.5],
  dark = [0.03, 0.032, 0.035],
  shade = [0.3, 0.27, 0.2],
  felt = [0.1, 0.105, 0.11],
  sand = [0.4, 0.3, 0.19],
  oxide = [0.36, 0.09, 0.07],
  grass = [0.035, 0.17, 0.045],
  grassLight = [0.05, 0.22, 0.055];

// The bowl: straight sides of 82 m, rows from 56.7 m to the parapet, measured around the two end
// centers. A place on it is given by its way along the seats from the middle of a long side.
const S = 41,
  MID = 74.8,
  END = S + (MID * Math.PI) / 2,
  R0 = 56.7,
  RUN = 0.68,
  RISE = 0.334,
  FOOT = 1.6,
  ROWS = 28,
  RIM = R0 + RUN * ROWS,
  CAP = 11.8,
  OUT = 76.2,
  GALLERY = 5.3,
  BASE = -4;
const rowR = (k) => R0 + RUN * k,
  rowY = (k) => FOOT + RISE * k;

/** Point at way `s` along side `side` (+1 west, -1 east), `r` from the end centers, height `y`. */
function at(side, s, r, y) {
  const over = Math.abs(s) - S;
  if (over <= 0) return [s, y, side * r];
  const t = over / MID;
  return [Math.sign(s) * (S + r * Math.sin(t)), y, side * r * Math.cos(t)];
}
/** Horizontal direction away from the field at way `s`. */
function out2(side, s) {
  const a = at(side, s, 60, 0),
    b = at(side, s, 61, 0);
  return [b[0] - a[0], 0, b[2] - a[2]];
}

function face(out, slot, points, toward, color) {
  const edge = (a, b) => b.map((v, i) => v - a[i]);
  let n = normalize(cross(edge(points[0], points[1]), edge(points[0], points[2])));
  const same = n.reduce((sum, v, i) => sum + v * toward[i], 0) > 0;
  if (!same) n = n.map((v) => -v);
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    same ? points : points.toReversed(),
    n,
    (p) =>
      Math.abs(n[1]) > 0.5 ? [p[0], p[2]] : Math.abs(n[2]) > 0.7 ? [p[0], p[1]] : [p[2], p[1]],
    color,
  );
}

/** The same for a wall that runs straight through each stretch in `list`. */
const onWall = (list) => (side, s, r, y) => {
  const { span } = list.find(({ span }) => s <= span[1] + 1e-6) ?? list.at(-1),
    f = (s - span[0]) / (span[1] - span[0]),
    [a, b] = span.map((v) => at(side, v, r, y));
  return a.map((v, i) => v + (b[i] - v) * f);
};

/** Surface between two rims of a stretch: `lo` and `hi` are [distance, height]. */
function band(out, slot, side, [a, b], lo, hi, toward, color, place = at) {
  const [r0, y0] = lo,
    [r1, y1] = hi,
    d = out2(side, (a + b) / 2);
  face(
    out,
    slot,
    [
      place(side, a, r0, y0),
      place(side, b, r0, y0),
      place(side, b, r1, y1),
      place(side, a, r1, y1),
    ],
    [d[0] * toward[0], toward[1], d[2] * toward[0]],
    color,
  );
}
const IN = [-1, 0],
  OUTWARD = [1, 0],
  UP = [0, 1],
  DOWN = [0, -1];

/** A thin bar seen from both sides. */
function strip(out, a, b, half, color, axis = 1) {
  const s = [0, 0, 0];
  s[axis] = half;
  const points = [
    a.map((v, i) => v - s[i]),
    b.map((v, i) => v - s[i]),
    b.map((v, i) => v + s[i]),
    a.map((v, i) => v + s[i]),
  ];
  const n = cross(
    b.map((v, i) => v - a[i]),
    s,
  );
  face(out, 'metal', points, n, color);
  face(
    out,
    'metal',
    points,
    n.map((v) => -v),
    color,
  );
}

// ------------------------------------------------------------------------------------- the rows

const OPENINGS = [-139.3, -108.2, -76.3, -47.9, -20.5, 12, 38.7, 69.5, 106, 139.3];
const MAIN = [-22.4, 20.4];
const inMain = (side, s) => side > 0 && s > MAIN[0] && s < MAIN[1];

/** Stretches of one side; those with a stair opening are 3 m wide. */
function stretches(side, step, openings) {
  const marks = openings
    ? OPENINGS.filter((s) => !inMain(side, s)).map((s) => [s - 1.5, s + 1.5, 'opening'])
    : [];
  if (side > 0) marks.push([...MAIN, 'main']);
  marks.sort((a, b) => a[0] - b[0]);
  const list = [];
  const fill = (a, b) => {
    for (const [u, v] of [
      [Math.max(a, -END), Math.min(b, -S)],
      [Math.max(a, -S), Math.min(b, S)],
      [Math.max(a, S), Math.min(b, END)],
    ]) {
      if (v - u < 0.05) continue;
      const n = u >= -S && v <= S ? 1 : Math.max(1, Math.round((v - u) / step));
      for (let i = 0; i < n; i++)
        list.push({ span: [u + ((v - u) * i) / n, u + ((v - u) * (i + 1)) / n], kind: 'rows' });
    }
  };
  let from = -END;
  for (const [a, b, kind] of marks) {
    fill(from, a);
    list.push({ span: [a, b], kind });
    from = b;
  }
  fill(from, END);
  return list;
}

/** Rows `k0` to `k1`: a cream riser and a blue bench edge that rises to the foot of the next. */
function rows(out, side, span, k0, k1, count, looks = [cream, lightBlue]) {
  const n = count ?? k1 - k0;
  for (let i = 0; i < n; i++) {
    const a = k0 + ((k1 - k0) * i) / n,
      b = k0 + ((k1 - k0) * (i + 1)) / n,
      y = rowY(a) + 0.6 * (rowY(b) - rowY(a));
    band(out, 'seats', side, span, [rowR(a), rowY(a)], [rowR(a), y], IN, looks[0]);
    band(out, 'seats', side, span, [rowR(a), y], [rowR(b), rowY(b)], [-0.3, 1], looks[1]);
  }
}

/** Stair opening: a landing cut into rows 8 to 15, a dark door and white cheeks with rails. */
function opening(out, side, s) {
  const [k0, k1] = [8, 15],
    span = [s - 1.5, s + 1.5],
    [ra, ya] = [rowR(k0), rowY(k0)],
    [rb, yb] = [rowR(k1), rowY(k1)];
  rows(out, side, span, 0, k0);
  rows(out, side, span, k1, ROWS);
  band(out, 'seats', side, span, [ra, ya], [rb, ya], UP, lightBlue);
  band(out, 'metal', side, [s - 1.12, s + 1.12], [rb - 0.04, ya], [rb - 0.04, yb + 0.1], IN, dark);
  const along = at(side, s + 1, ra, 0).map((v, i) => v - at(side, s - 1, ra, 0)[i]);
  for (const e of [-1, 1]) {
    const inner = s + e * 1.1,
      outer = s + e * 1.52;
    const wall = (w, lift) => [
      at(side, w, ra, ya),
      at(side, w, rb, lift ? yb : ya),
      at(side, w, rb, yb + 0.6),
      at(side, w, ra, ya + 0.6),
    ];
    const way = along.map((v) => v * e);
    face(
      out,
      'plaster',
      wall(inner, false),
      way.map((v) => -v),
      paleCream,
    );
    face(out, 'plaster', wall(outer, true), way, white);
    const pair = e > 0 ? [inner, outer] : [outer, inner];
    band(out, 'plaster', side, pair, [ra, ya + 0.6], [rb, yb + 0.6], [-0.3, 1], white);
    band(out, 'plaster', side, pair, [ra, ya], [ra, ya + 0.6], IN, white);
    band(out, 'plaster', side, pair, [rb, yb], [rb, yb + 0.6], OUTWARD, white);
    const m = s + e * 1.3;
    strip(out, at(side, m, ra + 0.1, ya + 1.4), at(side, m, rb, yb + 1.4), 0.045, railBlue);
    for (const f of [0.02, 0.98])
      tube(
        out,
        'metal',
        at(side, m, ra + (rb - ra) * f, ya + (yb - ya) * f + 0.5),
        at(side, m, ra + (rb - ra) * f, ya + (yb - ya) * f + 1.42),
        0.045,
        railBlue,
        3,
      );
  }
  strip(out, at(side, s - 1.3, rb, yb + 1.4), at(side, s + 1.3, rb, yb + 1.4), 0.045, railBlue);
  // Blue steps for the spectators, below the opening and beside it.
  aisle(out, side, s + 0.5, 0, k0);
  aisle(out, side, s + 2.2, k0, ROWS);
}

function aisle(out, side, s, k0, k1) {
  const y = (k) => rowY(k) + RISE * 0.6 + 0.035;
  band(
    out,
    'metal',
    side,
    [s - 0.55, s + 0.55],
    [rowR(k0), y(k0)],
    [rowR(k1 - 0.6), y(k1 - 0.6)],
    [-0.3, 1],
    lightBlue,
  );
}

/** White wall with a rail that parts two blocks of seats. */
function partition(out, side, s, detail, from = 0.4) {
  const [a, b] = [from, ROWS - 0.3],
    span = [s - 0.2, s + 0.2],
    lift = 0.85;
  band(
    out,
    'plaster',
    side,
    span,
    [rowR(a), rowY(a) + lift],
    [rowR(b), rowY(b) + lift],
    [-0.3, 1],
    white,
  );
  band(out, 'plaster', side, span, [rowR(a), rowY(a)], [rowR(a), rowY(a) + lift], IN, white);
  const along = at(side, s + 1, 60, 0).map((v, i) => v - at(side, s - 1, 60, 0)[i]);
  for (const [w, e] of [
    [span[0], -1],
    [span[1], 1],
  ])
    face(
      out,
      'plaster',
      [
        at(side, w, rowR(a), rowY(a)),
        at(side, w, rowR(b), rowY(b)),
        at(side, w, rowR(b), rowY(b) + lift),
        at(side, w, rowR(a), rowY(a) + lift),
      ],
      along.map((v) => v * e),
      white,
    );
  if (detail < 2) return;
  strip(
    out,
    at(side, s, rowR(a), rowY(a) + lift + 0.75),
    at(side, s, rowR(b), rowY(b) + lift + 0.75),
    0.045,
    railBlue,
  );
  for (let i = 0; i <= 6; i++) {
    const k = a + ((b - a) * i) / 6;
    tube(
      out,
      'metal',
      at(side, s, rowR(k), rowY(k) + lift),
      at(side, s, rowR(k), rowY(k) + lift + 0.77),
      0.045,
      railBlue,
      3,
    );
  }
}

/** Front of the stands: pink edge over a dark crawl space with pierced slats, and a blue rail. */
function front(out, side, span, detail) {
  const r = R0 - 0.5;
  band(out, 'seats', side, span, [r, FOOT], [R0, FOOT], UP, cream);
  band(out, 'plaster', side, span, [r, 0.95], [r, FOOT], IN, pink);
  if (!detail) {
    band(out, 'plaster', side, span, [r, -0.3], [r, 0.95], IN, shade);
    return;
  }
  band(out, 'seats', side, span, [r, 0.95], [r + 0.35, 0.95], DOWN, shade);
  band(out, 'metal', side, span, [r + 0.35, -0.3], [r + 0.35, 0.95], IN, detail > 1 ? dark : shade);
  if (detail < 2) return;
  const n = Math.max(1, Math.round((span[1] - span[0]) / 1.5)),
    straight = onWall([{ span }]);
  for (let i = 0; i < n; i++) {
    const s = span[0] + ((span[1] - span[0]) * (i + 0.5)) / n;
    band(
      out,
      'plaster',
      side,
      [s - 0.48, s + 0.48],
      [r + 0.3, -0.2],
      [r + 0.3, 0.95],
      IN,
      paleCream,
      straight,
    );
  }
  const rail = (y) =>
    strip(out, at(side, span[0], r + 0.1, y), at(side, span[1], r + 0.1, y), 0.04, railBlue);
  rail(FOOT + 0.55);
  rail(FOOT + 1);
}

/** Parapet and outside: cream edge, open gallery on columns, lower wall. */
function shell(out, side, span, detail) {
  const middle = (span[0] + span[1]) / 2;
  band(out, 'plaster', side, span, [RIM, rowY(ROWS)], [RIM, CAP], IN, pink);
  band(out, 'plaster', side, span, [RIM, CAP], [OUT, CAP], UP, paleCream);
  if (detail > 1)
    strip(
      out,
      at(side, span[0], OUT - 0.2, CAP + 0.42),
      at(side, span[1], OUT - 0.2, CAP + 0.42),
      0.04,
      railBlue,
    );
  if (inMain(side, middle)) return;
  band(out, 'plaster', side, span, [OUT, 10.1], [OUT, CAP], OUTWARD, paleCream);
  if (!detail) {
    band(out, 'metal', side, span, [OUT, GALLERY], [OUT, 10.1], OUTWARD, shade);
    band(out, 'plaster', side, span, [OUT, BASE], [OUT, GALLERY], OUTWARD, paleCream);
    return;
  }
  band(out, 'seats', side, span, [OUT, 10.1], [73, 8.8], DOWN, shade);
  band(out, 'plaster', side, span, [73, GALLERY], [73, 8.8], OUTWARD, cream);
  band(out, 'seats', side, span, [73, GALLERY], [OUT, GALLERY], UP, shade);
  band(out, 'plaster', side, span, [OUT, BASE], [OUT, GALLERY], OUTWARD, paleCream);
}

/** What repeats around the outside: columns, small dark windows, doors to the stair openings. */
function gallery(out, side, detail, list) {
  const wall = onWall(list);
  const count = 52,
    pitch = (2 * END) / count;
  for (let i = 0; i < count; i++) {
    const s = -END + (i + 0.5) * pitch;
    if (side > 0 && s > -26 && s < 24) continue;
    const span = [s - 0.22, s + 0.22];
    if (detail > 1) {
      const along = at(side, s + 1, 76, 0).map((v, k) => v - at(side, s - 1, 76, 0)[k]);
      for (const e of [-1, 1])
        face(
          out,
          'plaster',
          [
            wall(side, s + e * 0.22, OUT - 0.5, GALLERY),
            wall(side, s + e * 0.22, OUT - 0.04, GALLERY),
            wall(side, s + e * 0.22, OUT - 0.04, 10.1),
            wall(side, s + e * 0.22, OUT - 0.5, 9.95),
          ],
          along.map((v) => v * e),
          white,
        );
    } else if (i % 2) continue;
    band(
      out,
      'plaster',
      side,
      span,
      [OUT - 0.04, GALLERY],
      [OUT - 0.04, 10.1],
      OUTWARD,
      white,
      wall,
    );
    if (detail < 2) continue;
    for (const e of [0.28, 0.72]) {
      const m = s + e * pitch;
      band(
        out,
        'metal',
        side,
        [m - 0.85, m + 0.85],
        [OUT + 0.05, 3.85],
        [OUT + 0.05, 4.5],
        OUTWARD,
        dark,
        wall,
      );
    }
  }
  if (detail < 2) return;
  for (const s of OPENINGS)
    if (!(side > 0 && s > -26 && s < 24))
      band(
        out,
        'metal',
        side,
        [s - 1.1, s + 1.1],
        [73.05, GALLERY],
        [73.05, 7.6],
        OUTWARD,
        dark,
        wall,
      );
}

/** Gate in the front of the stands at field level. */
function gate(out, side, s, half, height) {
  const [a, b] = [R0 - 0.7, R0 + (height + 0.4 - FOOT) / (RISE / RUN) + 0.6],
    along = at(side, s + 1, 57, 0).map((v, i) => v - at(side, s - 1, 57, 0)[i]);
  const span = [s - half - 0.4, s + half + 0.4],
    top = height + 0.45;
  band(out, 'plaster', side, span, [a, -0.3], [a, top], IN, white);
  band(out, 'plaster', side, span, [a, top], [b, top], UP, white);
  for (const [w, e] of [
    [span[0], -1],
    [span[1], 1],
  ])
    face(
      out,
      'plaster',
      [at(side, w, a, -0.3), at(side, w, b, -0.3), at(side, w, b, top), at(side, w, a, top)],
      along.map((v) => v * e),
      white,
    );
  band(out, 'metal', side, [s - half, s + half], [a - 0.05, 0], [a - 0.05, height], IN, dark);
}

/** Stair from the gallery down to the ground outside. */
function outerStair(out, side, s, half, length, detail) {
  const [a, b] = [OUT - 0.02, OUT + length],
    low = 1,
    span = [s - half, s + half],
    along = at(side, s + 1, 80, 0).map((v, i) => v - at(side, s - 1, 80, 0)[i]);
  const n = detail > 1 ? 7 : 1;
  for (let i = 0; i < n; i++) {
    const r0 = a + ((b - a) * i) / n,
      r1 = a + ((b - a) * (i + 1)) / n,
      y0 = GALLERY + ((low - GALLERY) * i) / n,
      y1 = GALLERY + ((low - GALLERY) * (i + 1)) / n;
    if (n === 1) band(out, 'seats', side, span, [r0, y0], [r1, y1], [0.3, 1], paleCream);
    else {
      band(out, 'seats', side, span, [r0, y0], [r1, y0], UP, paleCream);
      band(out, 'seats', side, span, [r1, y1], [r1, y0], OUTWARD, shade);
    }
  }
  band(out, 'seats', side, span, [b, BASE], [b, low], OUTWARD, paleCream);
  for (const [w, e] of [
    [span[0], -1],
    [span[1], 1],
  ])
    face(
      out,
      'plaster',
      [
        at(side, w, a, BASE),
        at(side, w, b, BASE),
        at(side, w, b, low + 0.9),
        at(side, w, a, GALLERY + 0.9),
      ],
      along.map((v) => v * e),
      white,
    );
  if (detail > 1)
    for (const [w, e] of [
      [span[0] + 0.02, 1],
      [span[1] - 0.02, -1],
    ])
      face(
        out,
        'plaster',
        [
          at(side, w, a, GALLERY - 0.6),
          at(side, w, b, low - 0.6),
          at(side, w, b, low + 0.9),
          at(side, w, a, GALLERY + 0.9),
        ],
        along.map((v) => v * e),
        white,
      );
}

// ------------------------------------------------------------------------------------- the masts

const MASTS = [
  [-1, -63.6],
  [-1, -23.6],
  [-1, 15.5],
  [-1, 56.7],
  [1, -63.6],
  [1, -25.4],
  [1, 13.5],
  [1, 56.7],
];

/** Lattice mast on a painted block on the rim, with two galleries of lamps on top. */
function mast(out, side, s, detail) {
  // In the west they stand on the outer edge, and one of them rises through the main building.
  const [cx, , cz] = at(side, s, side > 0 ? 75.5 : 73.9, 0),
    top = 36.6,
    built = inMain(side, s),
    foot = built ? 14.9 : 12.2;
  const half = (y) => 1.3 - (0.55 * (y - foot)) / (top - foot);
  const corner = (i, y) => [
    cx + half(y) * [1, 1, -1, -1][i % 4],
    y,
    cz + half(y) * [1, -1, -1, 1][i % 4],
  ];
  const turn = 1.75;
  if (!built)
    box(
      out,
      'plaster',
      [cx - turn, 8.6, cz - turn],
      [cx + turn, foot, cz + turn],
      detail ? lightBlue : white,
    );
  if (!detail) {
    for (const [i, toward] of [
      [0, [1, 0, 0]],
      [1, [0, 0, -1]],
      [2, [-1, 0, 0]],
      [3, [0, 0, 1]],
    ])
      face(
        out,
        'metal',
        [corner(i, foot), corner(i + 1, foot), corner(i + 1, top), corner(i, top)].map((p) => [
          cx + (p[0] - cx) * 0.55,
          p[1],
          cz + (p[2] - cz) * 0.55,
        ]),
        toward,
        steel,
      );
    box(out, 'metal', [cx - 1, top, cz - 0.9], [cx + 1, 40, cz + 0.9], steel);
    return;
  }
  const bays = detail > 1 ? 8 : 4;
  for (let i = 0; i < 4; i++) {
    tube(out, 'metal', corner(i, foot), corner(i, top), detail > 1 ? 0.13 : 0.2, steel, 3);
    for (let k = 0; k < bays; k++) {
      const y0 = foot + ((top - foot) * k) / bays,
        y1 = foot + ((top - foot) * (k + 1)) / bays,
        [a, b] = (k + i) % 2 ? [i, i + 1] : [i + 1, i];
      if (detail > 1) {
        tube(out, 'metal', corner(a, y0), corner(b, y1), 0.075, steel, 3);
        if (k % 3 === 2) strip(out, corner(i, y1), corner(i + 1, y1), 0.08, steel);
      } else strip(out, corner(a, y0), corner(b, y1), 0.13, steel);
    }
  }
  if (detail < 2) {
    for (const y of [top, 38.4])
      box(out, 'metal', [cx - 1.2, y, cz - 1.1], [cx + 1.2, y + 1.3, cz + 1.1], steel);
    return;
  }
  for (const y of [36.6, 38.2]) {
    box(out, 'metal', [cx - 1.35, y, cz - 1.2], [cx + 1.35, y + 0.14, cz + 1.2], steel);
    for (const [u, v] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ])
      tube(
        out,
        'metal',
        [cx + u * 1.25, y, cz + v * 1.1],
        [cx + u * 1.25, y + 1.6, cz + v * 1.1],
        0.06,
        steel,
        3,
      );
    const inside = -side;
    for (const u of [-0.62, 0.62])
      box(
        out,
        'metal',
        [cx + u - 0.5, y + 0.45, cz + inside * 1.15 - 0.12],
        [cx + u + 0.5, y + 1.05, cz + inside * 1.15 + 0.12],
        [0.2, 0.21, 0.21],
      );
  }
  box(out, 'metal', [cx - 1.35, 39.8, cz - 1.2], [cx + 1.35, 39.9, cz + 1.2], steel);
}

// ------------------------------------------------------------------ main stand, cabin and field

function mainStand(out, detail) {
  const [x0, x1] = [-22.9, 20.8],
    [z0, z1] = [73.1, 91.5],
    roof = 14.6;
  box(out, 'plaster', [x0, BASE, z0], [x1, roof, z1], paleCream);
  box(out, 'roof', [x0 - 0.35, roof, z0 - 0.5], [x1 + 0.35, roof + 0.4, z1 + 0.35], felt);
  // Room on the roof and canopy with a blue edge.
  box(out, 'plaster', [-4, roof, 77], [8.4, 17.7, 82.6], paleCream);
  box(out, 'metal', [-19.4, 14.75, 63], [17.6, 15.15, z0 - 0.5], white);
  box(out, 'metal', [-19.4, 14.1, 62.75], [17.6, 15.2, 63], railBlue);
  if (!detail) return;
  const front = (lo, hi, color) =>
    face(
      out,
      'metal',
      [
        [lo[0], lo[1], z0 - 0.04],
        [hi[0], lo[1], z0 - 0.04],
        [hi[0], hi[1], z0 - 0.04],
        [lo[0], hi[1], z0 - 0.04],
      ],
      [0, 0, -1],
      color,
    );
  front([x0 + 0.4, 12.7], [x1 - 0.4, 14.3], dark);
  for (const [a, b, y0, y1] of [
    [-17.4, -15.9, 9.6, 12],
    [-9.2, -7.6, 10.5, 11.8],
    [1.6, 3, 9.6, 12],
    [7, 9.6, 10.5, 11.8],
    [15, 17.5, 9.6, 12],
  ])
    front([a, y0], [b, y1], dark);
  // Windows: two rows on the short ends and on the entrance side.
  for (const y of [8.1, 12]) {
    for (const [x, e] of [
      [x0 - 0.04, -1],
      [x1 + 0.04, 1],
    ])
      for (const z of [77.4, 79.9, 82.4])
        face(
          out,
          'metal',
          [
            [x, y, z],
            [x, y, z + 1.9],
            [x, y + 1.4, z + 1.9],
            [x, y + 1.4, z],
          ],
          [e, 0, 0],
          dark,
        );
    for (let i = 0; i < 9; i++) {
      const x = x0 + 2.9 + i * 4.75;
      face(
        out,
        'metal',
        [
          [x - 1.1, y, z1 + 0.04],
          [x + 1.1, y, z1 + 0.04],
          [x + 1.1, y + 1.4, z1 + 0.04],
          [x - 1.1, y + 1.4, z1 + 0.04],
        ],
        [0, 0, 1],
        dark,
      );
    }
  }
  if (detail < 2) return;
  for (const x of [-19, -11.8, -4.6, 2.6, 9.8, 17.2]) {
    tube(out, 'metal', [x, 12.9, z0], [x, 14.75, 63.4], 0.13, white, 3);
    box(out, 'metal', [x - 0.12, 12.6, z0 - 0.12], [x + 0.12, 14.6, z0], white);
  }
}

/** Cabin for the clock and the reporters over the south end. */
function cabin(out, detail) {
  const [a, b, half] = [111, 119.5, 8.15];
  box(out, 'plaster', [a, 7.2, -half], [b, 14.4, half], white);
  box(out, 'plaster', [a - 0.5, 14.4, -9.05], [b + 0.4, 14.95, 9.05], white);
  if (!detail) return;
  face(
    out,
    'metal',
    [
      [a - 0.05, 9.5, -half + 0.45],
      [a - 0.05, 9.5, half - 0.45],
      [a - 0.05, 14.2, half - 0.45],
      [a - 0.05, 14.2, -half + 0.45],
    ],
    [-1, 0, 0],
    [0.045, 0.05, 0.05],
  );
  if (detail < 2) return;
  for (let i = 1; i < 6; i++) {
    const z = -half + 0.45 + ((2 * half - 0.9) * i) / 6;
    box(out, 'metal', [a - 0.12, 9.5, z - 0.06], [a - 0.05, 14.2, z + 0.06], steel);
  }
  box(out, 'metal', [a - 0.12, 11.8, -half + 0.45], [a - 0.05, 11.92, half - 0.45], steel);
}

const flat = (out, slot, points, y, color) =>
  face(
    out,
    slot,
    points.map(([x, z]) => [x, y, z]),
    [0, 1, 0],
    color,
  );
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

function field(out, detail) {
  // Sandy ground up to the front of the stands.
  const n = detail > 1 ? 14 : 7,
    ground = [];
  for (const e of [1, -1])
    for (let i = 0; i <= n; i++) {
      const t = Math.PI * (i / n - 0.5);
      ground.push([e * (S + 57.4 * Math.cos(t)), e * 57.4 * Math.sin(t)]);
    }
  flat(out, 'sand', ground, 0, sand);
  // Track around the pitch, cut open in front of the main stand.
  const ring = (r0, r1, y, slot, color, steps) => {
    const arc = (e, from, to) => {
      for (let i = 0; i < steps; i++) {
        const [p, q] = [i, i + 1].map((k) => from + ((to - from) * k) / steps);
        const point = (r, t) => [e * (S + r * Math.sin(t)), r * Math.cos(t)];
        flat(out, slot, [point(r0, p), point(r1, p), point(r1, q), point(r0, q)], y, color);
      }
    };
    arc(1, 0.11, Math.PI);
    arc(-1, 0.11, Math.PI);
    flat(out, slot, rect(-S, S, -r1, -r0), y, color);
  };
  ring(37.7, 46.3, 0.05, 'track', oxide, detail > 1 ? 12 : 7);
  if (detail > 1)
    for (const r of [39.8, 42, 44.2]) ring(r - 0.05, r + 0.05, 0.09, 'lines', white, 9);
  if (!detail) {
    flat(out, 'turf', rect(-55.6, 55.6, -37.6, 39), 0.12, grass);
    flat(out, 'turf', rect(-45.6, 45.6, 39, 53.6), 0.12, grassLight);
    return;
  }
  // Artificial turf in broad stripes, and the strip in front of the main stand.
  for (let i = 0; i < 12; i++)
    flat(
      out,
      'turf',
      rect(-55.6 + (i * 111.2) / 12, -55.6 + ((i + 1) * 111.2) / 12, -37.6, 39),
      0.12,
      i % 2 ? grass : grass.map((v) => v * 1.12),
    );
  flat(out, 'turf', rect(-45.6, 45.6, 39, 53.6), 0.12, grassLight);
  const mark = (x0, x1, z0, z1) =>
    flat(out, 'lines', rect(x0, x1, z0 + 0.5, z1 + 0.5), 0.16, white);
  const w = 0.07,
    [L, W] = [52.5, 34.5];
  for (const e of [-1, 1]) {
    mark(-L, L, e * W - w, e * W + w);
    mark(e * L - w, e * L + w, -W, W);
    if (detail < 2) continue;
    for (const [deep, half] of [
      [16.5, 20.16],
      [5.5, 9.16],
    ]) {
      const x = e * (L - deep);
      mark(x - w, x + w, -half, half);
      for (const f of [-1, 1])
        mark(Math.min(x, e * L), Math.max(x, e * L), f * half - w, f * half + w);
    }
  }
  mark(-w, w, -W, W);
  if (detail < 2) return;
  for (let i = 0; i < 16; i++) {
    const [p, q] = [i, i + 1].map((k) => (k * Math.PI) / 8);
    const point = (r, t) => [r * Math.cos(t), 0.5 + r * Math.sin(t)];
    flat(
      out,
      'lines',
      [point(9.07, p), point(9.22, p), point(9.22, q), point(9.07, q)],
      0.16,
      white,
    );
  }
  for (const e of [-1, 1]) {
    const x = e * L;
    for (const z of [-3.66, 3.66])
      tube(out, 'metal', [x, 0.1, z + 0.5], [x, 2.5, z + 0.5], 0.06, white, 4);
    tube(out, 'metal', [x, 2.5, -3.7 + 0.5], [x, 2.5, 3.7 + 0.5], 0.06, white, 4);
  }
}

// -------------------------------------------------------------------------------- the whole place

function stadium(out, detail) {
  field(out, detail);
  for (const side of [1, -1]) {
    const list = stretches(side, [36, 21, 19][detail], detail > 1);
    for (const { span, kind } of list) {
      if (kind === 'opening') opening(out, side, (span[0] + span[1]) / 2);
      else if (kind === 'main')
        rows(out, side, span, 0, 24, [2, 8, 24][detail], [seatBlue, lightBlue]);
      else rows(out, side, span, 0, ROWS, [3, 9, ROWS][detail]);
      if (kind === 'main') front(out, side, span, detail);
      else {
        front(out, side, span, detail);
        shell(out, side, span, detail);
      }
    }
    if (detail) gallery(out, side, detail, list);
  }
  if (detail) {
    for (const s of [-93, -34, 26, 85]) partition(out, -1, s, detail);
    for (const s of [-93, 85]) partition(out, 1, s, detail);
    partition(out, 1, -END, detail, 6.5);
    partition(out, 1, MAIN[0] - 0.25, detail);
    partition(out, 1, MAIN[1] + 0.25, detail);
    gate(out, 1, -END, 1.9, 3.3);
    gate(out, -1, 69.2, 2.6, 2.8);
    gate(out, 1, 69.2, 2.6, 2.8);
  }
  for (const side of [1, -1]) {
    for (const e of detail ? [-1, 1] : []) {
      outerStair(out, side, e * 124, 3.1, 7.4, detail);
      outerStair(out, side, e * 85.5, 5.6, 9.4, detail);
    }
  }
  if (detail) outerStair(out, 1, -70, 1.6, 8.4, detail);
  for (const [side, s] of MASTS) mast(out, side, s, detail);
  if (detail) {
    // White walls that carry the masts on the outside.
    for (const [side, s] of MASTS) {
      if (side > 0 && Math.abs(s) < 30) continue;
      const span = [s - 2.9, s + 2.9],
        along = at(side, s + 1, 77, 0).map((v, i) => v - at(side, s - 1, 77, 0)[i]);
      band(out, 'plaster', side, span, [77.5, BASE], [77.5, CAP], OUTWARD, white);
      band(out, 'plaster', side, span, [OUT - 0.3, CAP], [77.5, CAP], UP, white);
      for (const [w, e] of [
        [span[0], -1],
        [span[1], 1],
      ])
        face(
          out,
          'plaster',
          [
            at(side, w, 73, BASE),
            at(side, w, 77.5, BASE),
            at(side, w, 77.5, CAP),
            at(side, w, 73, CAP - 2.4),
          ],
          along.map((v) => v * e),
          white,
        );
    }
  }
  if (detail > 1) {
    // Blue frame on the rim of the east side.
    for (let i = 0; i <= 6; i++) {
      const s = -17.7 + i * 4.5;
      tube(out, 'metal', at(-1, s, 75.95, CAP), at(-1, s, 75.95, 14.75), 0.09, lightBlue, 4);
    }
    for (const y of [12.8, 13.8, 14.7])
      strip(out, at(-1, -17.7, 75.95, y), at(-1, 9.4, 75.95, y), 0.07, lightBlue);
  }
  mainStand(out, detail);
  // Mapped block against the outside of the east stand; no photograph shows it.
  box(out, 'plaster', [-11.5, BASE, -86.1], [14.6, 9.4, -76], paleCream);
  cabin(out, detail);
}

const order = { over: ['foundation', 'wall', 'roof', 'trim'] };
export const buildSkyline = layered(
  outward((out) => stadium(out, 0), { maxTriangles: 1000 }),
  order,
);
export const buildDistrict = layered(
  outward((out) => stadium(out, 1), { maxTriangles: 4000 }),
  order,
);
export const buildMaster = layered(
  outward((out) => stadium(out, 2), { maxTriangles: 16000 }),
  order,
);
