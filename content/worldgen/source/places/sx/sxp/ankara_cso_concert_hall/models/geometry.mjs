/**
 * CSO Ada Ankara as the open photographs of March 2023 show it: a tall glass slope between two
 * triangular concrete walls, an egg-shaped hall on its north-west side and a round one on its
 * south-east side, both standing in a sunken pool, and a leaning white wedge building on each bank.
 * +Z is the entrance side to the south-west, +X the side of the round hall. Y = 0 is the deck of the
 * entrance bridge. Outlines follow OpenStreetMap ways 879793989 to 879793992, 419271054 and 419271081.
 */
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.88, metallic: 0 },
  shell: { graph: 'metal_painted', slot: 'roof', roughness: 0.5, metallic: 0.12 },
  cladding: { graph: 'metal_standing_seam', slot: 'wall', roughness: 0.62, metallic: 0.05 },
  paving: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.9, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.15 },
  grass: { localRef: 'palette:#ffffff', name: 'grass bank', slot: 'foundation', roughness: 0.96 },
  water: { localRef: 'palette:#ffffff', name: 'still pool', slot: 'window', roughness: 0.22 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'green tinted foyer glass',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.05,
  },
};
const concrete = rgb('b5b0a2'),
  pale = rgb('cfc9b8'),
  shellA = rgb('b9b8ae'),
  shellB = rgb('aeada3'),
  white = rgb('eceae5'),
  paving = rgb('cbc4b8'),
  green = rgb('7f8f55'),
  pool = rgb('6a6e4a'),
  teal = rgb('2f5f66'),
  tealB = rgb('2a5660'),
  dark = rgb('23292b'),
  steel = rgb('8b9290'),
  wood = rgb('b98a4e');

const WATER = -8.9;
const X = 22.1;
const BAND = 4.6;
const APEX = { y: 34.8, z: -27.7 };
const TOE = 47.4;
const BACK = -49.4;
const slope = (APEX.y - WATER) / (TOE - APEX.z);
/** Height of the sloping front plane at depth z. */
const front = (z) => WATER + (TOE - z) * slope;
const EGG = { x: -34.4, y: 1.1, z: -19.6, rx: 35, ry: 19.2, rz: 23.3 };
const BALL = { x: 24.3, y: -3, z: -21, r: 16.05 };
const BANK = [
  [-98, 12.2],
  [-98, 67],
  [60, 67],
  [60, 10.6],
  [51.1, 10.6],
  [51.1, -72.6],
  [-91.2, -72.6],
  [-91.2, 12.2],
];

/** Closed prism from a polygon in the (z, y) plane, between two x positions; faces keep their own slots. */
function sideways(out, points, x0, x1, paint) {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const [a, b] = points[i],
      [c, d] = points[(i + 1) % points.length];
    area += a * d - c * b;
  }
  const p = area > 0 ? points : points.slice().reverse();
  // Seen from -x with z to the right and y up, p runs counterclockwise.
  fan(
    out,
    paint.side,
    p.map(([z, y]) => [x0, y, z]),
    paint.sideColor,
  );
  fan(
    out,
    paint.side,
    p
      .slice()
      .reverse()
      .map(([z, y]) => [x1, y, z]),
    paint.sideColor,
  );
  for (let i = 0; i < p.length; i++) {
    const [z0, y0] = p[i],
      [z1, y1] = p[(i + 1) % p.length];
    quad4(
      out,
      paint.edge,
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z1],
      [x0, y1, z1],
      paint.edgeColor,
    );
  }
}
/** Flat disc on a wall at x, facing `s`; the part below the pool is cut off. */
function round(out, slot, x, s, z, y, r, color, n = 14, ry = r) {
  const cut = Math.max(-1, (WATER - y) / ry),
    from = Math.asin(cut);
  const whole = cut <= -1;
  const sweep = whole ? 2 * Math.PI : Math.PI - 2 * from;
  const p = Array.from({ length: n }, (_, i) => {
    const a = from + (sweep * i) / (whole ? n : n - 1);
    return [x, y + ry * Math.sin(a), z - s * r * Math.cos(a)];
  });
  fan(out, slot, p, color);
}

