/**
 * Dickies Arena, drawn on the USGS lidar survey of spring 2019 and the public-domain NAIP air photos of
 * 2020 and 2022. Meters; y = 0 is the plaza, +Z the north entrance, +X the Montgomery Street side.
 *
 * An eight-sided vaulted dome with a long lantern stands on a brick drum in the middle of a wide brick
 * base. The base steps out from the four corner blocks to a curved porch on each side; two domed towers
 * flank the north porch. Plan, heights and canopies are measured. The openings of the west side are
 * measured in the oblique part of the air photo and repeated on the other sides.
 */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', metallic: 0, roughness: 0.94 },
  stone: { graph: 'concrete_plain', slot: 'trim', metallic: 0, roughness: 0.86 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  // The dome and the flat roofs are a smooth plastic membrane without visible sheets.
  roof: { localRef: 'palette:#ffffff', name: 'arena roof membrane', slot: 'roof', roughness: 0.8 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'arena glazing and grilles',
    slot: 'window',
    metallic: 0.2,
    roughness: 0.3,
  },
};
const brick = rgb('bd7c58');
const brickDark = rgb('aa6a47');
const pale = rgb('dcd5c8');
const paleShade = rgb('c4bcae');
const plinth = rgb('b9a893');
const membrane = rgb('e2e1dd');
const deck = rgb('cfcbc4');
const silver = rgb('c3c8cb');
const glass = rgb('5b6b74');
const glassDark = rgb('39454d');
const metal = rgb('8d9396');

const FOOT = -6.8;
const BASE_ROOF = 17.3;
const BAY_ROOF = 18.87;
const PARAPET = 0.45;

// ---- Plan -------------------------------------------------------------------------------------------

/** East and west outline for z from the corner to the middle: corner block, stepped wing, curved porch. */
const SIDE = [
  [47.8, 71.6],
  [47.8, 55.4],
  [49.4, 55.4],
  [51.6, 54.5],
  [53.5, 52.6],
  [54.9, 48.8],
  [55.2, 42.4],
  [56, 41.8],
  [56.2, 35.2],
  [57.3, 34.2],
  [57.6, 16.2],
  [59.3, 16.2],
  [59.95, 14.25],
  [61.5, 8.55],
  [62.35, 2.85],
];
const flipX = (ring) => ring.map(([x, z]) => [-x, z]).reverse();
const flipZ = (ring) => ring.map(([x, z]) => [x, -z]).reverse();
/** The same outline with fewer steps, for the far level. */
const SIDE_FAR = [
  [47.8, 71.6],
  [47.8, 55.4],
  [52.6, 54],
  [55, 48],
  [57.5, 33.5],
  [57.6, 16.2],
  [59.3, 16.2],
  [61.5, 8.55],
  [62.35, 2.85],
];
const TOWER_X = 23.95;
const TOWER_Z = 75.2;
const TOWER = 4.6;
const SOUTH_X = 28.9;
/** The whole base, seen from above clockwise from the north-west corner; every wall faces out. */
const baseOutline = (side) => {
  const half = [...side, ...flipZ(side)];
  return [
    ...half,
    [SOUTH_X, -71.6],
    [-SOUTH_X, -71.6],
    ...flipX(half),
    [-TOWER_X - 4.55, 71.6],
    [TOWER_X + 4.55, 71.6],
  ];
};
const northArc = (x) => 87.1 - 4.6 * (x / 20.2) ** 2;
const southArc = (x) => -87.3 + 3.6 * (x / 18.3) ** 2;
const NORTH = [
  [-20.3, 66.7],
  ...[-20.3, -17.5, -10.5, -3.5, 3.5, 10.5, 17.5, 20.3].map((x) => [x, northArc(x)]),
  [20.3, 66.7],
];
const SOUTH = [
  [SOUTH_X, -66.7],
  [SOUTH_X, -82],
  [26.4, -84.4],
  [18.3, -84.4],
  ...[18.3, 14.25, 8.55, 2.85, -2.85, -8.55, -14.25, -18.3].map((x) => [x, southArc(x)]),
  [-18.3, -84.4],
  [-26.4, -84.4],
  [-SOUTH_X, -82],
  [-SOUTH_X, -66.7],
];

