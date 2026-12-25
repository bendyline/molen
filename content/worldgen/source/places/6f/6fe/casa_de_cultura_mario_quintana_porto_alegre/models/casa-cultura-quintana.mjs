/**
 * Former Hotel Majestic: two pink wings on either side of a passage, tied by three bridges.
 * Frame: +x east wing, -x west wing, +z toward Rua dos Andradas, y = 0 at street level.
 * Widths come from the mapped outlines, heights from a camera fitted to two open photographs.
 */
import { loft, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: { graph: 'stucco', slot: 'wall', roughness: 0.84, metallic: 0 },
  tile: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.86, metallic: 0 },
  dome: { graph: 'metal_painted', slot: 'roof', roughness: 0.66, metallic: 0.08 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.12 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Majestic Hotel glass and deep shade',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.035,
  },
};
const pink = [0.76, 0.475, 0.44],
  deep = [0.68, 0.4, 0.37],
  pale = [0.86, 0.61, 0.565],
  cream = [0.9, 0.8, 0.68],
  red = [0.53, 0.1, 0.075],
  tile = [0.47, 0.16, 0.085],
  shutter = [0.4, 0.36, 0.26],
  slat = [0.2, 0.18, 0.13],
  leaf = [0.47, 0.42, 0.29],
  iron = [0.1, 0.07, 0.065],
  glass = [0.045, 0.06, 0.068],
  shade = [0.13, 0.06, 0.055],
  curtain = [0.17, 0.27, 0.28];
const REF = 'palette:#ffffff',
  UV = [
    [0, 0],
    [1, 0],
    [1, 1],
  ];
/** Levels measured above the street. */
const FOOT = -1.6,
  SILLS = [
    [8, 10.35],
    [12.4, 14.6],
    [16.8, 19.1],
    [21.35, 23.4],
    [25.1, 27.2],
  ],
  WEST = 21.05,
  EAST = 29.7,
  INNER = 4.42,
  WALL = 33.1,
  STREET = 35.05,
  FLAT = 6.4;