function walls(out, detail) {
  for (const s of [-1, 1]) {
    const a = s * X,
      b = s * (X - BAND);
    sideways(
      out,
      [
        [TOE, WATER - 0.5],
        [TOE, WATER],
        [APEX.z, APEX.y],
        [BACK, WATER],
        [BACK, WATER - 0.5],
      ],
      Math.min(a, b),
      Math.max(a, b),
      { side: 'concrete', sideColor: concrete, edge: 'concrete', edgeColor: pale },
    );
    if (!detail) continue;
    // Shadow gap where the wall is cut around each hall.
    const n = detail > 1 ? 40 : 20;
    const at = s * (X + 0.05);
    if (s < 0) round(out, 'glass', at, s, EGG.z, EGG.y, 22.7, dark, n, 18.9);
    else round(out, 'glass', at, s, BALL.z + 0.7, BALL.y + 0.3, 16.9, dark, n);
    if (detail < 2) continue;
    // Small round openings under the apex, and the dark louvers at the pool.
    const holes =
      s < 0
        ? Array.from({ length: 7 }, (_, i) => [-27.6 + i * 1.25, 31.3 - i * 0.72, 0.42])
        : [
            [-26.2, 30.7, 0.62],
            [-24.5, 29.8, 0.62],
          ];
    for (const [z, y, r] of holes) round(out, 'glass', at, s, z, y, r, dark, 12);
    for (let i = 0; i < 4; i++) {
      const z = 13.5 + i * 2.1;
      abox(
        out,
        'trim',
        [Math.min(at, at + s * 1), WATER - 0.2, z],
        [Math.max(at, at + s * 1), WATER + 3.7, z + 1.7],
        dark,
        { bottom: false },
      );
    }
  }
}