/** The eight-sided outline of the dome at a distance `d` from its long axis; all sides curve alike. */
const octagon = (d) => {
  const x = Math.min(d, 0.4 * d + 6.06);
  const z = Math.min(d + 19.5, 0.428 * d + 25.28);
  return [
    [-x, d + 19.5],
    [x, d + 19.5],
    [d, z],
    [d, -z],
    [x, -d - 19.5],
    [-x, -d - 19.5],
    [-d, -z],
    [-d, z],
  ];
};
/** Measured heights over the distance from the long axis. */
const DOME = [
  [45.2, 22.9],
  [43, 24.8],
  [40, 27.05],
  [37, 29.15],
  [34, 31],
  [31, 32.65],
  [28, 34.15],
  [25, 35.4],
  [22, 36.5],
  [19, 37.5],
  [16, 38.25],
  [13, 38.9],
  [10, 39.4],
  [7, 39.8],
  [4.4, 40],
];

// ---- Walls ------------------------------------------------------------------------------------------

/** A ring drawn in by `d`, corner by corner. */
function inset(ring, d) {
  return ring.map((b, i) => {
    const a = wallFace(ring[(i + ring.length - 1) % ring.length], b).normal;
    const c = wallFace(b, ring[(i + 1) % ring.length]).normal;
    const k = Math.max(1 + a[0] * c[0] + a[1] * c[1], 0.4);
    return [b[0] - (d * (a[0] + c[0])) / k, b[1] - (d * (a[1] + c[1])) / k];
  });
}
const lift = ([x, z], y) => [x, y, z];

/** What fills an opening: colors of the reveal and the back, and the parts in front of the back. */
function fill(out, F, o, fine) {
  const { u0, u1, y0, y1, depth = 0.5, kind } = o;
  const p = (u, y, d) => F.P(u, y, d);
  const [slot, side] = ['pale', 'bay', 'grille'].includes(kind)
    ? ['stone', paleShade]
    : ['brick', brickDark];
  const D = -depth;
  quad4(out, slot, p(u0, y0, 0), p(u0, y0, D), p(u0, y1, D), p(u0, y1, 0), side);
  quad4(out, slot, p(u1, y0, D), p(u1, y0, 0), p(u1, y1, 0), p(u1, y1, D), side);
  quad4(out, slot, p(u0, y1, D), p(u1, y1, D), p(u1, y1, 0), p(u0, y1, 0), side);
  quad4(out, slot, p(u0, y0, 0), p(u1, y0, 0), p(u1, y0, D), p(u0, y0, D), side);
  if (kind === 'panel') return;
  const w = u1 - u0;
  const back = (s, a, b, color) =>
    quad4(out, s, p(u0, a, D), p(u1, a, D), p(u1, b, D), p(u0, b, D), color);
  const bars = (count, a, b, s, color, wide, deep) => {
    for (let i = 1; i <= count; i++) {
      const u = u0 + (w * i) / (count + 1);
      fbox(out, s, F, u - wide / 2, u + wide / 2, a, b, D - 0.05, D + deep, color);
    }
  };
  const relief = (a, b) => {
    back('stone', a, b, pale);
    if (!fine) return;
    const n = Math.max(2, Math.round(w / 1.05));
    bars(n - 1, a, b, 'stone', pale, 0.2, 0.28);
    for (let y = a + 1.9; y < b - 0.8; y += 1.9)
      fbox(out, 'stone', F, u0, u1, y - 0.1, y + 0.1, D - 0.05, D + 0.16, paleShade);
  };
  if (kind === 'pale') relief(y0, y1);
  if (kind === 'bay') {
    back('glass', y0, 4.02, glass);
    relief(4.02, y1);
    fbox(out, 'stone', F, u0, u1, 4, 4.3, D - 0.1, -0.35, pale, { bottom: true });
    if (fine) bars(3, y0, 4, 'glass', metal, 0.1, 0.1);
  }
  if (kind === 'door') {
    back('glass', y0, y1, glass);
    if (fine) bars(w > 3 ? 3 : 1, y0, y1, 'glass', metal, 0.1, 0.1);
  }
  if (kind === 'window') {
    back('glass', y0, y1, glass);
    if (!fine) return;
    bars(w > 3 ? 3 : 1, y0, y1, 'stone', pale, 0.12, 0.12);
    fbox(out, 'stone', F, u0 - 0.2, u1 + 0.2, y0 - 0.25, y0, -0.1, 0.14, pale, { bottom: true });
    fbox(out, 'stone', F, u0 - 0.2, u1 + 0.2, y1, y1 + 0.35, -0.1, 0.1, pale, { bottom: true });
  }
  if (kind === 'grille') {
    back('glass', y0, y1, glassDark);
    if (!fine) return;
    bars(2, y0, y1, 'glass', silver, 0.09, 0.2);
    const step = (y1 - y0) / Math.max(1, Math.round((y1 - y0) / 1.5));
    for (let y = y0 + step; y < y1 - 0.1; y += step)
      fbox(out, 'glass', F, u0, u1, y - 0.12, y + 0.12, D - 0.05, D + 0.26, silver);
  }
}

