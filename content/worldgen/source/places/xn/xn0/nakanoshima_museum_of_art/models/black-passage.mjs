/**
 * Endo's black gallery box above a glass storey, on a planted podium with the corner stair.
 *
 * Model frame: metres, +Y up, +X east-northeast along the mapped edge, +Z south-southeast. Y 0 is the
 * street. Published: a 63 m square box 26.4 m high, eaves at 34.3 m, top at 36.9 m. The podium plan is
 * the mapped building outline; windows, storey heights and stair widths come from cameras fitted to
 * three open photographs (reference-rights/open-review.md). The west face is not in any of them.
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cladding: { graph: 'metal_painted', slot: 'wall', metallic: 0.16, roughness: 0.85 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.27, roughness: 0.6 },
  floor: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.9 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'deep passage glass',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.23,
  },
  garden: {
    localRef: 'palette:#ffffff',
    name: 'museum planting',
    slot: 'roof',
    metallic: 0,
    roughness: 0.99,
  },
};
const black = [0.036, 0.041, 0.047],
  rail = [0.3, 0.31, 0.3],
  shadow = [0.05, 0.056, 0.06];
const glass = [0.2, 0.33, 0.39],
  dark = [0.055, 0.075, 0.085],
  core = [0.5, 0.49, 0.45];
const paving = [0.36, 0.35, 0.33],
  stone = [0.17, 0.158, 0.155],
  concrete = [0.38, 0.37, 0.34],
  band = [0.33, 0.295, 0.255],
  soffit = [0.55, 0.54, 0.5],
  leaf = [0.105, 0.155, 0.06];
const tint = (c, v) => c.map((x) => x * v);

// Levels: street 0, deck, box underside, roof (eaves) and parapet top.
const DECK = 6.2,
  SOFFIT = 10.5,
  ROOF = 34.3,
  TOP = 36.9,
  FOOT = -3.6;
// The box stands 0.3 m east and 2.7 m north of the mapped centre, from two photographs.
const BX = 0.3,
  BZ = -2.7,
  HALF = 31.5;
const W = BX - HALF,
  E = BX + HALF,
  N = BZ - HALF,
  S = BZ + HALF;

function panel(out, key, points, direction, c) {
  const n = normalFor(...points.slice(0, 3));
  const p =
    n.reduce((sum, x, i) => sum + x * direction[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), c);
}
const deckAt = (out, key, x0, z0, x1, z1, y, c, up = 1) =>
  panel(
    out,
    key,
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    [0, up, 0],
    c,
  );
/** An upright wall over a plan line, facing `dir`; `lean` moves its foot along `dir`. */
const upright = (out, key, [x0, z0], [x1, z1], y0, y1, dir, c, lean = 0) =>
  panel(
    out,
    key,
    [
      [x0 + dir[0] * lean, y0, z0 + dir[2] * lean],
      [x1 + dir[0] * lean, y0, z1 + dir[2] * lean],
      [x1, y1, z1],
      [x0, y1, z0],
    ],
    dir,
    c,
  );
/** Convex plan prism without a bottom. */
function prism(out, key, ring, y0, y1, c, top = key, topColor = c) {
  const mid = [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / ring.length);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    upright(out, key, a, b, y0, y1, [(a[0] + b[0]) / 2 - mid[0], 0, (a[1] + b[1]) / 2 - mid[1]], c);
  });
  for (let i = 1; i + 1 < ring.length; i += 2) {
    const last = ring[(i + 2) % ring.length];
    const points = [ring[0], ring[i], ring[i + 1], last].map(([x, z]) => [x, y1, z]);
    if (last === ring[0]) {
      const n = normalFor(...points.slice(0, 3));
      const p = n[1] >= 0 ? points.slice(0, 3) : points.slice(0, 3).reverse();
      out.addTriangle(
        top,
        'palette:#ffffff',
        p,
        normalFor(...p),
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        topColor,
      );
    } else panel(out, top, points, [0, 1, 0], topColor);
  }
}