/** Glass slopes of the foyer, with the slot of the entrance bridge cut into the front one. */
function foyer(out, detail) {
  const x1 = X - BAND,
    drop = 0.7;
  const P = (x, z, d = drop) => [x, front(z) - d, z];
  const slot = 5.6,
    head = 24.4;
  const top = APEX.z + 0.6;
  const pane = (xa, xb, za, zb, color) =>
    quad4(out, 'glass', P(xa, za), P(xb, za), P(xb, zb), P(xa, zb), color);
  if (detail < 2) {
    pane(-x1, x1, head, top, teal);
    for (const s of [-1, 1]) pane(s < 0 ? -x1 : slot, s < 0 ? -slot : x1, TOE, head, tealB);
  } else {
    const rows = [TOE, 42.6, 37.8, 33.2, 28.8, head, 20.4, 14, 7.6, 1.2, -5.2, -11.6, -18, top];
    for (let i = 0; i + 1 < rows.length; i++) {
      const c = i % 2 ? teal : tealB;
      if (rows[i] > head) {
        pane(-x1, -slot, rows[i], rows[i + 1], c);
        pane(slot, x1, rows[i], rows[i + 1], c);
      } else pane(-x1, x1, rows[i], rows[i + 1], c);
    }
    // Mullions, and the two bright joints that cross the slope.
    const bar = (x, za, zb, w) =>
      beam(out, 'trim', P(x, za, drop - 0.06), P(x, zb, drop - 0.06), w, 0.1, rgb('3c6a6b'));
    for (let i = -5; i <= 5; i++) {
      const x = (i * 2 * x1) / 12;
      bar(x, Math.abs(x) < slot ? head : TOE, top, 0.13);
    }
    for (const z of [42.6, 37.8, 33.2, 28.8, 14, 7.6, -5.2, -11.6, -18])
      for (const [a, b] of z > head
        ? [
            [-x1, -slot],
            [slot, x1],
          ]
        : [[-x1, x1]])
        beam(out, 'trim', P(a, z, drop - 0.06), P(b, z, drop - 0.06), 0.13, 0.1, rgb('3c6a6b'));
    for (const z of [20.4, 1.2])
      beam(out, 'trim', P(-x1, z, drop - 0.12), P(x1, z, drop - 0.12), 0.34, 0.2, pale);
  }
  // Ridge and the steep rear slope, assumed glazed like the front.
  const rear = (y) => BACK + (y - WATER) / ((APEX.y - WATER) / (APEX.z - BACK));
  const R = (x, y) => [x, y, rear(y) + 0.6];
  const ridge = front(top) - drop;
  quad4(out, 'trim', P(-x1, top), P(x1, top), R(x1, ridge), R(-x1, ridge), pale);
  const levels = detail > 1 ? [ridge, 26, 18, 10, 2, WATER] : [ridge, WATER];
  for (let i = 0; i + 1 < levels.length; i++)
    quad4(
      out,
      'glass',
      R(x1, levels[i + 1]),
      R(-x1, levels[i + 1]),
      R(-x1, levels[i]),
      R(x1, levels[i]),
      i % 2 ? teal : tealB,
    );
  if (detail > 1) {
    for (const y of levels.slice(1, -1))
      beam(out, 'trim', R(-x1, y), R(x1, y), 0.3, 0.24, pale);
    for (let i = -3; i <= 3; i++)
      beam(out, 'trim', R((i * 2 * x1) / 8, WATER), R((i * 2 * x1) / 8, ridge), 0.16, 0.16, steel);
  }
  if (!detail) return;
  // Slot of the bridge: cheeks that follow the slope, lintel, back wall and doors.
  const back = 21.5;
  for (const s of [-1, 1]) {
    const a = s * slot,
      b = s * (slot + 0.55);
    const rim = [
      [TOE + 0.2, WATER - 0.3],
      [TOE + 0.2, WATER + 0.2],
      [head, front(head) + 0.25],
      [back, front(head) + 0.25],
      [back, WATER - 0.3],
    ];
    sideways(out, rim, Math.min(a, b), Math.max(a, b), {
      side: 'concrete',
      sideColor: concrete,
      edge: 'concrete',
      edgeColor: pale,
    });
  }
  const y = front(head);
  abox(out, 'concrete', [-slot - 0.5, y - 0.75, back], [slot + 0.5, y + 0.25, head + 0.3], pale);
  const F = facade([-slot, back + 0.1], [1, 0]);
  fbox(out, 'glass', F, 0, 2 * slot, WATER, y, -0.3, 0, dark);
  if (detail > 1)
    for (let i = 0; i < 6; i++)
      if (i !== 2 && i !== 3)
        fbox(out, 'paving', F, 1.4 + i * 1.5, 2.3 + i * 1.5, 0.1, y - 0.9, 0, 0.12, wood);
      else fbox(out, 'trim', F, 1.4 + i * 1.5, 2.6 + i * 1.5, 0.1, y - 0.9, 0, 0.08, steel);
}

