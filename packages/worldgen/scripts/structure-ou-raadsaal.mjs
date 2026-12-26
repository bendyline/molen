/**
 * Whole Ou Raadsaal: the mapped courtyard building, its pavilion with porch, giant order and loggia,
 * and the three slate caps with the clock tower. Heights are read from two open photographs of 2013
 * whose camera was solved against the mapped 55.6 m front.
 */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { beam, cross, normalFor, sphere } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';
import { outward } from './outward-faces.mjs';

const p = JSON.parse(
    fs.readFileSync(
      new URL(
        '../../../content/worldgen/source/places/ke/kek/ou_raadsaal/plan-controls.json',
        import.meta.url,
      ),
    ),
  ),
  ref = 'palette:#ffffff',
  tau = Math.PI * 2,
  C = {
    wall: rgb('d2a474'),
    brick: rgb('b5694a'),
    trim: rgb('d3b58a'),
    roof: rgb('a9bac4'),
    white: rgb('efe9dc'),
    glass: rgb('35454d'),
    metal: rgb('726957'),
    clock: rgb('e3dcc3'),
  },
  surfaces = {
    wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96, metallic: 0 },
    brick: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96, metallic: 0 },
    trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94, metallic: 0 },
    white: { slot: 'trim', localRef: ref, roughness: 0.9, metallic: 0 },
    roof: { slot: 'roof', graph: 'slate', roughness: 0.87, metallic: 0 },
    glass: { slot: 'window', localRef: 'palette:#feffff', roughness: 0.42, metallic: 0.05 },
    metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.8, metallic: 0.2 },
    clock: { slot: 'trim', localRef: ref, roughness: 0.94, metallic: 0 },
  },
  // The front is one straight line between its mapped ends; the pavilion stands before its middle.
  core = [p.outline[0], ...p.outline.slice(6)],
  x0 = p.outline[0][0],
  x1 = p.outline[6][0],
  front = (p.outline[0][1] + p.outline[6][1]) / 2,
  // Six equal bays on both sides of the pavilion in the photographs put it in the middle of the front.
  pcx = (x0 + x1) / 2,
  PV = p.pavilion,
  // Walls and flat roof meet here.
  TOP = p.parameters.wallHeightMeters;