function face(out, slot, points, color, toward) {
  let p = points;
  if (toward) {
    const n = normalFor(p[0], p[1], p[2]);
    if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) p = [...p].reverse();
  }
  for (let i = 1; i < p.length - 1; i++) {
    const t = [p[0], p[i], p[i + 1]];
    out.addTriangle(slot, REF, t, normalFor(...t), UV, color);
  }
}
/** A wall from a to b seen from the side `n` points to: u along it, y up, d out of it. */
function wallFrame(a, b, n) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  let m = [-t[1], t[0]];
  if (m[0] * n[0] + m[1] * n[1] < 0) m = [-m[0], -m[1]];
  return {
    l,
    t: [t[0], 0, t[1]],
    n: [m[0], 0, m[1]],
    p: (u, y, d = 0) => [a[0] + t[0] * u + m[0] * d, y, a[1] + t[1] * u + m[1] * d],
  };
}
const minus = (v) => v.map((x) => -x);
function panel(out, f, slot, u0, u1, y0, y1, d, color) {
  if (u1 - u0 < 0.001 || y1 - y0 < 0.001) return;
  face(out, slot, [f.p(u0, y0, d), f.p(u1, y0, d), f.p(u1, y1, d), f.p(u0, y1, d)], color, f.n);
}
/** A block standing out of a wall. Its back is the wall. */
function block(out, f, slot, u0, u1, y0, y1, d1, color, d0 = 0) {
  panel(out, f, slot, u0, u1, y0, y1, d1, color);
  for (const [u, n] of [
    [u0, minus(f.t)],
    [u1, f.t],
  ])
    face(out, slot, [f.p(u, y0, d0), f.p(u, y0, d1), f.p(u, y1, d1), f.p(u, y1, d0)], color, n);
  for (const [y, n] of [
    [y0, [0, -1, 0]],
    [y1, [0, 1, 0]],
  ])
    face(out, slot, [f.p(u0, y, d0), f.p(u1, y, d0), f.p(u1, y, d1), f.p(u0, y, d1)], color, n);
}
/** Wall with rectangular openings; each opening is a niche with its own back. */
function pierced(out, f, u0, u1, y0, y1, openings, color, lod) {
  const holes = openings.filter((q) => q.y0 < y1 && q.y1 > y0);
  if (lod < 2) {
    panel(out, f, 'wall', u0, u1, y0, y1, 0, color);
    for (const q of holes)
      panel(out, f, q.slot, q.u0, q.u1, q.y0, q.y1, lod === 0 ? 0.12 : 0.06, q.color);
    return;
  }
  const ys = [...new Set([y0, y1, ...holes.flatMap((q) => [q.y0, q.y1])])].sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) {
    const mid = (ys[i - 1] + ys[i]) / 2;
    let u = u0;
    for (const q of holes.filter((h) => h.y0 < mid && h.y1 > mid).sort((a, b) => a.u0 - b.u0)) {
      panel(out, f, 'wall', u, q.u0, ys[i - 1], ys[i], 0, color);
      u = q.u1;
    }
    panel(out, f, 'wall', u, u1, ys[i - 1], ys[i], 0, color);
  }
  for (const q of holes) {
    const d = -0.2;
    panel(out, f, q.slot, q.u0, q.u1, q.y0, q.y1, d, q.color);
    for (const [u, n] of [
      [q.u0, f.t],
      [q.u1, minus(f.t)],
    ])
      face(
        out,
        'wall',
        [f.p(u, q.y0, d), f.p(u, q.y0, 0), f.p(u, q.y1, 0), f.p(u, q.y1, d)],
        deep,
        n,
      );
    for (const [y, n] of [
      [q.y0, [0, 1, 0]],
      [q.y1, [0, -1, 0]],
    ])
      face(out, 'wall', [f.p(q.u0, y, d), f.p(q.u1, y, d), f.p(q.u1, y, 0), f.p(q.u0, y, 0)], deep, n);
    if (lod === 3 && q.kind === 'window')
      for (const k of [0.25, 0.5, 0.75]) {
        const u = q.u0 + (q.u1 - q.u0) * k;
        panel(out, f, 'iron', u - 0.025, u + 0.025, q.y0, q.y1, d + 0.04, slat);
      }
    if (q.kind === 'door') {
      const n = Math.max(2, Math.round((q.u1 - q.u0) / 0.62));
      for (let i = 0; i <= n; i++) {
        const u = q.u0 + 0.05 + ((q.u1 - q.u0 - 0.1) * i) / n;
        if (lod === 3 || i === 0 || i === n)
          panel(out, f, 'iron', u - 0.05, u + 0.05, q.y0, q.y1, d + 0.05, leaf);
      }
      panel(out, f, 'iron', q.u0, q.u1, q.y0, q.y0 + 0.75, d + 0.09, leaf);
      panel(out, f, 'iron', q.u0, q.u1, q.y1 - 0.95, q.y1 - 0.83, d + 0.09, leaf);
    }
    if (q.kind === 'window' && lod === 3)
      block(out, f, 'wall', q.u0 - 0.1, q.u1 + 0.1, q.y0 - 0.14, q.y0, 0.14, pale);
  }
}
const windowAt = (u, w, [y0, y1]) => ({
  kind: 'window',
  slot: 'iron',
  color: shutter,
  u0: u - w / 2,
  u1: u + w / 2,
  y0,
  y1,
});
const paneAt = (u, w, y0, y1, kind = 'pane') => ({
  kind,
  slot: 'glass',
  color: glass,
  u0: u - w / 2,
  u1: u + w / 2,
  y0,
  y1,
});
/** Rusticated strip: flat courses with grooves between them near by. */
function strip(out, f, u0, u1, top, lod) {
  if (lod === 0) return;
  block(out, f, 'wall', u0 - 0.06, u1 + 0.06, FOOT, 2.35, 0.2, pink);
  if (lod < 3) {
    block(out, f, 'wall', u0, u1, 2.35, top, 0.13, pink);
    return;
  }
  const n = Math.round((top - 2.35) / 0.62),
    h = (top - 2.35) / n;
  for (let i = 0; i < n; i++)
    block(out, f, 'wall', u0, u1, 2.35 + i * h, 2.35 + (i + 1) * h - 0.07, 0.13, pink);
}
function railing(out, f, u0, u1, y, d, lod, height = 0.95) {
  if (lod < 2) {
    if (lod === 1) panel(out, f, 'iron', u0, u1, y + 0.1, y + height, d, iron);
    return;
  }
  const bar = (a, b, y0, y1, w = 0.03) => {
    panel(out, f, 'iron', a, b, y0, y1, d + w, iron);
    face(out, 'iron', [f.p(a, y0, d - w), f.p(b, y0, d - w), f.p(b, y1, d - w), f.p(a, y1, d - w)], iron, minus(f.n));
    face(out, 'iron', [f.p(a, y1, d - w), f.p(b, y1, d - w), f.p(b, y1, d + w), f.p(a, y1, d + w)], iron, [0, 1, 0]);
  };
  bar(u0, u1, y + height - 0.07, y + height);
  bar(u0, u1, y + 0.1, y + 0.15);
  const n = Math.max(1, Math.round((u1 - u0) / (lod === 3 ? 0.3 : 1.3)));
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    panel(out, f, 'iron', u - 0.022, u + 0.022, y + 0.15, y + height - 0.07, d + 0.02, iron);
    face(
      out,
      'iron',
      [
        f.p(u - 0.022, y + 0.15, d - 0.02),
        f.p(u + 0.022, y + 0.15, d - 0.02),
        f.p(u + 0.022, y + height - 0.07, d - 0.02),
        f.p(u - 0.022, y + height - 0.07, d - 0.02),
      ],
      iron,
      minus(f.n),
    );
  }
}
function balcony(out, f, u0, u1, y, lod, depth = 0.95) {
  if (lod === 0) return;
  block(out, f, 'wall', u0, u1, y - 0.28, y, depth, pale);
  if (lod < 2) return;
  for (const u of [u0 + 0.35, (u0 + u1) / 2, u1 - 0.35])
    block(out, f, 'wall', u - 0.14, u + 0.14, y - 0.85, y - 0.28, depth * 0.62, pink);
  railing(out, f, u0 + 0.05, u1 - 0.05, y, depth - 0.07, lod);
  if (lod === 3)
    for (const u of [u0 + 0.05, u1 - 0.05]) {
      const a = f.p(u, 0, 0.05),
        b = f.p(u, 0, depth - 0.07),
        s = u < (u0 + u1) / 2 ? minus(f.t) : f.t;
      railing(out, wallFrame([a[0], a[2]], [b[0], b[2]], [s[0], s[2]]), 0, depth - 0.12, y, 0, lod);
    }
}
function cornice(out, f, u0, u1, top, lod) {
  if (lod === 0) return;
  block(out, f, 'wall', u0, u1, top - 0.42, top, 0.72, pale);
  block(out, f, 'wall', u0, u1, top - 1.45, top - 1.15, 0.28, pale);
  if (lod < 3) return;
  const n = Math.max(1, Math.round((u1 - u0) / 0.85));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    block(out, f, 'wall', u - 0.16, u + 0.16, top - 1.12, top - 0.42, 0.42, pale);
  }
}
/** Curved gable over the middle windows, standing on or through the cornice. */
function crest(out, f, u0, u1, base, spring, crown, front, lod) {
  if (lod === 0) return;
  const n = lod === 1 ? 6 : lod === 2 ? 10 : 16,
    m = (u0 + u1) / 2,
    w = (u1 - u0) / 2,
    arc = Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI - (i * Math.PI) / n;
      return [m + w * Math.cos(a), spring + (crown - spring) * Math.sin(a)];
    }),
    ring = [[u0, base], ...arc, [u1, base]];
  for (const [d, dir] of [
    [front, f.n],
    [-0.35, minus(f.n)],
  ])
    face(
      out,
      'wall',
      ring.map(([u, y]) => f.p(u, y, d)),
      pink,
      dir,
    );
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]],
      dir = f.t.map((t, k) => t * ((a[0] + b[0]) / 2 - m) + (k === 1 ? (a[1] + b[1]) / 2 - base : 0));
    face(
      out,
      'wall',
      [f.p(a[0], a[1], -0.35), f.p(b[0], b[1], -0.35), f.p(b[0], b[1], front), f.p(a[0], a[1], front)],
      pale,
      dir,
    );
  }
  const lunette = arc.map(([u, y]) => [m + (u - m) * 0.72, spring + 0.1 + (y - spring) * 0.72]);
  face(
    out,
    'wall',
    lunette.map(([u, y]) => f.p(u, y, front + 0.05)),
    deep,
    f.n,
  );
}
/** One street front: single windows, strips, double windows with balconies, strip, windows. */
function streetFront(out, side, end, lod) {
  const f = wallFrame([side * FLAT, end * STREET], [side * 16.2, end * STREET], [0, end]),
    at = (x) => x - FLAT,
    east = side > 0,
    top = east ? EAST : WEST,
    rows = SILLS.slice(0, east ? 5 : 3),
    columns = [
      [7.65, 1.25],
      [10.85, 1.15],
      [12.35, 1.15],
      [15.35, 0.95],
    ],
    open = [];
  for (const [x, w] of columns) {
    for (const row of rows) open.push(windowAt(at(x), w, row));
    open.push(paneAt(at(x), w, 5, 5.95));
  }
  open.push(
    paneAt(at(7.65), 1.3, 0.12, 4.45, 'door'),
    paneAt(at(11.6), 2.75, 0.12, 4.45, 'door'),
    paneAt(at(15.35), 1.05, 0.12, 4.45, 'door'),
  );
  const seen = lod === 0 ? open.filter((q) => q.kind !== 'pane' && q.u0 < at(15)) : open;
  pierced(out, f, 0, f.l, FOOT, top, seen, pink, lod);
  if (lod === 0) return;
  strip(out, f, at(8.65), at(9.95), top - 1.45, lod);
  strip(out, f, at(13.2), at(14.5), top - 1.45, lod);
  block(out, f, 'wall', 0, f.l, 6.55, 6.85, 0.26, pale);
  if (east && lod > 1) block(out, f, 'wall', 0, at(8.6), 20.35, 20.65, 0.22, pale);
  for (const y of east ? [6.85, 15.7, 24.1] : [6.85, 15.7])
    balcony(out, f, at(10.05), at(13.1), y, lod);
  if (lod === 3)
    for (const [x, w] of columns)
      for (const [y] of rows.slice(1))
        for (const k of [-1, 1])
          block(out, f, 'wall', at(x) + k * w * 0.26 - 0.24, at(x) + k * w * 0.26 + 0.24, y - 1.25, y - 0.3, 0.06, pale);
  cornice(out, f, 0, f.l, top, lod);
  if (east) crest(out, f, at(9.3), at(13.9), 28.25, 29.75, 32, 0.85, lod);
  else crest(out, f, at(9.3), at(13.9), WEST - 0.1, 21.5, 23, 0.4, lod);
}
/** Arched opening in the face of an oriel, or its dark shape when seen from further away. */
function loggia(out, f, y0, y1, w, lod) {
  const m = f.l / 2,
    r = w / 2,
    spring = y1 - r * 1.25,
    n = lod === 3 ? 8 : 4,
    arc = Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI - (i * Math.PI) / n;
      return [m + r * Math.cos(a), spring + r * 1.25 * Math.sin(a)];
    }),
    shape = [[m - r, y0], ...arc, [m + r, y0]];
  if (lod < 3) {
    face(
      out,
      'glass',
      shape.map(([u, y]) => f.p(u, y, 0.05)),
      shade,
      f.n,
    );
    return false;
  }
  const d = -0.22;
  for (let i = 1; i < shape.length; i++) {
    const [a, b] = [shape[i - 1], shape[i]];
    face(
      out,
      'wall',
      [f.p(a[0], a[1], d), f.p(b[0], b[1], d), f.p(b[0], b[1], 0), f.p(a[0], a[1], 0)],
      deep,
      f.t.map((t, k) => t * (m - (a[0] + b[0]) / 2) + (k === 1 ? (y0 + spring) / 2 - (a[1] + b[1]) / 2 : 0)),
    );
  }
  face(out, 'wall', [f.p(m - r, y0, d), f.p(m + r, y0, d), f.p(m + r, y0, 0), f.p(m - r, y0, 0)], deep, [0, 1, 0]);
  face(
    out,
    'glass',
    shape.map(([u, y]) => f.p(u, y, d)),
    shade,
    f.n,
  );
  panel(out, f, 'iron', m - r * 0.62, m + r * 0.62, y0, spring, d + 0.05, shutter);
  // The wall round the opening.
  panel(out, f, 'wall', 0, m - r, y0, y1 + 0.1, 0, pink);
  panel(out, f, 'wall', m + r, f.l, y0, y1 + 0.1, 0, pink);
  for (let i = 1; i < arc.length; i++) {
    const [a, b] = [arc[i - 1], arc[i]];
    face(out, 'wall', [f.p(a[0], a[1]), f.p(b[0], b[1]), f.p(b[0], y1 + 0.1), f.p(a[0], y1 + 0.1)], pink, f.n);
  }
  return true;
}
/** Eight-sided bay on the cut corner, on a stepped corbel. */
function oriel(out, side, end, lod) {
  const c = [side * 5.56, end * 34.2],
    turn = Math.atan2(end, -side),
    sides = lod === 0 ? 4 : 8,
    ring = (y, apothem) =>
      Array.from({ length: sides }, (_, i) => {
        const a = turn + ((i + 0.5) * 2 * Math.PI) / sides,
          r = apothem / Math.cos(Math.PI / sides);
        return [c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)];
      }),
    solid = (layers, color, slot = 'wall') =>
      loft(
        out,
        slot,
        layers.map(([y, r]) => ring(y, r).reverse()),
        color,
      ),
    r = 1.32;
  if (lod === 0) {
    solid(
      [
        [4.4, 0.3],
        [6.4, r],
        [side > 0 ? 21.4 : 21.6, r],
        ...(side > 0 ? [] : [[23.05, 0.4]]),
      ],
      pink,
    );
    return;
  }
  solid(
    lod === 1
      ? [
          [4.4, 0.2],
          [6.4, r],
        ]
      : [
          [4.35, 0.12],
          [4.75, 0.42],
          [4.85, 0.72],
          [5.55, 0.9],
          [5.62, 1.12],
          [6.3, 1.22],
          [6.4, r + 0.12],
        ],
    pink,
  );
  const bands = [
    [6.4, 7.9],
    [10.3, 12.35],
    [14.55, 16.75],
    [19, side > 0 ? 21.4 : 19.75],
  ];
  if (lod < 3)
    solid(
      [
        [6.4, r],
        [bands[3][1], r],
      ],
      pink,
    );
  else for (const [a, b] of bands) solid([[a, r], [b, r]], pink);
  if (lod > 1)
    for (const [a, b] of bands)
      for (const y of lod === 3 ? [a, b - 0.2] : [a])
        solid(
          [
            [y, r + 0.13],
            [y + 0.2, r + 0.13],
          ],
          pale,
        );
  const lift = ring(0, r).map((p) => [p[0], p[2]]);
  for (let i = 0; i < 8; i++) {
    const a = lift[(i + 7) % 8],
      b = lift[i],
      m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]],
      out45 = m[0] * -side + m[1] * end;
    if (out45 < -0.1) continue;
    const f = wallFrame(a, b, m);
    for (const [y0, y1] of [
      [7.9, 10.2],
      [12.35, 14.45],
      [16.75, 18.9],
    ])
      if (out45 > 0.9 || lod === 3) loggia(out, f, y0, y1, 0.66, lod);
  }
  if (side < 0)
    solid(
      [
        [19.75, r + 0.1],
        [19.95, r + 0.4],
        [20.6, r + 0.4],
        [20.65, r + 0.72],
        [WEST, r + 0.72],
        [21.1, r + 0.1],
        [21.75, r],
        [21.85, r - 0.25],
        [22.5, r - 0.45],
        [22.95, 0.35],
        [23.1, 0.12],
      ],
      pale,
    );
}
/** Cut corner between the street and the passage: door, bay, and two more floors to the east. */
function corner(out, side, end, lod) {
  const f = wallFrame([side * FLAT, end * STREET], [side * INNER, end * WALL], [-side, end]),
    east = side > 0,
    top = east ? EAST : WEST,
    m = f.l / 2,
    open = [paneAt(m, 1.05, 0.12, 4.2, 'door')];
  if (east) open.push(windowAt(m, 1.05, [21.6, 23.4]), windowAt(m, 1.05, [24.2, 27.2]));
  pierced(out, f, 0, f.l, FOOT, top, lod === 0 ? [] : open, pink, lod);
  oriel(out, side, end, lod);
  if (east) balcony(out, f, 0.35, f.l - 0.35, 24.1, lod, 0.8);
  if (east) cornice(out, f, 0, f.l, top, lod);
}
/** Passage side of a wing: two open courts, and the ground floor under the bridges. */
function passageSide(out, side, lod) {
  const f = wallFrame([side * INNER, -WALL], [side * INNER, WALL], [-side, 0]),
    at = (z) => z + WALL,
    east = side > 0,
    open = [],
    stretch = [
      [-WALL, -5.8, east ? EAST : WEST],
      [-5.8, 6.55, east ? EAST : 27.7],
      [6.55, WALL, east ? EAST : WEST],
    ];
  const add = (z, w, floors) => {
    for (const row of SILLS.slice(0, floors)) open.push(windowAt(at(z), w, row));
    open.push(paneAt(at(z), w, 5, 5.95), paneAt(at(z), w + 0.1, 0.12, 4.45, 'door'));
  };
  const floors = east ? 5 : 3;
  for (const c of [-15.25, 15.65]) {
    for (const d of [-0.8, 0.8]) add(c + d, 1.05, floors);
    for (const d of [-5, 5]) add(c + d, 1.2, floors);
    if (lod > 1) for (const d of [-7.9, 7.9]) add(c + d, 1, floors);
  }
  if (lod > 1) for (const z of [-29.6, -28, 28, 29.6, -1, 1.6]) add(z, 1.05, 1);
  for (const [z0, z1, top] of stretch)
    pierced(
      out,
      f,
      at(z0),
      at(z1),
      FOOT,
      top,
      lod === 0 ? [] : open.filter((q) => q.u0 > at(z0) && q.u1 < at(z1)),
      pink,
      lod,
    );
  if (lod === 0) return;
  for (const c of [-15.25, 15.65]) {
    for (const d of [-3, 3]) strip(out, f, at(c + d) - 0.55, at(c + d) + 0.55, (east ? EAST : WEST) - 1.45, lod);
    balcony(out, f, at(c) - 1.7, at(c) + 1.7, 6.85, lod, 0.8);
    if (lod > 1) balcony(out, f, at(c) - 1.7, at(c) + 1.7, 15.7, lod, 0.8);
    cornice(out, f, at(c - 9.05), at(c + 9.05), east ? EAST : WEST, lod);
  }
  if (lod > 1) {
    for (const z of [-28.8, 28.8]) balcony(out, f, at(z) - 1.7, at(z) + 1.7, 6.85, lod, 0.8);
    if (lod === 3)
      for (const z of [-32.1, -25.5, -6.6, 7.3, 25.5, 32.1]) strip(out, f, at(z) - 0.5, at(z) + 0.5, 10, lod);
  }
}
/** Flat-topped plan body. `ring` runs either way. */
function body(out, slot, ring, y0, y1, color, { top = color, bottom = true, sides = true } = {}) {
  const c = [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
  if (sides)
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      face(
        out,
        slot,
        [
          [a[0], y0, a[1]],
          [b[0], y0, b[1]],
          [b[0], y1, b[1]],
          [a[0], y1, a[1]],
        ],
        color,
        [(a[0] + b[0]) / 2 - c[0], 0, (a[1] + b[1]) / 2 - c[1]],
      );
    });
  for (const [y, n, tint] of [
    [y1, 1, top],
    ...(bottom ? [[y0, -1, color]] : []),
  ])
    face(
      out,
      slot,
      ring.map(([x, z]) => [x, y, z]),
      tint,
      [0, n, 0],
    );
}
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
function column(out, x, z, y0, y1, r, sides, color = pink) {
  const ring = (y, q) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-2 * Math.PI * i) / sides;
      return [x + q * Math.cos(a), y, z + q * Math.sin(a)];
    });
  loft(out, 'wall', [ring(y0, r), ring(y1, r)], color);
}
/** Arch wall across the passage: an ellipse from wall to wall, flat top. */
function archAcross(out, z0, z1, spring, crown, top, lod) {
  const n = lod === 0 ? 6 : lod === 1 ? 8 : lod === 2 ? 14 : 24,
    arc = Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI - (i * Math.PI) / n;
      return [INNER * Math.cos(a), spring + (crown - spring) * Math.sin(a)];
    });
  for (let i = 1; i < arc.length; i++) {
    const [a, b] = [arc[i - 1], arc[i]];
    for (const [z, d] of [
      [Math.min(z0, z1), -1],
      [Math.max(z0, z1), 1],
    ])
      face(
        out,
        'wall',
        [
          [a[0], a[1], z],
          [b[0], b[1], z],
          [b[0], top, z],
          [a[0], top, z],
        ],
        pink,
        [0, 0, d],
      );
    face(
      out,
      'wall',
      [
        [a[0], a[1], z0],
        [b[0], b[1], z0],
        [b[0], b[1], z1],
        [a[0], a[1], z1],
      ],
      deep,
      [-(a[0] + b[0]), -2, 0],
    );
  }
}
/** Open gallery floor between two slabs: pairs of columns, a railing, dark rooms behind. */
function gallery(out, z, dir, y0, y1, lod, rail = true) {
  const f = wallFrame([-INNER, z], [INNER, z], [0, dir]);
  if (lod === 0) {
    panel(out, f, 'glass', 0, f.l, y0, y1, 0.02, shade);
    return;
  }
  for (const x of [-1.5, 1.5])
    for (const d of lod === 1 ? [0] : [-0.24, 0.24])
      column(out, x + d, z - dir * 0.3, y0, y1, lod === 1 ? 0.3 : 0.17, lod === 3 ? 10 : lod === 2 ? 6 : 4);
  if (rail) railing(out, f, 0.05, f.l - 0.05, y0, -0.12, lod);
}
function rooms(out, z0, z1, y0, y1) {
  body(out, 'glass', rect(-INNER, INNER, z0, z1), y0, y1, shade);
}
/** Half of a bow: the street edge of a slab, on the circle of the round pavilion above it. */
const BOW = { z: 28.75, r: 6.2 };
function lens(end, n) {
  const a = Math.asin(INNER / BOW.r),
    side = (s) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = -a + (2 * a * i) / n;
        return [BOW.r * Math.sin(t) * s, end * (BOW.z + s * (BOW.r * Math.cos(t) - (s < 0 ? 0.2 : 0)))];
      });
  return [...side(1), ...side(-1)];
}
function bowRail(out, end, y, lod) {
  const n = lod === 3 ? 12 : 6,
    a = Math.asin(INNER / BOW.r);
  if (lod === 0) return;
  for (const s of [1, -1])
    for (let i = 0; i < n; i++) {
      const p = [i, i + 1].map((k) => {
          const t = -a + (2 * a * k) / n;
          return [(BOW.r - 0.12) * Math.sin(t), end * (BOW.z + s * ((BOW.r - 0.12) * Math.cos(t) - (s < 0 ? 0.2 : 0)))];
        }),
        f = wallFrame(p[0], p[1], [0, end * s]);
      railing(out, f, 0, f.l, y, 0, lod);
    }
}
/** Bridge at a street end: arch, two bowed balconies, galleries, and the round pavilion. */
function endBridge(out, end, lod) {
  const z0 = end * 24.7,
    z1 = end * WALL,
    lo = Math.min(z0, z1),
    hi = Math.max(z0, z1),
    n = [2, 4, 8, 14][lod],
    bow = lens(end, n);
  for (const [a, b] of [
    [z1, z1 - end * 0.7],
    [z0, z0 + end * 0.7],
  ])
    archAcross(out, a, b, 7.6, 10, 10.4, lod);
  body(out, 'wall', bow, 10.4, 11.3, pale);
  bowRail(out, end, 11.3, lod);
  if (lod > 0) rooms(out, lo + 1.7, hi - 1.7, 11.3, 13.75);
  body(out, 'wall', rect(-INNER, INNER, lo, hi), 13.75, 14.8, pink);
  if (lod > 0) rooms(out, lo + 1.7, hi - 1.7, 14.8, 19.7);
  for (const [z, d] of [
    [z1, end],
    [z0, -end],
  ]) {
    gallery(out, z, d, 11.3, 13.75, lod, false);
    gallery(out, z, d, 14.8, 19.7, lod);
  }
  body(out, 'wall', bow, 19.7, 20.65, pale);
  bowRail(out, end, 20.65, lod);
  for (const [z, d] of [
    [z1, end],
    [z0, -end],
  ]) {
    const f = wallFrame([-INNER, z], [INNER, z], [0, d]),
      open = [-2.95, 0, 2.95].map((x) => windowAt(x + INNER, 1.15, [23.7, 25.95]));
    pierced(out, f, 0, f.l, 20.65, 27.3, lod === 0 && d !== end ? [] : open, pink, lod);
    if (lod > 1)
      for (const x of [-1.72, -1.24, 1.24, 1.72])
        block(out, f, 'wall', x + INNER - 0.16, x + INNER + 0.16, 20.65, 26.6, 0.16, pale);
  }
  for (const s of [-1, 1])
    face(
      out,
      'wall',
      [
        [s * INNER, 20.65, lo],
        [s * INNER, 20.65, hi],
        [s * INNER, 27.3, hi],
        [s * INNER, 27.3, lo],
      ],
      pink,
      [s, 0, 0],
    );
  pavilion(out, end * 28.8, lod);
}
/** Round open pavilion with twin columns under the red Hotel Majestic dome. */
function pavilion(out, z, lod) {
  const n = [8, 14, 22, 44][lod],
    lathe = (slot, layers, color, cap = true) =>
      loft(
        out,
        slot,
        layers.map(([y, r]) =>
          Array.from({ length: n }, (_, i) => {
            const a = (-2 * Math.PI * i) / n;
            return [r * Math.cos(a), y, z + r * Math.sin(a)];
          }),
        ),
        color,
        { cap },
      );
  lathe(
    'wall',
    lod < 2
      ? [
          [27.3, 5.85],
          [29.7, 6.1],
        ]
      : [
          [27.3, 5.75],
          [28.1, 5.8],
          [28.15, 5.95],
          [28.35, 5.95],
          [28.4, 5.75],
          [29.2, 5.75],
          [29.25, 6.12],
          [29.7, 6.12],
        ],
    pink,
  );
  if (lod === 3)
    for (let i = 0; i < 48; i++) {
      const a = (2 * Math.PI * i) / 48,
        at = (r, t) => [r * Math.sin(a) + t * Math.cos(a), z + r * Math.cos(a) - t * Math.sin(a)],
        f = wallFrame(at(5.72, -0.14), at(5.72, 0.14), [Math.sin(a), Math.cos(a)]);
      block(out, f, 'wall', 0, f.l, 28.45, 29.2, 0.24, pale);
    }
  const pairs = lod === 0 ? 5 : 10;
  for (let i = 0; i < pairs; i++)
    for (const d of lod < 2 ? [0] : [-0.052, 0.052]) {
      const a = ((i + 0.5) * 2 * Math.PI) / pairs + d;
      column(out, 5.3 * Math.sin(a), z + 5.3 * Math.cos(a), 29.7, 32.4, lod < 2 ? 0.34 : 0.21, [3, 4, 5, 10][lod]);
    }
  lathe(
    'wall',
    lod === 0
      ? [
          [32.4, 5.75],
          [33.4, 5.95],
        ]
      : [
          [32.4, 5.65],
          [32.9, 5.65],
          [32.95, 5.95],
          [33.35, 5.98],
          [33.45, 5.6],
        ],
    pale,
  );
  lathe(
    'dome',
    lod === 0
      ? [
          [33.4, 5.6],
          [35.5, 4.4],
          [36.3, 4.3],
          [37.7, 1.55],
        ]
      : [
          [33.45, 5.55],
          [34.1, 5.5],
          [34.75, 5.2],
          [35.2, 4.8],
          [35.5, 4.36],
        ],
    red,
  );
  if (lod === 0) return;
  lathe(
    'wall',
    [
      [35.5, 4.3],
      [36.3, 4.3],
    ],
    cream,
  );
  lathe(
    'dome',
    [
      [36.3, 4.45],
      [36.45, 4.3],
      [37.05, 2.95],
      [37.6, 1.6],
      [37.75, 1.6],
    ],
    red,
  );
  const m = lod === 1 ? 8 : 14;
  for (let i = 0; i < m; i++) {
    const at = (k) => [1.45 * Math.sin((2 * Math.PI * k) / m), z + 1.45 * Math.cos((2 * Math.PI * k) / m)],
      a = at(i),
      b = at(i + 1),
      f = wallFrame(a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - z]);
    railing(out, f, 0, f.l, 37.7, 0, Math.max(1, lod === 3 ? 3 : 1), 1.2);
  }
}
/** Middle bridge: arch, three gallery floors, a windowed floor and the main cornice. */
function middleBridge(out, lod) {
  const [z0, z1] = [-5.8, 6.55];
  for (const [a, b] of [
    [z0, z0 + 0.7],
    [z1, z1 - 0.7],
  ])
    archAcross(out, a, b, 7, 9.4, 10.2, lod);
  for (const [y0, y1] of [
    [10.2, 11.2],
    [13.3, 14.2],
    [18.6, 19.5],
    [23.2, 24.1],
  ])
    body(out, 'wall', rect(-INNER, INNER, z0, z1), y0, y1, pink);
  for (const [y0, y1] of [
    [11.2, 13.3],
    [14.2, 18.6],
    [19.5, 23.2],
  ]) {
    if (lod > 0) rooms(out, z0 + 1.6, z1 - 1.6, y0, y1);
    gallery(out, z0, -1, y0, y1, lod);
    gallery(out, z1, 1, y0, y1, lod);
  }
  for (const [z, d] of [
    [z0, -1],
    [z1, 1],
  ]) {
    const f = wallFrame([-INNER, z], [INNER, z], [0, d]),
      open = [-2.95, 0, 2.95].map((x) => windowAt(x + INNER, 1.35, SILLS[4]));
    pierced(out, f, 0, f.l, 24.1, EAST, lod === 0 ? [] : open, pink, lod);
    cornice(out, f, 0, f.l, EAST, lod);
    if (lod > 1) balcony(out, f, INNER - 1.75, INNER + 1.75, 14.2, lod, 0.6);
  }
  body(out, 'wall', rect(-INNER, INNER, z0, z1), 29.5, EAST, pale, { sides: false, bottom: false });
}
/** Hipped tile roof over a rectangle, eaves standing out. */
function hip(out, x0, x1, z0, z1, y, rise, over) {
  const [a, b, c, d] = [x0 - over, x1 + over, z0 - over, z1 + over],
    along = d - c > b - a,
    h = Math.min(b - a, d - c) / 2,
    m = along ? (a + b) / 2 : (c + d) / 2,
    r = along
      ? [
          [m, c + h],
          [m, d - h],
        ]
      : [
          [a + h, m],
          [b - h, m],
        ],
    q = [
      [a, c],
      [b, c],
      [b, d],
      [a, d],
    ],
    at = ([x, z], up) => [x, up, z],
    [s, e] = r.map((p) => at(p, y + rise)),
    [p0, p1, p2, p3] = q.map((p) => at(p, y)),
    faces = along
      ? [
          [p0, p1, s],
          [p1, p2, e, s],
          [p2, p3, e],
          [p3, p0, s, e],
        ]
      : [
          [p0, p1, e, s],
          [p1, p2, e],
          [p2, p3, s, e],
          [p3, p0, s],
        ];
  for (const f of faces) face(out, 'tile', f, tile, [0, 1, 0]);
  face(out, 'wall', [p0, p1, p2, p3], deep, [0, -1, 0]);
}
/** Mapped outer edges: party walls without openings that the photographs show. */
const EAST_BACK = [
    [16.2, -35.05],
    [16.22, -22.68],
    [15.07, -22.6],
    [15.08, -19.24],
    [16.24, -19.32],
    [16.36, -12.84],
    [15.21, -12.76],
    [15.25, -2.68],
    [16.3, -2.52],
    [16.19, 18.12],
    [15.03, 18.2],
    [15.03, 27.71],
    [16.19, 27.63],
    [16.2, 35.05],
  ],
  WEST_BACK = [
    [-16.2, -35.05],
    [-16.3, -5.8],
    [-16.3, 6.55],
    [-16.2, 35.05],
  ];