/** Entrance bridge on splayed legs. */
function bridge(out, detail) {
  const w = 3.55,
    z0 = 21.8,
    z1 = 86;
  abox(out, 'paving', [-w, -0.55, z0], [w, 0.12, z1], paving);
  if (!detail) return;
  abox(out, 'concrete', [-w + 1.1, -1.25, z0], [w - 1.1, -0.5, 66.5], concrete);
  for (const z of [32, 39.5, 47, 54.5]) {
    const foot = z > 52 ? -6.8 : WATER - 0.3;
    for (const x of [-1.9, 1.9])
      for (const s of [-1, 1])
        if (detail > 1 || x > 0 || s > 0)
          beam(out, 'concrete', [x, foot, z + s * 0.55], [x, -0.9, z + s * 1.7], 0.75, 0.6, concrete);
  }
  for (const s of [-1, 1]) {
    const x = s * (w - 0.08);
    if (detail < 2) {
      abox(out, 'trim', [x - 0.04, 0.12, z0 + 3], [x + 0.04, 1.2, z1], steel, { bottom: false });
      continue;
    }
    abox(out, 'trim', [x - 0.05, 1.12, z0 + 3], [x + 0.05, 1.24, z1], steel);
    abox(out, 'trim', [x - 0.015, 0.35, z0 + 3], [x + 0.015, 1, z1], rgb('a9bab6'));
    for (let z = 25; z < 86; z += 2.55)
      abox(out, 'trim', [x - 0.07, 0.1, z], [x + 0.07, 1.14, z + 0.22], steel, { bottom: false });
  }
}

/**
 * Half-hidden shell of revolution in metal scales: rows of triangles in two close grays, each row
 * turned by half a panel. `keep(x)` drops the part inside the foyer.
 */
function shell(out, C, [rx, ry, rz], from, to, n, rows, keep) {
  const t0 = Math.asin(Math.max(-1, (from - C.y) / ry)),
    t1 = Math.asin(Math.min(1, (to - C.y) / ry));
  const at = (j, i) => {
    const t = t0 + ((t1 - t0) * j) / rows,
      a = (2 * Math.PI * (i + (j % 2) / 2)) / n;
    return [
      C.x + rx * Math.cos(t) * Math.cos(a),
      C.y + ry * Math.sin(t),
      C.z + rz * Math.cos(t) * Math.sin(a),
    ];
  };
  const put = (a, b, c, color) => {
    if ([a, b, c].some(keep)) tri(out, 'shell', a, b, c, color);
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const s = j % 2;
      put(at(j, i + 1), at(j, i), at(j + 1, i + (s ? 1 : 0)), shellA);
      // The last row closes at the pole with single triangles.
      if (j + 1 < rows || to < C.y + ry - 0.01)
        put(at(j + 1, i + (s ? 1 : 0)), at(j + 1, i + 1 + (s ? 1 : 0)), at(j, i + 1), shellB);
    }
}
/** Round window lying on a shell: rim and dark pane, turned to the outside. */
function porthole(out, C, [rx, ry, rz], degrees, y, r, detail) {
  const a = (degrees * Math.PI) / 180,
    c = Math.sqrt(1 - ((y - C.y) / ry) ** 2);
  const p = [C.x + rx * c * Math.cos(a), y, C.z + rz * c * Math.sin(a)];
  let normal = [(p[0] - C.x) / rx ** 2, (p[1] - C.y) / ry ** 2, (p[2] - C.z) / rz ** 2];
  const l = Math.hypot(...normal);
  normal = normal.map((v) => v / l);
  const h = Math.hypot(normal[0], normal[2]);
  const u = [normal[2] / h, 0, -normal[0] / h];
  const v = [normal[1] * u[2], normal[2] * u[0] - normal[0] * u[2], -normal[1] * u[0]];
  const n = detail > 1 ? 16 : 8;
  const ring = (radius, lift) =>
    Array.from({ length: n }, (_, i) => {
      const t = (2 * Math.PI * i) / n;
      return p.map(
        (q, k) => q + normal[k] * lift + radius * (Math.cos(t) * u[k] + Math.sin(t) * v[k]),
      );
    });
  // A short drum bridges the curve of the shell behind the flat pane.
  const lift = (r * r) / (2 * Math.min(rx, ry, rz)) + 0.1;
  fan(out, 'glass', ring(r * 0.86, lift + 0.02), dark);
  if (detail < 2) return;
  const outer = ring(r, lift),
    foot = ring(r, -0.25),
    inner = ring(r * 0.86, lift);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, 'trim', foot[i], foot[j], outer[j], outer[i], steel);
    quad4(out, 'trim', outer[i], outer[j], inner[j], inner[i], steel);
  }
}