function T(o, s, q, n, col = C[s]) {
  q = q.map((v) => v.map(Math.fround));
  const c = cross(
    q[1].map((v, i) => v - q[0][i]),
    q[2].map((v, i) => v - q[0][i]),
  );
  if (Math.hypot(...c) < 1e-8) return;
  if (n && c.reduce((a, v, i) => a + v * n[i], 0) < 0) q = [q[0], q[2], q[1]];
  const nn = normalFor(...q);
  o.addTriangle(
    s,
    ref,
    q,
    nn,
    q.map((v) => (Math.abs(nn[1]) > 0.7 ? [v[0], v[2]] : [v[0] + v[2], v[1]])),
    col,
  );
}
function Q(o, s, q, n, col = C[s]) {
  T(o, s, q.slice(0, 3), n, col);
  T(o, s, [q[0], q[2], q[3]], n, col);
}
function cap(o, s, rings, y, up = true) {
  const pts = rings.flat(),
    holes = rings.slice(1).map((_, i) => rings.slice(0, i + 1).reduce((a, r) => a + r.length, 0)),
    ix = earcut(pts.flat(), holes);
  for (let i = 0; i < ix.length; i += 3)
    T(
      o,
      s,
      ix.slice(i, i + 3).map((k) => [pts[k][0], y, pts[k][1]]),
      [0, up ? 1 : -1, 0],
    );
}
function prism(o, s, r, y0, y1) {
  cap(o, s, [r], y0, false);
  cap(o, s, [r], y1);
  const side = area(r) > 0 ? 1 : -1;
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    Q(
      o,
      s,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [(b[1] - a[1]) * side, 0, (a[0] - b[0]) * side],
    );
  }
}
/** One facet between two radii of a round, upright solid, looking away from its axis. */
function facet(o, s, x, z, q) {
  const mx = q.reduce((sum, v) => sum + v[0], 0) / 4,
    mz = q.reduce((sum, v) => sum + v[2], 0) / 4;
  Q(o, s, q, [mx - x, 0, mz - z]);
}
function box(o, s, x, y, z, w, h, l) {
  const r = [
    [x - w / 2, z - l / 2],
    [x + w / 2, z - l / 2],
    [x + w / 2, z + l / 2],
    [x - w / 2, z + l / 2],
  ];
  prism(o, s, r, y, y + h);
}
function frame(a, b, inward = false) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    n = inward ? [-u[1], u[0]] : [u[1], -u[0]];
  return {
    len,
    n: [n[0], 0, n[1]],
    P: (x, y, z = 0) => [a[0] + u[0] * x + n[0] * z, y, a[1] + u[1] * x + n[1] * z],
  };
}
const area = (r) =>
    r.reduce((s, a, i) => s + a[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * a[1], 0),
  ccw = (r) => (area(r) > 0 ? r : [...r].reverse());
function strip(o, s, f, x, y, w, h, z = 0) {
  Q(
    o,
    s,
    [
      f.P(x - w / 2, y, z),
      f.P(x + w / 2, y, z),
      f.P(x + w / 2, y + h, z),
      f.P(x - w / 2, y + h, z),
    ],
    f.n,
  );
}
/** Balustrade along a frame, standing on `y`. */
function rail(
  o,
  f,
  y,
  d,
  { start = 0, end = f.len, z = 0, h = 0.85, s = 'trim', gap = 0.62 } = {},
) {
  const mid = (start + end) / 2,
    along = (a, b, y0, dy, w) => {
      const q = [
        f.P(a, 0, z - w / 2),
        f.P(b, 0, z - w / 2),
        f.P(b, 0, z + w / 2),
        f.P(a, 0, z + w / 2),
      ].map((v) => [v[0], v[2]]);
      prism(o, s, area(q) > 0 ? q : q.reverse(), y0, y0 + dy);
    };
  if (d < 2) {
    if (d === 1) along(start, end, y, h, 0.2);
    return;
  }
  along(start, end, y, 0.16, 0.3);
  along(start, end, y + h - 0.16, 0.16, 0.3);
  const count = Math.max(1, Math.round((end - start) / (d === 3 ? gap : gap * 2.4)));
  for (let i = 0; i < count; i++) {
    const x = mid + (i + 0.5 - count / 2) * ((end - start) / count);
    beam(o, s, f.P(x, y + 0.14, z), f.P(x, y + h - 0.14, z), 0.15, 0.15, C[s]);
  }
}
function hole(x, y, w, h, steps, arched) {
  const r = w / 2,
    spring = y + h - r;
  return arched
    ? [
        [x - r, y],
        [x + r, y],
        ...Array.from({ length: steps + 1 }, (_, i) => {
          const a = (i / steps) * Math.PI;
          return [x + r * Math.cos(a), spring + r * Math.sin(a)];
        }),
      ]
    : [
        [x - w / 2, y],
        [x + w / 2, y],
        [x + w / 2, y + h],
        [x - w / 2, y + h],
      ];
}
/** A string course with a top, a front and an underside, mitred into its neighbors at the corners. */
function band(o, f, y, [start, end], h = 0.28) {
  const z = 0.25,
    a = -start * z,
    b = f.len + end * z,
    top = y + h;
  Q(o, 'trim', [f.P(a, y, z), f.P(b, y, z), f.P(b, top, z), f.P(a, top, z)], f.n);
  Q(o, 'trim', [f.P(0, top), f.P(f.len, top), f.P(b, top, z), f.P(a, top, z)], [0, 1, 0]);
  Q(o, 'trim', [f.P(0, y), f.P(f.len, y), f.P(b, y, z), f.P(a, y, z)], [0, -1, 0]);
}
/** Tangent of half the turn at a corner: 1 at a square outer corner, -1 at a square inner one. */
function miter(a, b, c) {
  const u = [b[0] - a[0], b[1] - a[1]],
    v = [c[0] - b[0], c[1] - b[1]],
    k = Math.hypot(...u) * Math.hypot(...v);
  return (u[0] * v[1] - u[1] * v[0]) / (k + u[0] * v[0] + u[1] * v[1]);
}
/** Glazed openings of one wall: each row has a sill, a height, a width and round or straight heads. */
const ROWS = [
  { y: 1.75, h: 2.9, w: 1.35, arched: true },
  { y: 7.03, h: 2.85, w: 1.3 },
  { y: 11.96, h: 2.36, w: 1.25 },
];
/** A wall between two heights with real openings: reveals look into the opening, glass stands behind. */
function pierced(o, f, [a, b, y0, y1], openings, d, s = 'wall', depth = 0.42, back = 'glass') {
  const rings = openings.map((q) =>
      q.round
        ? Array.from({ length: [6, 8, 12, 16][d] }, (_, i, _a, n = [6, 8, 12, 16][d]) => [
            q.x + (q.w / 2) * Math.cos((i / n) * tau),
            q.y + q.w / 2 + (q.w / 2) * Math.sin((i / n) * tau),
          ])
        : hole(q.x, q.y, q.w, q.h, [2, 3, 5, 8][d], q.arched && d > 0),
    ),
    face = (r, slot, z) => {
      const ix = earcut(r.flat());
      for (let j = 0; j < ix.length; j += 3)
        T(
          o,
          slot,
          ix.slice(j, j + 3).map((k) => f.P(...r[k], z)),
          f.n,
        );
    },
    outline = [
      [a, y0],
      [b, y0],
      [b, y1],
      [a, y1],
    ];
  if (d < 2) {
    face(outline, s, 0);
    for (const r of rings) face(r, back, 0.03);
    return;
  }
  const pts = [outline, ...rings].flat(),
    holes = rings.map((_, i) => 4 + rings.slice(0, i).reduce((n, r) => n + r.length, 0)),
    ix = earcut(pts.flat(), holes);
  for (let i = 0; i < ix.length; i += 3)
    T(
      o,
      s,
      ix.slice(i, i + 3).map((k) => f.P(...pts[k])),
      f.n,
    );
  rings.forEach((r, i) => {
    const q = openings[i],
      middle = f.P(q.x, q.y + (q.h ?? q.w) / 2);
    face(r, back, -depth);
    for (let j = 0; j < r.length; j++) {
      const u = r[j],
        v = r[(j + 1) % r.length],
        edge = f.P((u[0] + v[0]) / 2, (u[1] + v[1]) / 2);
      Q(
        o,
        s === 'wall' ? 'trim' : s,
        [f.P(...u), f.P(...v), f.P(...v, -depth), f.P(...u, -depth)],
        middle.map((n, k) => n - edge[k]),
      );
    }
  });
}
/** Frame, sash bars and hood of one window. */
function dress(o, f, q, d, hood) {
  const { x, y, w, h, arched } = q;
  strip(o, 'trim', f, x, y - 0.16, w + 0.36, 0.16, 0.06);
  const jamb = arched ? h - w / 2 : h;
  for (const k of [-1, 1]) strip(o, 'trim', f, x + k * (w / 2 + 0.09), y, 0.14, jamb, 0.05);
  if (!arched) {
    strip(o, 'trim', f, x, y + h, w + 0.4, 0.2, 0.08);
    if (hood)
      T(
        o,
        'trim',
        [
          f.P(x - w * 0.72, y + h + 0.2, 0.1),
          f.P(x, y + h + 0.62, 0.1),
          f.P(x + w * 0.72, y + h + 0.2, 0.1),
        ],
        f.n,
      );
  }
  strip(o, 'metal', f, x, y, 0.07, arched ? h - 0.05 : h, -0.36);
  strip(o, 'metal', f, x, y + h * 0.6, w, 0.07, -0.36);
  if (d === 3) strip(o, 'metal', f, x, y + h * 0.3, w, 0.045, -0.355);
}
function wall(o, f, centers, d, courtyard = false, ends = [0, 0]) {
  const frontFace = f.len > 50 && f.n[2] < -0.8,
    openings = centers.flatMap((x) =>
      ROWS.map((q) => ({ ...q, x, w: Math.min(q.w, (f.len / centers.length) * 0.6) })),
    );
  // The courts are seen from above only until one stands close: flat windows before the last level.
  const flat = courtyard && d === 2;
  pierced(o, f, [0, f.len, 0, TOP], openings, flat ? 1 : d);
  if (d >= 2 && !flat) for (const q of openings) dress(o, f, q, d, frontFace || d === 3);
  if (d > 0 && !courtyard) {
    for (const [y, h] of [
      [1.2, 0.2],
      [6.03, 0.28],
      [11.46, 0.28],
      [TOP - 0.42, 0.42],
    ]) {
      if (d < 2) strip(o, 'trim', f, f.len / 2, y, f.len, h, 0.12);
      else band(o, f, y, ends, h);
    }
    if (f.len > 4) rail(o, f, TOP, d, { start: 0.3, end: f.len - 0.3, z: -0.25, gap: 0.95 });
  }
}
function body(o, d) {
  cap(o, 'wall', [core, ...p.holes], 0.02, false);
  cap(o, 'roof', [core, ...p.holes], TOP);
  for (const [r, inward] of [[core, false], ...p.holes.map((r) => [r, true])]) {
    const ring = ccw(r);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length],
        f = frame(a, b, inward);
      if (f.len < 0.5) {
        Q(o, 'wall', [f.P(0, 0), f.P(f.len, 0), f.P(f.len, TOP), f.P(0, TOP)], f.n);
        continue;
      }
      const frontFace = f.len > 50 && f.n[2] < -0.8,
        half = f.len / 2,
        // Six bays and the bay of the end pavilion on either side, as in the photographs.
        side = p.frontBayOffsetsMeters,
        count = Math.max(1, Math.round(f.len / (inward ? 3.4 : 2.9))),
        all = frontFace
          ? [...side.map((v) => half - v).reverse(), ...side.map((v) => half + v)]
          : Array.from({ length: count }, (_, k) => ((k + 0.5) * f.len) / count),
        centers = d > 0 ? all : inward ? [] : all.filter((_, k) => k % 3 === 1);
      wall(o, f, centers, d, inward, [
        miter(ring.at(i - 1), a, b),
        miter(a, b, ring[(i + 2) % ring.length]),
      ]);
    }
  }
}
function column(o, x, z, y, h, d, k = 1, s = 'trim') {
  const n = [4, 6, 10, 14][d],
    profile =
      d === 0
        ? [
            [y, 0.3 * k],
            [y + h, 0.3 * k],
          ]
        : [
            [y, 0.42 * k],
            [y + 0.24, 0.42 * k],
            [y + 0.34, 0.31 * k],
            [y + h - 0.62 * k, 0.27 * k],
            [y + h - 0.16, 0.44 * k],
            [y + h, 0.44 * k],
          ];
  for (let j = 1; j < profile.length; j++)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * tau,
        b = ((i + 1) / n) * tau,
        [y0, r0] = profile[j - 1],
        [y1, r1] = profile[j];
      facet(o, s, x, z, [
        [x + r0 * Math.cos(a), y0, z + r0 * Math.sin(a)],
        [x + r0 * Math.cos(b), y0, z + r0 * Math.sin(b)],
        [x + r1 * Math.cos(b), y1, z + r1 * Math.sin(b)],
        [x + r1 * Math.cos(a), y1, z + r1 * Math.sin(a)],
      ]);
    }
}
/** A slab with a projecting cornice along its top. */
function entablature(o, s, w, z0, z1, y0, y1, out, d) {
  box(o, s, pcx, y0, (z0 + z1) / 2, w, y1 - y0, z1 - z0);
  if (d > 0) box(o, 'trim', pcx, y1 - 0.18, (z0 - out + z1) / 2, w + 2 * out, 0.2, z1 - z0 + out);
}
/** The pavilion before the middle of the front: arches, giant order, loggia and pediment. */
function pavilion(o, d) {
  const half = PV.halfWidth,
    back = front + 0.1,
    solid = (s, z, y0, y1, w = half) =>
      box(o, s, pcx, y0, (z + back) / 2, 2 * w, y1 - y0, back - z),
    f = (z) => frame([pcx - half, z], [pcx + half, z]),
    at = (x) => half + x,
    posts = PV.columnOffsets.flatMap((x) => [-x, x]),
    outer = Math.max(...PV.columnOffsets);
  // Ground storey with three arches under the porch.
  solid('brick', 2.1, 0, PV.floor);
  pierced(
    o,
    f(0.6),
    [0, 2 * half, 0, PV.floor],
    [-3.4, 0, 3.4].map((x) => ({ x: at(x), y: 0.62, w: 2.5, h: 4.15, arched: true })),
    d,
    'brick',
    1.45,
  );
  flanks(o, 'brick', half, 0.6, 2.1, 0, PV.floor);
  // Giant order before a wall with doors and round windows, between two solid ends.
  const recess = 2;
  pierced(
    o,
    f(recess),
    [0.95, 2 * half - 0.95, PV.floor, PV.capital],
    [-3.05, 0, 3.05].flatMap((x) => [
      { x: at(x), y: PV.floor + 0.05, w: 1.45, h: 3.2 },
      { x: at(x), y: 11.25, w: 0.95, round: true },
    ]),
    d,
    'brick',
    0.35,
  );
  solid('brick', recess + 0.36, PV.floor, PV.capital, half - 0.01);
  for (const k of [-1, 1])
    box(
      o,
      'brick',
      pcx + k * (half - 0.475),
      PV.floor,
      (0.95 + recess + 0.4) / 2,
      0.95,
      PV.capital - PV.floor,
      recess + 0.4 - 0.95,
    );
  if (d > 1)
    for (const x of [-3.05, 0, 3.05]) {
      strip(o, 'trim', f(recess), at(x), PV.floor + 3.3, 2.05, 0.24, 0.09);
      T(
        o,
        'trim',
        [
          f(recess).P(at(x) - 1.1, PV.floor + 3.56, 0.09),
          f(recess).P(at(x) + 1.1, PV.floor + 3.56, 0.09),
          f(recess).P(at(x), PV.floor + 4.2, 0.09),
        ],
        [0, 0, -1],
      );
    }
  if (d > 0) box(o, 'trim', pcx, PV.floor, 0.5, 2 * half, 0.22, 1.0);
  for (const x of d === 0 ? [-outer, -1.56, 1.56, outer] : posts)
    column(o, pcx + x, 0.48, PV.floor + 0.2, PV.capital - PV.floor - 0.2, d, 1.12);
  entablature(o, 'brick', 2 * half, 0, back, PV.capital, PV.loggia, 0.22, d);
  // Loggia: square piers before three groups of three round-headed windows.
  const lw = half - 0.12;
  pierced(
    o,
    f(1.5),
    [0.12, 2 * half - 0.12, PV.loggia, PV.cornice - 1.15],
    [-3.05, 0, 3.05].flatMap((x) =>
      (d < 2 ? [0] : [-0.83, 0, 0.83]).map((v) => ({
        x: at(x + v),
        y: PV.loggia + 0.1,
        w: d < 2 ? 2.4 : 0.68,
        h: 2.35,
        arched: d > 1,
      })),
    ),
    d,
    'brick',
    0.25,
  );
  flanks(o, 'brick', lw, 1.5, 1.8, PV.loggia, PV.cornice - 1.15);
  solid('brick', 1.8, PV.loggia, PV.cornice - 1.15, lw);
  for (const x of d === 0 ? [-outer, -1.56, 1.56, outer] : posts)
    box(o, 'trim', pcx + x, PV.loggia, 0.42, 0.52, PV.cornice - 1.15 - PV.loggia, 0.52);
  entablature(o, 'brick', 2 * half, 0, back, PV.cornice - 1.15, PV.cornice, 0.34, d);
  // Pediment: a solid gable that runs back into the attic block.
  const g = [
      [pcx - half - 0.34, PV.cornice, -0.2],
      [pcx, PV.apex, -0.2],
      [pcx + half + 0.34, PV.cornice, -0.2],
    ],
    rear = g.map(([x, y]) => [x, y, PV.atticFront + 0.1]),
    middle = [pcx, PV.cornice + 0.5, 0.6];
  T(o, 'brick', g, [0, 0, -1]);
  T(o, 'brick', rear, [0, 0, 1]);
  for (let i = 0; i < 3; i++) {
    const q = [g[i], g[(i + 1) % 3], rear[(i + 1) % 3], rear[i]];
    Q(
      o,
      'trim',
      q,
      middle.map((v, k) => (q[0][k] + q[2][k]) / 2 - v),
    );
  }
  if (d > 0) {
    beam(o, 'trim', g[0], g[1], 0.24, 0.3, C.trim);
    beam(o, 'trim', g[1], g[2], 0.24, 0.3, C.trim);
  }
  if (d >= 2) {
    sphere(o, 'brick', [pcx, PV.cornice + 0.95, -0.22], [0.5, 0.72, 0.16], C.brick, 12, 8);
    for (const k of [-1, 1])
      beam(
        o,
        'brick',
        [pcx + k * 0.6, PV.cornice + 0.75, -0.22],
        [pcx + k * 3.6, PV.cornice + 0.4, -0.22],
        0.34,
        0.2,
        C.brick,
      );
  }
  // Attic block above the wings, under the great cap.
  const depth = PV.atticBack - PV.atticFront;
  box(
    o,
    'brick',
    pcx,
    TOP - 0.05,
    PV.atticFront + depth / 2,
    2 * half - 0.3,
    PV.attic - TOP,
    depth,
  );
  box(o, 'trim', pcx, PV.attic - 0.3, PV.atticFront + depth / 2, 2 * half + 0.1, 0.32, depth + 0.4);
}
/** Two side walls between a pierced front and the solid block behind it, with their top. */
function flanks(o, s, half, z0, z1, y0, y1) {
  for (const k of [-1, 1]) {
    const x = pcx + k * half;
    Q(
      o,
      s,
      [
        [x, y0, z0],
        [x, y0, z1],
        [x, y1, z1],
        [x, y1, z0],
      ],
      [k, 0, 0],
    );
  }
  for (const [y, up] of [
    [y0, -1],
    [y1, 1],
  ])
    Q(
      o,
      s,
      [
        [pcx - half, y, z0],
        [pcx + half, y, z0],
        [pcx + half, y, z1],
        [pcx - half, y, z1],
      ],
      [0, up, 0],
    );
}
/** The open porch before the arches, one storey high, with a balcony on it. */
function porch(o, d) {
  const { half, front: z, columns, foot, capital, floor } = p.porch,
    back = 0.62,
    line = z + 0.45;
  // The podium goes 0.4 m into the ground, because the pavement falls a little toward the square.
  box(o, 'brick', pcx, -0.4, (z + back) / 2, 2 * half, 1.0, back - z);
  const spots = d === 0 ? [columns[0], columns[2]] : columns;
  if (d > 0) {
    for (const k of [-1, 1]) {
      box(o, 'brick', pcx + k * (half - 1.06), 0.6, line, 2.1, foot - 0.6, 0.86);
      box(o, 'brick', pcx + k * columns[2], 0.6, line, 0.9, foot - 0.6, 0.86);
      box(o, 'brick', pcx + k * (half - 0.45), 0.6, -0.2, 0.86, foot - 0.6, 1.6);
    }
    const f = frame([pcx - half, line], [pcx + half, line]);
    for (const [a, b] of [
      [2.12, half - columns[2] - 0.45],
      [half - columns[2] + 0.45, half + columns[2] - 0.45],
      [half + columns[2] + 0.45, 2 * half - 2.12],
    ])
      rail(o, f, 0.6, d, { start: a, end: b, h: foot - 0.68 });
  }
  for (const x of spots)
    for (const k of [-1, 1]) column(o, pcx + k * x, line, foot, capital - foot, d);
  // Responds against the wall of the pavilion.
  if (d > 0)
    for (const k of [-1, 1]) column(o, pcx + k * columns[0], -0.2, foot, capital - foot, d);
  box(
    o,
    'brick',
    pcx,
    capital,
    (z + 0.1 + back) / 2,
    2 * half - 0.2,
    floor - capital,
    back - z - 0.1,
  );
  box(o, 'trim', pcx, floor - 0.2, (z + back) / 2 - 0.1, 2 * half + 0.3, 0.24, back - z + 0.2);
  if (d > 0) {
    const rails = [
      frame([pcx - half, line], [pcx + half, line]),
      frame([pcx + half - 0.35, line], [pcx + half - 0.35, 0.5]),
      frame([pcx - half + 0.35, 0.5], [pcx - half + 0.35, line]),
    ];
    for (const k of [-1, 1]) {
      box(o, 'trim', pcx + k * (half - 0.95), floor + 0.04, line, 1.8, 1.0, 0.72);
      box(o, 'trim', pcx + k * columns[2], floor + 0.04, line, 0.7, 1.0, 0.6);
    }
    for (const [a, b] of [
      [1.85, half - columns[2] - 0.35],
      [half - columns[2] + 0.35, half + columns[2] - 0.35],
      [half + columns[2] + 0.35, 2 * half - 1.85],
    ])
      rail(o, rails[0], floor + 0.04, d, { start: a, end: b });
    rail(o, rails[1], floor + 0.04, d, { start: 0.36 });
    rail(o, rails[2], floor + 0.04, d, { end: rails[2].len - 0.36 });
  }
}
/** Square dome of slate with a flat top: four curved sides that meet in hips, and dormers. */
function mansard(o, x, z, y, [w, l], [tw, tl], h, d, dormers = [1, 1]) {
  const steps = [2, 3, 6, 8][d],
    rings = Array.from({ length: steps + 1 }, (_, i) => {
      const t = ((i / steps) * Math.PI) / 2,
        s = 1 - Math.cos(t);
      return [y + h * Math.sin(t), (w - (w - tw) * s) / 2, (l - (l - tl) * s) / 2];
    }),
    corner = ([yy, a, b], i) => [x + a * [-1, 1, 1, -1][i % 4], yy, z + b * [-1, -1, 1, 1][i % 4]];
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < 4; i++)
      Q(
        o,
        'roof',
        [
          corner(rings[j - 1], i),
          corner(rings[j - 1], i + 1),
          corner(rings[j], i + 1),
          corner(rings[j], i),
        ],
        [
          [0, 0.2, -1],
          [1, 0.2, 0],
          [0, 0.2, 1],
          [-1, 0.2, 0],
        ][i],
      );
  box(o, 'roof', x, y + h - 0.02, z, tw + 0.3, 0.3, tl + 0.3);
  if (d === 0) return;
  // Dormers with a round louvre stand on the lower part of the slope.
  const t = Math.asin(0.34),
    s = 1 - Math.cos(t),
    dy = y + h * 0.2;
  const dormer = (cx, cz, n) => {
    const across = [n[1], -n[0]],
      f = frame(
        [cx - across[0] * 0.55 + n[0] * 0.25, cz - across[1] * 0.55 + n[1] * 0.25],
        [cx + across[0] * 0.55 + n[0] * 0.25, cz + across[1] * 0.55 + n[1] * 0.25],
      ),
      g =
        f.n[0] * n[0] + f.n[2] * n[1] > 0
          ? f
          : frame(...[1.1, 0].map((v) => [f.P(v, 0)[0], f.P(v, 0)[2]])),
      size = (k) => (Math.abs(n[k]) > 0.5 ? 0.9 : 1.1);
    box(o, 'roof', cx - n[0] * 0.2, dy, cz - n[1] * 0.2, size(0), 1.15, size(1));
    if (d > 1) strip(o, 'metal', g, 0.55, dy + 0.34, 0.5, 0.5, 0.02);
  };
  const spots = (n, len) =>
    Array.from({ length: n }, (_, i) => (n === 1 ? 0 : (i / (n - 1) - 0.5) * len * 0.52));
  for (const k of [-1, 1]) {
    for (const v of spots(dormers[0], w)) dormer(x + v, z + k * ((l - (l - tl) * s) / 2), [0, k]);
    for (const v of spots(dormers[1], l)) dormer(x + k * ((w - (w - tw) * s) / 2), z + v, [k, 0]);
  }
}
function clock(o, x, z, y, d) {
  const n = [4, 8, 16, 24][d],
    r = 0.72;
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const normal = [Math.sin(a), 0, Math.cos(a)],
      u = [Math.cos(a), 0, -Math.sin(a)],
      c = [x + normal[0] * 1.66, y, z + normal[2] * 1.66],
      P = (v, w) => [c[0] + u[0] * v, c[1] + w, c[2] + u[2] * v];
    for (let i = 0; i < n; i++)
      T(
        o,
        'clock',
        [
          P(0, 0),
          P(Math.cos((i / n) * tau) * r, Math.sin((i / n) * tau) * r),
          P(Math.cos(((i + 1) / n) * tau) * r, Math.sin(((i + 1) / n) * tau) * r),
        ],
        normal,
      );
    if (d > 0) {
      for (let i = 0; i < (d > 1 ? 12 : 0); i++) {
        const t = (i / 12) * tau;
        beam(
          o,
          'metal',
          P(Math.sin(t) * r * 0.73, Math.cos(t) * r * 0.73),
          P(Math.sin(t) * r * 0.91, Math.cos(t) * r * 0.91),
          0.035,
          0.035,
          C.metal,
        );
      }
      beam(o, 'metal', P(0, 0), P(0.44, 0.36), 0.045, 0.045, C.metal);
      beam(o, 'metal', P(0, 0), P(-0.25, 0.32), 0.06, 0.06, C.metal);
    }
  }
}
/** Upright round or eight-sided solid through rings of height and radius. */
function lathe(o, s, x, z, profile, n, turn = Math.PI / n) {
  const ring = (r) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * tau + turn;
      return [x + r * Math.cos(a), z + r * Math.sin(a)];
    });
  for (let j = 1; j < profile.length; j++) {
    const [y0, r0] = profile[j - 1],
      [y1, r1] = profile[j],
      a = ring(r0),
      b = ring(r1);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      Q(
        o,
        s,
        [
          [a[i][0], y0, a[i][1]],
          [a[k][0], y0, a[k][1]],
          [b[k][0], y1, b[k][1]],
          [b[i][0], y1, b[i][1]],
        ],
        [a[i][0] + a[k][0] - 2 * x, r0 - r1, a[i][1] + a[k][1] - 2 * z],
      );
    }
  }
  cap(o, s, [ring(profile[0][1])], profile[0][0], false);
  cap(o, s, [ring(profile.at(-1)[1])], profile.at(-1)[0]);
}
function tower(o, d) {
  const x = pcx,
    { z, base, cornice, dome, lantern, ball, apex } = p.tower,
    n = [6, 8, 8, 8][d];
  // White timber stage on a balustraded platform, open between its posts, a clock on each side.
  box(o, 'white', x, base, z, 4.7, 0.22, 4.7);
  if (d > 0)
    for (const [a, b] of [
      [
        [-2.2, -2.2],
        [2.2, -2.2],
      ],
      [
        [2.2, -2.2],
        [2.2, 2.2],
      ],
      [
        [2.2, 2.2],
        [-2.2, 2.2],
      ],
      [
        [-2.2, 2.2],
        [-2.2, -2.2],
      ],
    ])
      rail(o, frame([x + a[0], z + a[1]], [x + b[0], z + b[1]]), base + 0.2, d, {
        s: 'white',
        start: 0.16,
        end: 4.24,
        h: 0.8,
        gap: 0.4,
      });
  const top = cornice - 0.45;
  if (d === 0) box(o, 'white', x, base + 0.2, z, 3.3, top - base - 0.2, 3.3);
  else
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        box(o, 'white', x + a * 1.5, base + 0.2, z + b * 1.5, 0.42, top - base - 0.2, 0.42);
        box(o, 'white', x + a * 0.92, base + 0.2, z + b * 1.5, 0.34, top - base - 0.2, 0.34);
        box(o, 'white', x + a * 1.5, base + 0.2, z + b * 0.92, 0.34, top - base - 0.2, 0.34);
      }
  if (d > 0) {
    // The panels that carry the clock faces close the upper half of each middle bay.
    for (const k of [-1, 1]) {
      box(o, 'white', x, top - 1.75, z + k * 1.5, 1.52, 1.76, 0.2);
      box(o, 'white', x + k * 1.5, top - 1.75, z, 0.2, 1.76, 1.52);
    }
  }
  clock(o, x, z, top - 0.88, d);
  box(o, 'white', x, top, z, 3.7, cornice - top, 3.7);
  box(o, 'white', x, cornice - 0.16, z, 4.15, 0.2, 4.15);
  if (d > 0)
    for (const [ux, uz] of [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]) {
      const P = (a, y, b) => [x + ux * b + uz * a, y, z + uz * b - ux * a],
        tri = (b) => [P(-1.25, cornice, b), P(1.25, cornice, b), P(0, cornice + 0.62, b)],
        q = tri(2.0),
        w = tri(1.2);
      T(o, 'white', q, [ux, 0, uz]);
      T(o, 'white', w, [-ux, 0, -uz]);
      for (const [a, b, m] of [
        [0, 1, [0, -1, 0]],
        [1, 2, [uz, 1, -ux]],
        [2, 0, [-uz, 1, ux]],
      ])
        Q(o, 'white', [q[a], q[b], w[b], w[a]], m);
    }
  lathe(
    o,
    'white',
    x,
    z,
    [
      [cornice, 1.72],
      [dome, 1.72],
    ],
    n,
  );
  lathe(
    o,
    'roof',
    x,
    z,
    (d === 0 ? [0, 0.6, 1] : d === 1 ? [0, 0.4, 0.75, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1]).map((v) => {
      const a = (v * Math.PI) / 2;
      return [dome + (lantern - dome) * Math.sin(a), 0.86 + 0.94 * Math.cos(a)];
    }),
    n,
  );
  // Open lantern of eight posts under a flat eight-sided roof.
  lathe(
    o,
    'white',
    x,
    z,
    [
      [lantern - 0.05, 0.95],
      [lantern + 0.3, 0.95],
    ],
    n,
  );
  const roof = ball - 0.75;
  if (d === 0) box(o, 'white', x, lantern + 0.25, z, 1.1, roof - lantern - 0.2, 1.1);
  else
    for (let i = 0; i < 8; i += d === 1 ? 2 : 1) {
      const a = (i / 8) * tau + Math.PI / 8;
      box(
        o,
        'white',
        x + 0.75 * Math.cos(a),
        lantern + 0.25,
        z + 0.75 * Math.sin(a),
        0.19,
        roof - lantern - 0.2,
        0.19,
      );
    }
  lathe(
    o,
    'white',
    x,
    z,
    [
      [roof, 0.92],
      [roof + 0.12, 1.16],
      [roof + 0.34, 1.16],
      [roof + 0.56, 0.36],
    ],
    n,
  );
  // The bronze figure on its ball: robe, shield arm, helmet and the staff with the flag.
  const q = [5, 6, 10, 14][d],
    m = [3, 4, 6, 8][d],
    foot = ball + 0.36;
  if (d > 0) sphere(o, 'metal', [x, ball, z], [0.42, 0.42, 0.42], C.metal, q, m);
  lathe(
    o,
    'metal',
    x,
    z,
    [
      [d === 0 ? ball - 0.3 : foot - 0.06, 0.34],
      [foot + 0.5, 0.38],
      [foot + 1.35, 0.3],
      [foot + 1.55, 0.34],
      [foot + 2.0, 0.36],
      [foot + 2.15, 0.13],
      [foot + 2.3, 0.12],
    ],
    q,
  );
  sphere(o, 'metal', [x, foot + 2.45, z], [0.2, 0.26, 0.21], C.metal, q, m);
  if (d > 0) {
    beam(
      o,
      'metal',
      [x - 0.28, foot + 1.95, z],
      [x - 0.42, foot + 1.0, z - 0.1],
      0.16,
      0.16,
      C.metal,
    );
    beam(
      o,
      'metal',
      [x + 0.28, foot + 1.95, z],
      [x + 0.62, foot + 2.2, z - 0.1],
      0.16,
      0.16,
      C.metal,
    );
  }
  beam(o, 'metal', [x + 0.62, foot + 1.1, z - 0.1], [x + 0.72, apex, z - 0.1], 0.08, 0.08, C.metal);
  if (d > 0)
    lathe(
      o,
      'metal',
      x + 0.72,
      z - 0.1,
      [
        [foot + 1.0, 0.1],
        [foot + 1.35, 0.27],
        [foot + 2.2, 0.2],
        [foot + 3.3, 0.06],
      ],
      Math.max(5, q - 4),
    );
}
function build(o, _f, d = 3) {
  body(o, d);
  pavilion(o, d);
  porch(o, d);
  // End pavilions: an attic course and a square slate dome.
  const E = p.endPavilions;
  for (const x of [x0 + E.width / 2, x1 - E.width / 2]) {
    const z = front + E.depth / 2;
    box(o, 'wall', x, TOP - 0.02, z, E.width, E.attic - TOP, E.depth);
    if (d > 0) box(o, 'trim', x, E.attic - 0.12, z, E.width + 0.2, 0.2, E.depth + 0.2);
    mansard(
      o,
      x,
      z,
      E.attic + 0.08,
      [E.width - 0.3, E.depth - 0.3],
      E.top,
      E.apex - E.attic - 0.3,
      d,
      [1, 2],
    );
  }
  const R = p.centralRoof;
  mansard(o, pcx, R.z, PV.attic + 0.02, R.size, R.top, R.apex - PV.attic, d, [3, 3]);
  tower(o, d);
}
export const raadsaalSkyline = outward((o, f) => build(o, f, 0), { maxTriangles: 1000 });
export const raadsaalDistrict = outward((o, f) => build(o, f, 1), { maxTriangles: 4000 });
export const raadsaalStreet = outward((o, f) => build(o, f, 2), { maxTriangles: 16000 });
export const raadsaalCloseup = outward((o, f) => build(o, f, 3));
export const raadsaalModel = {
  id: 'ou_raadsaal',
  key: 'ou_raadsaal',
  cell: 'ke/kek',
  recipe: 'structure-ou-raadsaal.mjs',
  title: 'Ou Raadsaal, Pretoria',
  category: 'civic',
  progressLedger: 'qualla-002.PROGRESS.md',
  build: outward(build),
  surfaces,
  brief: p.authoringDirection,
  camera: [110, 85, -135],
  lookAt: [1, 15, 24],
  portableGroundY: -0.15,
  mediumFiContext: { scale: 3, groundY: -0.15 },
  qaCameras: [
    {
      name: 'whole-native-building-three-domedcaps-clock-and-courtyards',
      position: [100, 98, -100],
      lookAt: [0, 12, 25],
      reviewLod: 'skyline',
    },
    {
      name: 'northfront-three-tier-portico-mansard-and-clock-lantern',
      position: [-20, 31, -75],
      lookAt: [1, 17, 3],
    },
    {
      name: 'all-three-native-courtyards-and-whole-rear-envelope',
      position: [-75, 115, 105],
      lookAt: [0, 12, 40],
    },
    {
      name: 'central-portico-recesses-open-colonnade-and-pediment',
      position: [22, 20, -35],
      lookAt: [0, 10, 3],
    },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'proposal',
  groundContactBasis:
    p.geometryBasis +
    ' Independent400mfield frozen before geometry; actual norththreshold/street/courtyard grade/compatiblehostcontact preview-only.',
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-ou-raadsaal.mjs',
    level: 'skyline',
    export: 'raadsaalSkyline',
    errorMeters: 2.8,
    surfaces,
    authoredLevels: {
      district: { export: 'raadsaalDistrict', errorMeters: 1.2, surfaces },
      street: { export: 'raadsaalStreet', errorMeters: 0.4, surfaces },
      closeup: { export: 'raadsaalCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: [
    p.geometryBasis,
    'The whole Ou Raadsaal, not Church Square and not the Palace of Justice. The walls end at 16.35 m, the pavilion at 20.2 m and its block at 20.3 m, the figure at 38.6 m; these heights carry an error of about 0.3 m on the front. The heights of the tower rest on the assumption that it stands over the middle of the great slate cap. Sides, back and courts have the rows of windows of the front at an even spacing; their real number and the roofs behind the front are not known.',
    'Qualla-first39publishedfamilies checked. One exact4823x3215namedlumoplankcreatorCC0original inspected/nativeSHA1matched; primary Flickrphoto54445014179/immutableNSID199350666@N08/CC0dedication bound. Original caption erroneously names PalaceofJustice; actual centralclock/three-cappedOuRaadsaal identity independently tied to named native southside building and municipal heritage text. No sibling/upstream metadata edited and no uncertain grant adopted. No attributionphoto/agencyimage/diagram/phototexture/generatedbitmap/downloadedmesh.',
    'The two nearer levels have real window recesses, and the porch, the giant order, the clock stage and the lantern are open. In the two far levels windows are flat, and in the farthest one the clock stage and the lantern are solid. Capitals, the arms in the pediment, the iron cresting of the caps, the paired pilasters of the end pavilions and the figure are left out or simplified. The clock stands at an arbitrary time. The low balustrade along the pavement is left out.',
    'The sourcephoto foreground retainingwall/underpass belongs to the square and is excluded. PalaceofJustice/twin corner towers, centralKrugermonument, GPO/OldCapitol/adjacentblocks and streets/plaza/plantings/people/vehicles/flags/post props are separate unrepresented story structures; this asset does not claim to complete the entire square. No whole-site base or roominteriors.',
    'Independent400m129x129field/16641values frozen at native northapproach before geometry, original source values/raw tilebytes unchanged. CompositeurbanDEMmay include building/vegetation returns and is not surveyed threshold/groundheight. Portable/shared/context use separate flatreviewstage; actual approach/footing/courtyard/hostterrain contact remains an approximate geographic preview. Since 24 December 2026 the model replaces the mapped building in the viewer, and since 25 December 2026 a site grade levels the block at street height.',
  ],
};