/** One wall from a to b with holes cut for its openings. */
function wall(out, slot, a, b, y0, y1, openings, color, fine) {
  const F = wallFace(a, b);
  const cuts = [0, F.length, ...openings.flatMap(({ u0, u1 }) => [u0, u1])];
  const us = [...new Set(cuts)].sort((p, q) => p - q);
  for (let i = 0; i + 1 < us.length; i++) {
    const [u, v] = [us[i], us[i + 1]];
    if (v - u < 1e-6) continue;
    const holes = openings.filter((o) => o.u0 <= u + 1e-6 && o.u1 >= v - 1e-6);
    holes.sort((p, q) => p.y0 - q.y0);
    // Pieces of different heights overlap a little, so that no light shows between them.
    const [l, m] = [Math.max(0, u - 0.012), Math.min(F.length, v + 0.012)];
    let y = y0;
    for (const { y0: from, y1: to } of [...holes, { y0: y1, y1 }]) {
      if (from - y > 1e-6)
        quad4(out, slot, F.P(l, y), F.P(m, y), F.P(m, from), F.P(l, from), color);
      y = to;
    }
  }
  for (const o of openings) fill(out, F, o, fine);
  return F;
}

/**
 * A flat-roofed part: walls with openings, a parapet with a pale coping, and the ground under it.
 * `of(i, a, b)` tells the height, the openings and extra parts of wall i, or null where it is hidden.
 */