function halls(out, detail) {
  const n = [14, 28, 56][detail],
    rows = [4, 8, 17][detail];
  const egg = [EGG.rx, EGG.ry, EGG.rz],
    ball = [BALL.r, BALL.r, BALL.r];
  shell(out, EGG, egg, WATER - 0.4, EGG.y + EGG.ry, n, rows, (p) => p[0] < -X + 1);
  // The round hall is split by a gallery that runs around it.
  const inside = (p) => p[0] > X - 1;
  const lo = 4,
    hi = 5.4;
  if (!detail) {
    shell(out, BALL, ball, WATER - 0.4, BALL.y + BALL.r, 12, 4, inside);
    return;
  }
  const m = detail > 1 ? 40 : 20;
  shell(out, BALL, ball, WATER - 0.4, lo, m, detail > 1 ? 8 : 4, inside);
  shell(out, BALL, ball, hi, BALL.y + BALL.r, m, detail > 1 ? 6 : 3, inside);
  const ringAt = (y, inset) =>
    Array.from({ length: m }, (_, i) => {
      const a = (2 * Math.PI * i) / m,
        r = Math.sqrt(BALL.r ** 2 - (y - BALL.y) ** 2) - inset;
      return [BALL.x + r * Math.cos(a), y, BALL.z + r * Math.sin(a)];
    });
  const band = (a, b, slot, color) => {
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m;
      if (![a[i], a[j]].some(inside)) continue;
      quad4(out, slot, a[j], a[i], b[i], b[j], color);
    }
  };
  const l0 = ringAt(lo, 0),
    l1 = ringAt(lo, 1.1),
    h1 = ringAt(hi, 0.75),
    h0 = ringAt(hi, 0);
  band(l0, l1, 'trim', steel);
  band(l1, h1, 'glass', dark);
  band(h1, h0, 'trim', steel);
  // Portholes. The rows seen in the photographs are repeated on the far sides.
  for (const s of [-1, 1]) {
    for (const x of [-61.6, -56.7, -51.4, -45.8, -39.8, -33.6, -27.6]) {
      const c = Math.sqrt(1 - ((-7.3 - EGG.y) / EGG.ry) ** 2);
      const a = (Math.acos((x - EGG.x) / (EGG.rx * c)) * 180) / Math.PI;
      porthole(out, EGG, egg, s * a, -7.1, 1.1, detail);
    }
    for (const x of [-62.6, -57.4, -52.1, -46.5]) {
      const c = Math.sqrt(1 - ((2.9 - EGG.y) / EGG.ry) ** 2);
      const a = (Math.acos((x - EGG.x) / (EGG.rx * c)) * 180) / Math.PI;
      porthole(out, EGG, egg, s * a, 2.9, 1.1, detail);
    }
  }
  for (const y of [0.9, -3.1, -6.8])
    for (let a = -92; a <= 95; a += 15.5) porthole(out, BALL, ball, a, y, 0.62, detail);
}