// `u` runs left to right as seen from outside; a hole is [u0, u1, y0, y1].
const views = [
  // South: the passage window, toward the west end.
  {
    dir: [0, 0, 1],
    point: (u, y, d) => [BX + u, y, S - d],
    holes: [[-12.6, -2.1, 25.2, 35.4]],
  },
  // North: the other end of the same passage.
  {
    dir: [0, 0, -1],
    point: (u, y, d) => [BX - u, y, N + d],
    holes: [[2.1, 12.6, 25.2, 35.4]],
  },
  // East: the L, a tall bar with a short foot to the north.
  {
    dir: [1, 0, 0],
    point: (u, y, d) => [E - d, y, BZ - u],
    holes: [
      [-9.0, -4.6, 19.0, 36.1],
      [-4.6, 2.5, 19.0, 23.1],
    ],
  },
  // West: no open photograph. The passage opens on all four sides, so one plain window is kept.
  { dir: [-1, 0, 0], point: (u, y, d) => [W + d, y, BZ + u], holes: [[-2.5, 9.0, 19.0, 26.4]] },
];
function breaks(lo, hi, count, exact) {
  const near = (v) => exact.some((e) => Math.abs(e - v) < 0.45);
  return [
    lo,
    ...Array.from({ length: count - 1 }, (_, i) => lo + ((hi - lo) * (i + 1)) / count).filter(
      (v) => !near(v),
    ),
    ...new Set(exact),
    hi,
  ].sort((a, b) => a - b);
}
function wall(out, { dir, point, holes }, columns, rows, detail) {
  const us = breaks(
    -HALF,
    HALF,
    columns,
    holes.flatMap(([a, b]) => [a, b]),
  );
  const ys = breaks(
    SOFFIT,
    TOP,
    rows,
    holes.flatMap(([, , a, b]) => [a, b]),
  );
  const open = (u, y) => holes.some(([a, b, c, d]) => u > a && u < b && y > c && y < d);
  const along = point(1, 0, 0).map((v, i) => v - point(0, 0, 0)[i]);
  const depth = 1.1;
  for (let j = 0; j + 1 < ys.length; j++)
    for (let i = 0; i + 1 < us.length; i++) {
      const [u0, u1, y0, y1] = [us[i], us[i + 1], ys[j], ys[j + 1]];
      const m = (u0 + u1) / 2,
        n = (y0 + y1) / 2;
      const hole = open(m, n),
        d = hole ? depth : 0;
      panel(
        out,
        hole ? 'glass' : 'cladding',
        [point(u0, y0, d), point(u1, y0, d), point(u1, y1, d), point(u0, y1, d)],
        dir,
        hole
          ? tint(glass, 0.9 + 0.07 * ((i + 2 * j) % 4))
          : tint(black, 0.88 + 0.06 * ((i * 3 + j * 7 + ((i * j) % 3)) % 5)),
      );
      if (!hole) continue;
      const reveal = (a, b, facing) =>
        panel(
          out,
          'frame',
          [point(...a, 0), point(...b, 0), point(...b, d), point(...a, d)],
          facing,
          shadow,
        );
      if (!open(u0 - 0.02, n)) reveal([u0, y0], [u0, y1], along);
      if (!open(u1 + 0.02, n)) reveal([u1, y0], [u1, y1], tint(along, -1));
      if (!open(m, y0 - 0.02)) reveal([u0, y0], [u1, y0], [0, 1, 0]);
      if (!open(m, y1 + 0.02)) reveal([u0, y1], [u1, y1], [0, -1, 0]);
      if (detail && open(u1 + 0.02, n))
        panel(
          out,
          'frame',
          [
            point(u1 - 0.05, y0, d - 0.05),
            point(u1 + 0.05, y0, d - 0.05),
            point(u1 + 0.05, y1, d - 0.05),
            point(u1 - 0.05, y1, d - 0.05),
          ],
          dir,
          tint(rail, 0.6),
        );
    }
}
function boxTop(out) {
  deckAt(out, 'frame', W, N, E, S, SOFFIT, soffit, -1);
  // Thicker than the window recesses, which rise above the roof behind it.
  const t = 1.4;
  const inner = [W + t, N + t, E - t, S - t];
  const [x0, z0, x1, z1] = inner;
  deckAt(out, 'roof', x0, z0, x1, z1, ROOF, tint(black, 2.4));
  for (const r of [
    [W, N, E, z0],
    [W, z1, E, S],
    [W, z0, x0, z1],
    [x1, z0, E, z1],
  ])
    deckAt(out, 'cladding', ...r, TOP, black);
  upright(out, 'cladding', [x0, z0], [x1, z0], ROOF, TOP, [0, 0, 1], black);
  upright(out, 'cladding', [x0, z1], [x1, z1], ROOF, TOP, [0, 0, -1], black);
  upright(out, 'cladding', [x0, z0], [x0, z1], ROOF, TOP, [1, 0, 0], black);
  upright(out, 'cladding', [x1, z0], [x1, z1], ROOF, TOP, [-1, 0, 0], black);
  // The atrium is lit from above; the plan of its roof light is assumed over the passage.
  box(out, 'glass', [-12.3, ROOF - 0.1, -16], [-1.8, ROOF + 0.9, 12], tint(glass, 1.2));
}
/** The set-back glass storey between the deck and the box. */
function glassStorey(out, mode) {
  const back = 3.5;
  const sides = [
    [[0, 0, 1], (u) => [BX + u, S - back]],
    [[0, 0, -1], (u) => [BX - u, N + back]],
    [[1, 0, 0], (u) => [E - back, BZ - u]],
    [[-1, 0, 0], (u) => [W + back, BZ + u]],
  ];
  const half = HALF - back;
  const bays = [1, 8, 32][mode];
  for (const [dir, at] of sides)
    for (let i = 0; i < bays; i++) {
      const u0 = -half + (2 * half * i) / bays,
        u1 = -half + (2 * half * (i + 1)) / bays;
      // Pale core walls stand behind the glass at intervals.
      const pale = mode === 2 ? i % 8 === 3 || i % 8 === 4 : mode === 1 && i % 2 === 1;
      upright(
        out,
        'glass',
        at(u0),
        at(u1),
        DECK,
        SOFFIT,
        dir,
        pale ? tint(core, mode === 2 ? 0.62 : 0.36) : tint(dark, 1 + 0.25 * (i % 3)),
      );
      if (mode === 2 && i) {
        const [a, b] = [at(u0 - 0.04), at(u0 + 0.04)].map(([x, z]) => [
          x + dir[0] * 0.05,
          z + dir[2] * 0.05,
        ]);
        upright(out, 'frame', a, b, DECK, SOFFIT, dir, rail);
      }
    }
}
// The mapped outline: x -39.2 to 34.7, z -33.7 to 38.4, notched at the north-west and at the stair.
const shopX = 32.3,
  BAND = 4.0;