function back(out, points, side, tops) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]],
      f = wallFrame(a, b, [side, Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? 0 : 0.0001]);
    let g = f;
    if (Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1])) {
      // Short return of a light well: it looks into the well.
      const well = Math.abs(b[0]) < Math.abs(a[0]) ? 1 : -1;
      g = wallFrame(a, b, [0, well]);
    }
    panel(out, g, 'wall', 0, g.l, FOOT, tops[i - 1] ?? tops[0], 0, deep);
  }
}
function eastTop(out, lod) {
  const ring = [[FLAT, -STREET], ...EAST_BACK, [FLAT, STREET], [INNER, WALL], [INNER, -WALL]];
  if (lod < 2)
    body(out, 'wall', rect(INNER, 16.2, -STREET, STREET), 29.4, 29.65, pale, { sides: false, bottom: false });
  else deck(out, ring, 29.65);
  const [x0, x1, z0, z1] = [6.6, 14.8, -33.4, 33.4];
  for (const [a, b, n] of [
    [[x0, z0], [x1, z0], [0, -1]],
    [[x0, z1], [x1, z1], [0, 1]],
    [[x0, z0], [x0, z1], [-1, 0]],
    [[x1, z0], [x1, z1], [1, 0]],
  ]) {
    const f = wallFrame(a, b, n),
      k = Math.floor(f.l / 3.3),
      open = Array.from({ length: k }, (_, i) => paneAt(((i + 0.5) * f.l) / k, 1.05, 30.55, 32.1));
    pierced(out, f, 0, f.l, 29.6, 32.6, lod === 0 ? [] : open, pink, Math.min(lod, 2));
  }
  hip(out, x0, x1, z0, z1, 32.6, 2.3, 0.45);
}
/** Flat roof of a wing whose outline has shallow light wells. */
function deck(out, ring, y) {
  const cut = earcut(ring.flat());
  for (let i = 0; i < cut.length; i += 3)
    face(
      out,
      'wall',
      [cut[i], cut[i + 1], cut[i + 2]].map((k) => [ring[k][0], y, ring[k][1]]),
      pale,
      [0, 1, 0],
    );
}
function westTop(out, lod) {
  const roof = (z0, z1) => {
    const e = Math.sign(z0 + z1);
    face(
      out,
      'wall',
      [
        [-16.2, WEST - 0.45, e * STREET],
        [-FLAT, WEST - 0.45, e * STREET],
        [-INNER, WEST - 0.45, e * WALL],
        [-INNER, WEST - 0.45, e < 0 ? z1 : z0],
        [-16.3, WEST - 0.45, e < 0 ? z1 : z0],
      ],
      pale,
      [0, 1, 0],
    );
  };
  roof(-STREET, -5.8);
  roof(6.55, STREET);
  // Parapet with its inner side, so that the terrace is a real one.
  if (lod > 0)
    for (const [a, b, n] of [
      [[-FLAT, -STREET + 0.3], [-16.2, -STREET + 0.3], [0, 1]],
      [[-FLAT, STREET - 0.3], [-16.2, STREET - 0.3], [0, -1]],
      [[-INNER - 0.3, -WALL], [-INNER - 0.3, -5.8], [-1, 0]],
      [[-INNER - 0.3, 6.55], [-INNER - 0.3, WALL], [-1, 0]],
      [[-15.95, -STREET], [-15.95, -5.8], [1, 0]],
      [[-15.95, 6.55], [-15.95, STREET], [1, 0]],
    ]) {
      const f = wallFrame(a, b, n);
      panel(out, f, 'wall', 0, f.l, WEST - 0.45, WEST, 0, pink);
      face(out, 'wall', [f.p(0, WEST, 0), f.p(f.l, WEST, 0), f.p(f.l, WEST, -0.3), f.p(0, WEST, -0.3)], pale, [0, 1, 0]);
    }
  // Set-back glazed floors over the northern half.
  const [x0, x1, z0, z1] = [-15.6, -5, -32.5, -5.8],
    top = 27.1;
  body(out, 'glass', rect(x0, x1, z0, z1), WEST - 0.45, top, curtain, { bottom: false });
  if (lod > 0) {
    for (const [a, b, n] of [
      [[x0, z0], [x1, z0], [0, -1]],
      [[x0, z0], [x0, z1], [-1, 0]],
      [[x1, z0], [x1, z1], [1, 0]],
    ]) {
      const f = wallFrame(a, b, n),
        k = Math.round(f.l / (lod === 1 ? 5 : 1.75));
      for (let i = 0; i <= k; i++) {
        const u = Math.min(f.l - 0.05, Math.max(0.05, (f.l * i) / k));
        panel(out, f, 'iron', u - 0.05, u + 0.05, WEST - 0.4, top, 0.05, leaf);
      }
      for (const y of [22.6, 24.1, 25.6, top - 0.12]) panel(out, f, 'iron', 0, f.l, y - 0.05, y + 0.06, 0.08, leaf);
    }
  }
  // Middle of the wing: as high as the bridge, tiled roof with its ridge across the wing.
  const [n0, n1] = [-5.8, 6.55],
    m = (n0 + n1) / 2,
    e = 27.7;
  for (const [z, d] of [
    [n0, -1],
    [n1, 1],
  ]) {
    const f = wallFrame([-16.3, z], [-INNER, z], [0, d]);
    pierced(
      out,
      f,
      0,
      f.l,
      WEST - 0.45,
      e,
      lod < 1 || d < 0 ? [] : [2.4, 5.9, 9.4].flatMap((u) => [windowAt(u, 1.15, [21.6, 23.4]), windowAt(u, 1.15, [24.9, 26.7])]),
      pink,
      lod,
    );
    face(
      out,
      'tile',
      [
        [-16.5, e - 0.15, z + d * 0.4],
        [-INNER, e - 0.15, z + d * 0.4],
        [-INNER, e + 2.8, m],
        [-16.5, e + 2.8, m],
      ],
      tile,
      [0, 1, 0],
    );
    face(
      out,
      'wall',
      [
        [-16.5, e - 0.17, z + d * 0.4],
        [-INNER, e - 0.17, z + d * 0.4],
        [-INNER, e - 0.05, z],
        [-16.5, e - 0.05, z],
      ],
      deep,
      [0, -1, 0],
    );
  }
  for (const [x, d] of [
    [-16.3, -1],
    [-INNER, 1],
  ])
    face(
      out,
      'wall',
      [
        [x, e, n0],
        [x, e, n1],
        [x, e + 2.78, m],
      ],
      pink,
      [d, 0, 0],
    );
  if (lod < 2) return;
  // Roof garden over the southern half: planters and a light pergola.
  for (let i = 0; i < 7; i++) {
    const z = 10 + i * 3.2;
    for (const x of [-15.2, -12.2])
      body(out, 'iron', rect(x - 0.05, x + 0.05, z - 0.05, z + 0.05), WEST - 0.45, 23.1, iron, { bottom: false });
    body(out, 'iron', rect(-15.4, -12, z - 0.05, z + 0.05), 23.1, 23.2, iron);
  }
  for (let i = 0; i < 4; i++)
    body(out, 'wall', rect(-7.2, -5.6, 9.5 + i * 5, 11.8 + i * 5), WEST - 0.45, WEST + 0.05, [0.1, 0.16, 0.06], {
      bottom: false,
    });
}
function build(out, lod) {
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      streetFront(out, side, end, lod);
      corner(out, side, end, lod);
    }
    passageSide(out, side, lod);
  }
  back(out, lod < 2 ? [EAST_BACK[0], EAST_BACK.at(-1)] : EAST_BACK, 1, [EAST]);
  back(out, WEST_BACK, -1, [WEST, 27.7, WEST]);
  eastTop(out, lod);
  westTop(out, lod);
  for (const end of [-1, 1]) endBridge(out, end, lod);
  middleBridge(out, lod);
}
const level = (lod, maxTriangles) =>
  outward((out) => build(out, lod), { ground: [], grade: -1.5, maxTriangles });
export const buildMaster = level(3, 64000);
export const buildStreet = level(2, 16000);
export const buildDistrict = level(1, 4000);
export const buildSkyline = level(0, 1000);