function block(out, ring, roofY, of, level) {
  const inner = inset(ring, PARAPET);
  const walls = ring.map((a, i) => of(a, ring[(i + 1) % ring.length], i));
  ring.forEach((a, i) => {
    const it = walls[i];
    if (!it) return;
    const n = (i + 1) % ring.length;
    const b = ring[n];
    // Far off, windows are flat panes on the wall; farthest off, so are the pale bays.
    const cut = it.openings.filter(({ kind }) => level === 2 || (level && kind !== 'window'));
    const F = wall(out, 'brick', a, b, 0, it.top, cut, brick, level === 2);
    quad4(out, 'grade', F.P(0, FOOT), F.P(F.length, FOOT), F.P(F.length, 0), F.P(0, 0), plinth);
    quad4(
      out,
      'stone',
      lift(a, it.top),
      lift(b, it.top),
      lift(inner[n], it.top),
      lift(inner[i], it.top),
      pale,
    );
    quad4(
      out,
      'brick',
      lift(inner[n], roofY),
      lift(inner[i], roofY),
      lift(inner[i], it.top),
      lift(inner[n], it.top),
      brickDark,
    );
    // Where the next wall is lower or higher, the parapet shows its end.
    const next = walls[n];
    if (next && Math.abs(next.top - it.top) > 1e-6) {
      const [lo, hi] = [Math.min(next.top, it.top), Math.max(next.top, it.top)];
      const [p, q] = next.top < it.top ? [b, inner[n]] : [inner[n], b];
      quad4(out, 'brick', lift(p, lo), lift(q, lo), lift(q, hi), lift(p, hi), brick);
    }
    if (level) it.extra?.(F);
    for (const { u0, u1, y0, y1, kind } of it.openings) {
      const pane = level === 1 && kind === 'window';
      const bay = !level && (kind === 'bay' || (kind === 'pale' && y1 - y0 > 5));
      if (!pane && !bay) continue;
      const [y, d] = [bay ? Math.max(y0, 4.3) : y0, 0.06];
      const corners = [F.P(u0, y, d), F.P(u1, y, d), F.P(u1, y1, d), F.P(u0, y1, d)];
      quad4(out, bay ? 'stone' : 'glass', ...corners, bay ? pale : glass);
    }
  });
  return inner;
}
/** Flat roof between an outer ring and, where given, a hole. */
function flat(out, outer, y, hole) {
  const points = hole ? [...outer, ...hole] : outer;
  const index = earcut(points.flat(), hole ? [outer.length] : undefined);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => points[index[i + k]]);
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const corners = turn > 0 ? [a, c, b] : [a, b, c];
    tri(out, 'roof', ...corners.map((p) => lift(p, y)), deck);
  }
}

// ---- Openings ---------------------------------------------------------------------------------------

const slot = (u, width, y0, y1, kind, depth) => ({
  u0: u - width / 2,
  u1: u + width / 2,
  y0,
  y1,
  kind,
  depth,
});
/** Corner blocks: a door under a canopy, a tall pale panel over it, two windows above. */
const cornerColumn = (u, width, level) => [
  slot(u, width - 0.4, 0, 4, 'door', 1),
  slot(u, width - 0.4, 4.35, 8.3, 'pale', 0.9),
  ...(level === 2 ? [slot(u, Math.max(1.5, width - 1), 8.95, 10.7, 'window')] : []),
  ...(level ? [slot(u, Math.max(1.5, width - 1), 12.05, 14.4, 'window')] : []),
];
/** Wings: four rows of windows, one above the other. */
const wingColumn = (u, width, level) =>
  level === 2
    ? [
        [1.6, 3.7],
        [4.8, 7],
        [8.75, 10.7],
        [12.05, 14.6],
      ].map(([a, b]) => slot(u, width, a, b, 'window'))
    : [slot(u, width, 1.6, 14.6, 'window')];
const canopy = (out, F, u, width, reach) =>
  fbox(out, 'stone', F, u - width / 2, u + width / 2, 4, 4.3, -0.1, reach, pale, { bottom: true });

function baseWalls(out, level) {
  return (a, b) => {
    const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const F = wallFace(a, b);
    const along = (x, z) => (x - a[0]) * F.along[0] + (z - a[1]) * F.along[1];
    // North and south faces of the corner blocks.
    if (Math.abs(a[1]) === 71.6 && a[1] === b[1]) {
      if (Math.abs(mx) < 20) return null;
      const columns = [
        [32.45, 2.3],
        [37.75, 5.1],
        [43, 2.4],
      ].map(([x, w]) => [along(Math.sign(mx) * x, a[1]), w]);
      return {
        top: 18.6,
        openings: columns.flatMap(([u, w]) => cornerColumn(u, w, level)),
        extra: (G) => columns.forEach(([u, w]) => canopy(out, G, u, w, 2)),
      };
    }
    const side = Math.sign(mx);
    const at = Math.abs(mz);
    if (Math.abs(a[0]) === 47.8 && a[0] === b[0]) {
      const columns = [59.2, 63.1, 67].map((z) => along(a[0], Math.sign(mz) * z));
      return {
        top: 18.6,
        openings: columns.flatMap((u) => cornerColumn(u, 2.7, level)),
        extra: (G) => columns.forEach((u) => canopy(out, G, u, 2.7, 1.9)),
      };
    }
    // The curved porch: five tall recessed bays.
    if (Math.abs(mx) > 58) {
      const bay = at < 13 && F.length > 5;
      return { top: 19.5, openings: bay ? [slot(F.length / 2, 4.1, 0, 13.1, 'bay', 2.2)] : [] };
    }
    const windows = [];
    const strips = [];
    if (at > 20 && at < 30) windows.push([19.8, 1.5], [24.8, 3.8], [29.8, 1.5]);
    if (at > 38 && at < 39) windows.push([38.4, 1.5]);
    if (at > 45 && at < 46) strips.push(45.6);
    if (at > 53 && at < 54) strips.push(53.5);
    const x = side * Math.abs(mx);
    return {
      top: 18.6,
      openings: windows.flatMap(([z, w]) => wingColumn(along(x, Math.sign(mz) * z), w, level)),
      extra: (G) => {
        for (const z of strips) {
          const u = along(x, Math.sign(mz) * z);
          fbox(out, 'stone', G, u - 0.65, u + 0.65, 0.9, 14.2, -0.1, 0.22, pale, { bottom: true });
        }
      },
    };
  };
}