function podium(out, mode) {
  deckAt(out, 'floor', -38.9, -29.7, -32.8, 27.5, DECK, paving);
  deckAt(out, 'floor', -32.8, -33.7, 34.7, 27.5, DECK, paving);
  deckAt(out, 'floor', -38.9, 27.5, 27, 38.4, DECK, paving);
  // Walls to the ground. The street front on the east stands back under the deck edge.
  const wallColor = tint(concrete, 0.8);
  upright(out, 'floor', [-38.9, 38.4], [27, 38.4], FOOT, BAND, [0, 0, 1], wallColor);
  upright(out, 'floor', [27, 27.5], [27, 38.4], FOOT, DECK, [1, 0, 0], wallColor);
  upright(out, 'floor', [27, 27.5], [shopX, 27.5], FOOT, BAND, [0, 0, 1], wallColor);
  upright(out, 'floor', [-38.9, -29.7], [-38.9, 38.4], FOOT, BAND, [-1, 0, 0], wallColor);
  upright(out, 'floor', [-38.9, -29.7], [-32.8, -29.7], FOOT, BAND, [0, 0, -1], wallColor);
  upright(out, 'floor', [-32.8, -33.7], [-32.8, -29.7], FOOT, BAND, [-1, 0, 0], wallColor);
  upright(out, 'floor', [-32.8, -33.7], [shopX, -33.7], FOOT, DECK, [0, 0, -1], wallColor);
  // The street-side deck edge ends open to the north, past the wall.
  panel(
    out,
    'frame',
    [
      [shopX, BAND, -33.7],
      [34.3, BAND, -33.7],
      [34.7, DECK, -33.7],
      [shopX, DECK, -33.7],
    ],
    [0, 0, -1],
    band,
  );
  upright(out, 'floor', [shopX, -33.7], [shopX, 27.5], FOOT, BAND, [1, 0, 0], tint(black, 1.3));
  deckAt(out, 'floor', shopX, -33.7, 34.3, 27.5, BAND, concrete, -1);
  // Metal deck edge, leaning out to the top on the street side.
  upright(out, 'frame', [34.7, -33.7], [34.7, 27.5], BAND, DECK, [1, 0, 0], band, -0.4);
  panel(
    out,
    'frame',
    [
      [27, BAND, 27.5],
      [34.3, BAND, 27.5],
      [34.7, DECK, 27.5],
      [27, DECK, 27.5],
    ],
    [0, 0, 1],
    band,
  );
  upright(out, 'frame', [-38.9, 38.4], [27, 38.4], BAND, DECK, [0, 0, 1], band);
  upright(out, 'frame', [-38.9, -29.7], [-38.9, 38.4], BAND, DECK, [-1, 0, 0], band);
  upright(out, 'frame', [-38.9, -29.7], [-32.8, -29.7], BAND, DECK, [0, 0, -1], band);
  upright(out, 'frame', [-32.8, -33.7], [-32.8, -29.7], BAND, DECK, [-1, 0, 0], band);
  // The mapped upper walk along the north edge, open below, with its short link toward the lawn.
  walk(out, -33.6, -35.9, 34.7, -33.7);
  // Street-level openings.
  const bays = [1, 6, 18][mode];
  for (let i = 0; i < bays; i++) {
    const z0 = -31.6 + (57 * i) / bays,
      z1 = z0 + 57 / bays - [1, 0.9, 0.55][mode];
    upright(
      out,
      'glass',
      [shopX + 0.06, z0],
      [shopX + 0.06, z1],
      0.5,
      BAND - 0.25,
      [1, 0, 0],
      tint(dark, 1.1 + 0.25 * (i % 3)),
    );
  }
  if (mode) {
    upright(out, 'glass', [8.3, 38.46], [13.7, 38.46], 0.1, 3.3, [0, 0, 1], tint(dark, 1.3));
    upright(out, 'glass', [8.8, -33.76], [14.2, -33.76], 0.1, 3.3, [0, 0, -1], tint(dark, 1.3));
  }
  // Shop terrace.
  box(out, 'floor', [shopX - 0.2, FOOT, -33.4], [35.6, 0.5, 24], tint(paving, 0.72));
  // The mapped south footbridge starts at the deck edge.
  const s0 = [-3.09, 38.4],
    s1 = [-2.77, 43.65];
  prism(
    out,
    'floor',
    [
      [s0[0] - 2.35, s0[1]],
      [s0[0] + 2.35, s0[1]],
      [s1[0] + 2.35, s1[1]],
      [s1[0] - 2.35, s1[1]],
    ],
    5.55,
    DECK,
    concrete,
    'floor',
    paving,
  );
  deckAt(out, 'floor', -5.4, 38.42, -0.5, 43.6, 5.56, concrete, -1);
}
function walk(out, x0, z0, x1, z1) {
  deckAt(out, 'floor', x0, z0, x1, z1, DECK, paving);
  deckAt(out, 'floor', x0, z0, x1, z1, 5.4, concrete, -1);
  upright(out, 'frame', [x0, z0], [x1, z0], 5.4, DECK, [0, 0, -1], band);
  upright(out, 'frame', [x0, z0], [x0, z1], 5.4, DECK, [-1, 0, 0], band);
  upright(out, 'frame', [x1, z0], [x1, z1], 5.4, DECK, [1, 0, 0], band);
}
/** Planting along the deck edge: low uneven blocks. */
function planting(out, mode) {
  const strips = [
    [[32.6, -31.5], [34.45, 26.8]],
    [[-36.5, 36.4], [-7, 38.15]],
    [[1, 36.4], [26.6, 38.15]],
  ];
  for (const [[x0, z0], [x1, z1]] of strips) {
    const alongX = x1 - x0 > z1 - z0;
    const length = alongX ? x1 - x0 : z1 - z0;
    const count = mode === 0 ? 1 : Math.round(length / (mode === 1 ? 9 : 2.4));
    for (let i = 0; i < count; i++) {
      const a = (length * i) / count,
        b = (length * (i + 1)) / count - (mode === 2 ? 0.12 : 0);
      const h = 0.4 + 0.12 * ((i * 5) % 4),
        k = mode === 2 ? 0.1 * ((i * 3) % 4) : 0;
      const lo = alongX ? [x0 + a, z0 + k] : [x0 + k, z0 + a];
      const hi = alongX ? [x0 + b, z1 - k / 2] : [x1 - k / 2, z0 + b];
      box(
        out,
        'garden',
        [lo[0], DECK - 0.1, lo[1]],
        [hi[0], DECK + h, hi[1]],
        tint(leaf, 0.8 + 0.14 * ((i * 7) % 5)),
      );
    }
  }
}
// The corner stair: from under the box corner to the mapped crossing, fanning out toward the street.
const HEAD = [29.6, 29.4],
  AXIS = [0.678, 0.735];