/** White wedge building: a leaning slab whose paved roof rises from the ground to the pool side. */
function wedge(out, s, xEdge, xTip, z0, z1, detail) {
  // Section in (distance from the pool edge into the bank, height).
  const T = [-1.2, 9.4],
    L = [-4.3, -3.5],
    tip = [xTip - xEdge, 0.1];
  const incline = (tip[1] - T[1]) / (tip[0] - T[0]);
  const N = [1.5, L[1] + 5.8 * incline];
  const x = (d) => s * (xEdge + d);
  const V = ([d, y], z) => [x(d), y, z];
  // End walls, seen from the ends: white cladding with round windows.
  const outline = [T, L, N, [tip[0], tip[1] - 3.6], tip];
  for (const [z, k] of [
    [z1, 1],
    [z0, -1],
  ]) {
    const p = outline.map((q) => V(q, z));
    fan(out, 'cladding', s * k > 0 ? p : p.slice().reverse(), white);
  }
  const strip = (a, b, slot, color, za = z0, zb = z1) => {
    const p = [V(a, zb), V(a, za), V(b, za), V(b, zb)];
    quad4(out, slot, ...(s > 0 ? p : p.slice().reverse()), color);
  };
  strip(T, L, 'cladding', white);
  strip(L, N, 'cladding', white);
  // Low outer edge, which reaches the falling ground, and the underside behind it.
  const low = [tip[0], tip[1] - 3.6];
  strip(N, low, 'cladding', white);
  strip(low, tip, 'cladding', white);
  if (detail < 2) strip(tip, T, 'paving', paving);
  else {
    // Paved roof with six sunken light courts and a skylight strip near the high edge.
    const h = (d) => T[1] + (d - T[0]) * incline;
    const d0 = tip[0] - 9.5,
      d1 = tip[0] - 2.6;
    const courts = [
      [6, 6.2],
      [15.5, 6.2],
      [25.5, 10],
      [39, 6.2],
      [50, 6.2],
      [60.5, 6.2],
      [71, 6.2],
    ].map(([a, w]) => [z1 - a - w, z1 - a]);
    const cell = (da, db, za, zb) => strip([db, h(db)], [da, h(da)], 'paving', paving, za, zb);
    cell(T[0], d0, z0, z1);
    cell(d1, tip[0], z0, z1);
    let from = z1;
    for (const [a, b] of courts) {
      cell(d0, d1, b, from);
      from = a;
      const floor = h(d1);
      const q = (d, y, z) => [x(d), y, z];
      const wall = (pts, slot, color) =>
        quad4(out, slot, ...(s > 0 ? pts : pts.slice().reverse()), color);
      wall([q(d0, floor, b), q(d1, floor, b), q(d1, floor, a), q(d0, floor, a)], 'paving', paving);
      wall([q(d0, floor, b), q(d0, floor, a), q(d0, h(d0), a), q(d0, h(d0), b)], 'glass', dark);
      for (const [z, k] of [
        [a, 1],
        [b, -1],
      ]) {
        const t = [q(d0, floor, z), q(d1, floor, z), q(d0, h(d0), z)];
        tri(out, 'cladding', ...(s * k > 0 ? t : t.slice().reverse()), white);
      }
    }
    cell(d0, d1, z0, from);
    for (let i = 0; i < 9; i++) {
      const zb = z1 - 14 - i * 5.4,
        lift = 0.06;
      strip([6.2, h(6.2) + lift], [4.4, h(4.4) + lift], 'glass', tealB, zb - 4.4, zb);
    }
  }
  // Dark undercroft below the leaning slab.
  quad4(
    out,
    'concrete',
    ...(s > 0
      ? [
          [x(0), WATER, z1],
          [x(0), WATER, z0],
          [x(0), -4, z0],
          [x(0), -4, z1],
        ]
      : [
          [x(0), WATER, z0],
          [x(0), WATER, z1],
          [x(0), -4, z1],
          [x(0), -4, z0],
        ]),
    rgb('77756d'),
  );
  if (!detail) return;
  // Two rows of ribbon windows on the pool side.
  const face = (t) => [T[0] + (L[0] - T[0]) * t, T[1] + (L[1] - T[1]) * t];
  const proud = 0.06;
  const push = ([d, y]) => [d - proud * 0.97, y + proud * 0.24];
  const length = z1 - z0;
  for (const [t0, t1, first] of [
    [0.27, 0.42, 1.2],
    [0.62, 0.77, 3],
  ])
    for (let z = z1 - first, i = 0; z - 4 > z0; i++) {
      const w = Math.min(i % 3 ? 11.5 : 5.2, z - z0 - 0.8);
      strip(push(face(t0)), push(face(t1)), 'glass', dark, z - w, z);
      z -= w + (length > 80 ? 1.7 : 1.4);
    }
  // Round windows in both end walls.
  const discs = [
    [5.7, 5.9, 1.15],
    [8.6, 2.9, 1.2],
    [4.3, 0.3, 1.15],
    [3.7, 3.4, 0.65],
    [7.3, 0.4, 0.68],
    [13.3, 2.8, 0.65],
  ];
  const n = detail > 1 ? 18 : 10;
  for (const [z, k] of [
    [z1, 1],
    [z0, -1],
  ])
    for (const [d, y, r] of discs) {
      const p = Array.from({ length: n }, (_, i) => {
        const a = (2 * Math.PI * i) / n;
        return [x(d) + k * r * Math.cos(a), y + r * Math.sin(a), z + k * 0.05];
      });
      fan(out, 'glass', p, dark);
    }
  if (detail > 1)
    for (let i = 0; i < 12; i++) {
      const z = z1 - 4 - i * ((length - 8) / 11);
      abox(
        out,
        'concrete',
        [x(-2.6) - 0.3, WATER, z - 0.3],
        [x(-2.6) + 0.3, -3.9, z + 0.3],
        concrete,
        { bottom: false },
      );
    }
}