// ---- Parts ------------------------------------------------------------------------------------------

function tower(out, sign, level) {
  const [cx, cz, r] = [sign * TOWER_X, TOWER_Z, TOWER];
  const corners = [
    [cx - r, cz + r],
    [cx + r, cz + r],
    [cx + r, cz - r],
    [cx - r, cz - r],
  ];
  const shoulder = 24.6;
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % 4];
    const outer = i === 0 || i === (sign > 0 ? 1 : 3);
    const y0 = outer ? 0 : BASE_ROOF - 0.1;
    if (outer) {
      const F = wallFace(a, b);
      quad4(out, 'grade', F.P(0, FOOT), F.P(2 * r, FOOT), F.P(2 * r, 0), F.P(0, 0), plinth);
    }
    if (!level) {
      const F = wall(out, 'brick', a, b, outer ? 0 : BASE_ROOF - 0.1, shoulder, [], brick, false);
      const from = outer ? 1 : 20;
      quad4(
        out,
        'stone',
        F.P(2.05, from, 0.06),
        F.P(7.15, from, 0.06),
        F.P(7.15, 24, 0.06),
        F.P(2.05, 24, 0.06),
        pale,
      );
      return;
    }
    // Brick piers at the corners, and between them a pale panel set back, with a grille of aluminum.
    const from = outer ? 0.9 : y0;
    const F = wall(
      out,
      'brick',
      a,
      b,
      y0,
      shoulder,
      [{ u0: 2.05, u1: 7.15, y0: from, y1: 23.9, depth: 0.4, kind: 'panel' }],
      brick,
      false,
    );
    const back = [F.P(2.05, 0, -0.4), F.P(7.15, 0, -0.4)].map(([x, , z]) => [x, z]);
    const low = outer ? 7.6 : 19.6;
    wall(
      out,
      'stone',
      back[0],
      back[1],
      from,
      23.9,
      [slot(2.55, 2, low, 22.4, 'grille', 0.4)],
      pale,
      level === 2,
    );
  });
  quad4(out, 'stone', ...corners.map((p) => lift(p, shoulder)), pale);
  const ring = (y, radius) => [y, radius, radius];
  if (!level) {
    const far = [ring(shoulder, 3.7), ring(29.5, 3.7), ring(32.4, 2.75), ring(34.2, 0)];
    lathe(out, 'stone', [cx, cz], far.slice(0, 2), 8, pale, { capTop: false });
    lathe(out, 'roof', [cx, cz], far.slice(1), 8, silver);
    return;
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const [a, b] = [cx + x * (r - 1), cz + z * (r - 1)];
      abox(out, 'brick', [a - 1, shoulder, b - 1], [a + 1, 25.5, b + 1], brick, { bottom: false });
      if (level === 2)
        lathe(
          out,
          'roof',
          [a, b],
          [ring(25.5, 0.95), ring(26.3, 0.85), ring(27, 0.5), ring(27.3, 0)],
          12,
          membrane,
        );
    }
  // The round drum, with a dark opening on each side, and the silver dome.
  const sides = level === 2 ? 24 : 12;
  const turn = Math.PI / sides;
  lathe(out, 'stone', [cx, cz], [ring(shoulder, 3.7), ring(26, 3.7)], sides, pale, {
    capTop: false,
    rotation: turn,
  });
  lathe(
    out,
    'stone',
    [cx, cz],
    [ring(28.4, 3.7), ring(29.2, 3.7), ring(29.2, 3.95), ring(29.5, 3.95), ring(29.5, 3.45)],
    sides,
    pale,
    { capTop: false, rotation: turn },
  );
  for (let i = 0; i < sides; i++) {
    const at = (k, y) => {
      const t = turn + (k / sides) * 2 * Math.PI;
      return [cx + 3.7 * Math.cos(t), y, cz + 3.7 * Math.sin(t)];
    };
    const open = (i + 1) % (sides / 4) === 0;
    quad4(
      out,
      open ? 'glass' : 'stone',
      at(i, 26),
      at(i, 28.4),
      at(i + 1, 28.4),
      at(i + 1, 26),
      open ? glassDark : pale,
    );
  }
  const dome = [
    ring(29.5, 3.45),
    ring(30.6, 3.32),
    ring(32, 2.95),
    ring(33.1, 2.4),
    ring(33.85, 1.45),
    ring(34.2, 0),
  ];
  lathe(
    out,
    'roof',
    [cx, cz],
    level === 2 ? dome : dome.filter((_, i) => i % 2 === 0 || i === 5),
    sides,
    silver,
    { rotation: turn },
  );
}