const stair = (s, side, extra = 0) => {
  const w = ((3.7 + 0.47 * s) / 2 + extra) * side;
  return [HEAD[0] + AXIS[0] * s + AXIS[1] * w, HEAD[1] + AXIS[1] * s - AXIS[0] * w];
};
function cornerStair(out, mode) {
  const rise = 0.155;
  const flights = [
    [0, 14],
    [5.7, 14],
    [11.9, 17],
  ];
  // The deck corner at the head of the stair.
  const [r, l] = [stair(0, 1), stair(0, -1)];
  prism(
    out,
    'floor',
    [[27.02, 27.52], [r[0], 27.52], r, l, [27.02, l[1]]],
    FOOT,
    DECK,
    stone,
    'floor',
    paving,
  );
  const joint = 0.012;
  const slab = (s0, s1, y, i) =>
    prism(
      out,
      'floor',
      [stair(s0, -1), stair(s0, 1), stair(s1, 1), stair(s1, -1)],
      FOOT,
      y,
      tint(stone, 0.92 + 0.08 * (i % 3)),
    );
  let y = DECK;
  flights.forEach(([start, count], f) => {
    const run = count * 0.3;
    const steps = [2, 7, count][mode];
    for (let i = 0; i < steps; i++) {
      const drop = (count * rise * (i + 1)) / steps;
      slab(start + (run * i) / steps + joint, start + (run * (i + 1)) / steps, y - drop, i);
    }
    y -= count * rise;
    const next = flights[f + 1]?.[0];
    // Landings carry on at the level of the last step.
    if (next) slab(start + run + joint, next, y - 0.001, 1);
  });
  // Planted beds between the stair and the deck walls.
  const bed = (points, top, i) =>
    prism(out, 'floor', points, FOOT, top, concrete, 'garden', tint(leaf, 0.85 + 0.15 * i));
  bed([[r[0] + 0.3, 27.56], [36.7, 27.56], stair(5.2, 1, 0.4), stair(0.3, 1, 0.4)], 4.6, 1);
  bed([[27.04, l[1] + 0.3], stair(0.3, -1, 0.4), stair(6.5, -1, 0.4), [27.04, 37.6]], 4.6, 2);
  bed([stair(5.3, 1, 0.4), [37.4, 29.6], stair(11, 1, 1.6), stair(11, 1, 0.4)], 2.3, 0);
  bed([stair(6.6, -1, 0.4), stair(11, -1, 0.4), stair(11, -1, 1.6), [27.6, 38.2]], 2.3, 1);
  if (mode !== 2) return;
  y = DECK;
  for (const [start, count] of flights) {
    const run = count * 0.3,
      end = y - count * rise;
    for (const side of [-1, 1]) {
      const at = (s, h) => {
        const [x, z] = stair(s, side, -0.18);
        return [x, h, z];
      };
      for (const h of [0.55, 1.0])
        beam(out, 'frame', at(start, y + h), at(start + run, end + h), 0.06, 0.06, rail);
      for (const t of [0, 0.5, 1]) {
        const p = at(start + run * t, y + (end - y) * t);
        box(
          out,
          'frame',
          [p[0] - 0.03, p[1] - 0.2, p[2] - 0.03],
          [p[0] + 0.03, p[1] + 1.02, p[2] + 0.03],
          rail,
        );
      }
    }
    y = end;
  }
}
/** Deck railings behind the planting and along the open edges. */
function railings(out) {
  for (const [a, b] of [
    [
      [32.4, -33.2],
      [32.4, 26.9],
    ],
    [
      [-38.6, 36.2],
      [-5.6, 36.2],
    ],
    [
      [-0.6, 36.2],
      [26.7, 36.2],
    ],
    [
      [-38.6, -29.4],
      [-38.6, 36.2],
    ],
    [
      [-33.3, -35.6],
      [25.2, -35.6],
    ],
    [
      [29.8, -35.6],
      [34.4, -35.6],
    ],
  ]) {
    const [x, z] = a,
      [xx, zz] = b;
    beam(out, 'frame', [x, DECK + 1.08, z], [xx, DECK + 1.08, zz], 0.06, 0.06, rail);
    beam(out, 'frame', [x, DECK + 0.6, z], [xx, DECK + 0.6, zz], 0.04, 0.04, rail);
    const posts = Math.ceil(Math.hypot(xx - x, zz - z) / 2.4);
    for (let i = 0; i <= posts; i++) {
      const px = x + ((xx - x) * i) / posts,
        pz = z + ((zz - z) * i) / posts;
      box(
        out,
        'frame',
        [px - 0.03, DECK - 0.05, pz - 0.03],
        [px + 0.03, DECK + 1.1, pz + 0.03],
        rail,
      );
    }
  }
}
function building(out, mode) {
  for (const view of views) wall(out, view, [2, 14, 42][mode], [1, 5, 9][mode], mode === 2);
  boxTop(out);
  glassStorey(out, mode);
  podium(out, mode);
  planting(out, mode);
  cornerStair(out, mode);
  if (mode === 2) railings(out);
}
export const buildSkyline = (out) => building(out, 0);
export const buildDistrict = (out) => building(out, 1);
export const buildMaster = (out) => building(out, 2);