/** Ground of the map along the edge of the basin, as [x, z, height above the bridge deck]. */
const FRONT = [
  [-98, 67, -0.05],
  [-60, 67, -0.9],
  [-30, 67, -0.9],
  [0, 67, -0.9],
  [30, 67, -0.55],
  [60, 67, -0.05],
];
const EAST = [
  [60, 67, -0.05],
  [60, 48, -1],
  [60, 30, -1.7],
  [60, 10.6, -2.1],
];
const WEST = [
  [-98, 12.2, -1.2],
  [-98, 30, -1],
  [-98, 48, -0.7],
  [-98, 67, -0.05],
];
const REAR = [
  [-91.2, -72.6, -2.1],
  [-60, -72.6, -2.7],
  [0, -72.6, -3],
  [30, -72.6, -3.5],
  [51.1, -72.6, -3.6],
];

/** Sunken basin: pool, grass banks beside the entrance and a wall at the back. */
function basin(out, detail) {
  const x0 = -93,
    x1 = 50.4,
    zf = 57.5;
  quad4(
    out,
    'water',
    [-91.2, WATER, zf],
    [51.1, WATER, zf],
    [51.1, WATER, -72.6],
    [-91.2, WATER, -72.6],
    pool,
  );
  const over = 0.05;
  const bank = (line, foot) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      quad4(
        out,
        'grass',
        foot(a),
        foot(b),
        [b[0], b[2] + over, b[1]],
        [a[0], a[2] + over, a[1]],
        green,
      );
      if (!detail) continue;
      beam(
        out,
        'paving',
        [a[0], a[2] - 0.35, a[1]],
        [b[0], b[2] - 0.35, b[1]],
        0.6,
        1.1,
        paving,
      );
    }
  };
  bank(FRONT, ([x]) => [x0 + ((x + 98) / 158) * (x1 - x0), WATER, zf]);
  bank(EAST, ([, z]) => [x1, WATER, 10.6 + ((z - 10.6) / 56.4) * (zf - 10.6)]);
  bank(WEST, ([, z]) => [x0, WATER, 12.2 + ((z - 12.2) / 54.8) * (zf - 12.2)]);
  // Closing walls under the ends of the wedges.
  tri(
    out,
    'concrete',
    [x1, WATER, 10.6],
    [60, WATER, 10.6],
    [60, EAST[3][2], 10.6],
    concrete,
  );
  tri(
    out,
    'concrete',
    [-98, WATER, 12.2],
    [x0, WATER, 12.2],
    [-98, WEST[0][2], 12.2],
    concrete,
  );
  // Wall at the north-east end, with a coping just over the ground.
  for (let i = 0; i + 1 < REAR.length; i++) {
    const [a, b] = [REAR[i], REAR[i + 1]];
    quad4(
      out,
      'concrete',
      [a[0], WATER, a[1]],
      [b[0], WATER, b[1]],
      [b[0], b[2] + 0.2, b[1]],
      [a[0], a[2] + 0.2, a[1]],
      concrete,
    );
    if (detail)
      beam(
        out,
        'concrete',
        [a[0], a[2] - 0.1, a[1] - 0.25],
        [b[0], b[2] - 0.1, b[1] - 0.25],
        0.5,
        0.9,
        pale,
      );
  }
  if (!detail) return;
  // Narrow walk along the water.
  abox(out, 'paving', [-91, WATER - 0.3, 56], [50.4, WATER + 0.25, 57.6], paving);
  // Rear bridge, mapped as way 1272362463, level with the ground at its far end.
  const rear = [
    [-9.6, -47],
    [15.9, -47],
    [16.1, -73],
    [-9.8, -73],
  ];
  const slab = (y) => rear.map(([a, z]) => [a, y, z]);
  loft(out, 'paving', [slab(-3.7), slab(-2.75)], paving);
}