/** Strip between two level rings of the same number of corners, facing up and out. */
function strip(out, slotName, low, y0, high, y1, color) {
  low.forEach((a, i) => {
    const n = (i + 1) % low.length;
    const [p, q, r, s] = [lift(a, y0), lift(low[n], y0), lift(high[n], y1), lift(high[i], y1)];
    if (Math.hypot(q[0] - p[0], q[2] - p[2]) < 1e-6) return;
    if (Math.hypot(r[0] - s[0], r[2] - s[2]) < 1e-6) tri(out, slotName, p, q, r, color);
    else quad4(out, slotName, p, q, r, s, color);
  });
}
function dome(out, level) {
  const eave = octagon(47.2);
  strip(out, 'brick', eave, BASE_ROOF - 0.05, eave, 22.75, brick);
  strip(out, 'stone', eave, 22.75, eave, 23.2, pale);
  let rings = DOME;
  if (level === 1) rings = DOME.filter((_, i) => i % 2 === 0);
  if (level === 0) rings = [[47.2, 23.2], ...DOME.filter((_, i) => i % 4 === 2)];
  if (level) {
    strip(out, 'stone', eave, 23.2, octagon(46), 23.2, pale);
    strip(out, 'stone', octagon(46), 23.2, octagon(46), 22.1, paleShade);
    strip(out, 'roof', octagon(46), 22.1, octagon(45.2), 22.1, deck);
    strip(out, 'roof', octagon(45.2), 22.1, octagon(45.2), 22.9, membrane);
  }
  for (let i = 0; i + 1 < rings.length; i++) {
    const [[d, y], [e, z]] = [rings[i], rings[i + 1]];
    strip(out, 'roof', octagon(d), y, octagon(e), z, membrane);
  }
  // The lantern along the crown: 9 by 47 m, cut corners, a low rounded roof.
  const lantern = (d, cut) => [
    [-d + cut, d + 19.1],
    [d - cut, d + 19.1],
    [d, d + 19.1 - cut],
    [d, -d - 19.1 + cut],
    [d - cut, -d - 19.1],
    [-d + cut, -d - 19.1],
    [-d, -d - 19.1 + cut],
    [-d, d + 19.1 - cut],
  ];
  strip(out, 'stone', lantern(4.6, 1.4), 39.6, lantern(4.6, 1.4), 42.9, pale);
  strip(out, 'stone', lantern(4.6, 1.4), 42.9, lantern(4.85, 1.45), 42.9, pale);
  strip(out, 'stone', lantern(4.85, 1.45), 42.9, lantern(4.85, 1.45), 43.2, pale);
  const crown = [
    [4.85, 43.2, 1.45],
    [3.6, 43.85, 1.1],
    [2.4, 44.45, 0.75],
    [1.2, 44.85, 0.4],
    [0.4, 44.97, 0.1],
  ];
  const used = level ? crown : [crown[0], crown[2], crown[4]];
  for (let i = 0; i + 1 < used.length; i++)
    strip(
      out,
      'roof',
      lantern(used[i][0], used[i][2]),
      used[i][1],
      lantern(used[i + 1][0], used[i + 1][2]),
      used[i + 1][1],
      membrane,
    );
  const top = lantern(0.4, 0.1).map((p) => lift(p, 44.97));
  for (let i = 1; i < 7; i++) tri(out, 'roof', top[0], top[i], top[i + 1], membrane);
}

function build(out, level) {
  const roofRing = block(
    out,
    baseOutline(level ? SIDE : SIDE_FAR),
    BASE_ROOF,
    baseWalls(out, level),
    level,
  );
  flat(out, roofRing, BASE_ROOF, octagon(47.2));
  // Low parapets run from the porches to the drum.
  if (level)
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        const [a, b] = [x * 47, x * 57.4].sort((p, q) => p - q);
        const [c, d] = [z * 15.75, z * 16.19].sort((p, q) => p - q);
        abox(out, 'brick', [a, BASE_ROOF, c], [b, 18.55, d], brickDark, { bottom: false });
      }
  const north = block(
    out,
    NORTH,
    BAY_ROOF,
    (a, b, i) => {
      if (i === NORTH.length - 1) return null;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = length / 2;
      if (i < 2 || i > 6) return { top: 20.1, openings: [] };
      return {
        top: 20.1,
        openings: [slot(u, 4.6, 0, 4, 'door', 1), slot(u, 4.6, 4.9, 13.1, 'pale', 0.9)],
        extra: (F) => canopy(out, F, u, 5.4, 2.2),
      };
    },
    level,
  );
  flat(out, north, BAY_ROOF);
  const south = block(
    out,
    SOUTH,
    BAY_ROOF,
    (a, b, i) => {
      if (i === SOUTH.length - 1) return null;
      const u = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
      const middle = i >= 4 && i <= 10;
      const door = i >= 6 && i <= 8;
      return {
        top: middle ? 20.9 : 20,
        openings:
          i >= 5 && i <= 9
            ? [
                ...(door ? [slot(u, 4.6, 0, 4, 'door', 1)] : []),
                slot(u, 4.1, 4.9, 13.1, 'pale', 0.9),
              ]
            : [],
      };
    },
    level,
  );
  flat(out, south, BAY_ROOF);
  if (level) {
    // One canopy over the three southern doors.
    const xs = [-9.2, -2.85, 2.85, 9.4];
    const near = xs.map((x) => [x, southArc(x) + 0.3]);
    const far = xs.map((x) => [x, southArc(x) - 1.7]);
    const ring = [...near, ...far.reverse()];
    for (const y of [4, 4.3])
      for (let i = 0; i < 3; i++) {
        const [a, b, c, d] = [near[i], near[i + 1], ring[6 - i], ring[7 - i]].map((p) =>
          lift(p, y),
        );
        if (y === 4) quad4(out, 'stone', b, a, d, c, pale);
        else quad4(out, 'stone', a, b, c, d, pale);
      }
    for (let i = 3; i < 8; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % 8]];
      quad4(out, 'stone', lift(a, 4), lift(b, 4), lift(b, 4.3), lift(a, 4.3), pale);
    }
  }
  for (const sign of [-1, 1]) tower(out, sign, level);
  dome(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