/** Flue mast beside the round hall, and the glazed lift with its bridge beside the egg. */
function extras(out, detail) {
  if (!detail) return;
  const cx = 24.8,
    cz = -39.5,
    top = 30.2;
  const legs = [
    [-0.85, -0.7],
    [0.85, -0.7],
    [0, 0.85],
  ];
  for (const [a, b] of legs)
    beam(out, 'trim', [cx + a, WATER, cz + b], [cx + a, top, cz + b], 0.62, 0.62, steel);
  if (detail > 1)
    for (let i = 0, y = 0; y < top - 3; i++, y += 3.4)
      for (let k = 0; k < 3; k++) {
        const [a, b] = legs[k],
          [c, d] = legs[(k + 1) % 3];
        const up = (i + k) % 2 ? [y, y + 3.4] : [y + 3.4, y];
        beam(out, 'trim', [cx + a, up[0], cz + b], [cx + c, up[1], cz + d], 0.16, 0.16, steel);
      }
  const box = (x0, x1, y0, y1, z0, z1) => {
    abox(out, 'glass', [x0, y0, z0], [x1, y1, z1], rgb('6f8a86'), { bottom: y0 > -8 });
    if (detail < 2) return;
    for (const x of [x0, x1])
      for (const z of [z0, z1])
        abox(out, 'trim', [x - 0.12, y0, z - 0.12], [x + 0.12, y1 + 0.1, z + 0.12], steel);
    for (const y of [y0 + 0.1, (y0 + y1) / 2, y1])
      for (const z of [z0, z1])
        abox(out, 'trim', [x0, y - 0.1, z - 0.14], [x1, y + 0.1, z + 0.14], steel);
  };
  box(-75, -71.2, WATER, 4.4, -22.6, -18.4);
  box(-90, -75, 0, 3, -22.4, -18.6);
}

function campus(out, detail) {
  walls(out, detail);
  foyer(out, detail);
  bridge(out, detail);
  halls(out, detail);
  wedge(out, 1, 51.1, 84.5, -77.9, 10.6, detail);
  wedge(out, -1, 91.2, 124.6, -76.2, 12.2, detail);
  basin(out, detail);
  extras(out, detail);
}
export const GROUND_OPENING = BANK;
const OVER = ['water', 'grass', 'concrete', 'shell', 'cladding', 'paving', 'trim', 'glass'];
const level = (detail, maxTriangles) =>
  layered(outward((out) => campus(out, detail), { grade: WATER - 0.5, maxTriangles }), {
    over: OVER,
    grade: WATER - 0.5,
  });
export const buildCloseup = level(2, 64000);
export const buildStreet = level(2, 16000);
export const buildDistrict = level(1, 4000);
export const buildSkyline = level(0, 1000);
