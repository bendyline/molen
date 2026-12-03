import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  coral: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  dressed: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  plaster: { slot: 'roof', graph: 'plaster_lime', roughness: 0.94 },
  floor: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
};

const wall = rgb('ae9a7c');
const sunlit = rgb('bfb090');
const stone = rgb('a7a28b');
const dressed = rgb('b9b39e');
const stained = rgb('79765f');
const plaster = rgb('c6b18c');
const soffit = rgb('9c8067');
const path = rgb('a49779');
const domeTints = ['c3ae86', 'c7b28d', 'bba27b', 'c9b694', 'bfa884'].map(rgb);
const { origin, north, east } = site.frame;
const point = (u, v) => origin.map((value, i) => value + u * north[i] + v * east[i]);
const plan3 = (u, v, y) => {
  const [x, z] = point(u, v);
  return [x, y, z];
};
const planRing = (points) => outwardRing(points.map((p) => point(...p)));
const face = (a, b) => wallFace(point(...a), point(...b));
const pixelsPerMeter = 1 / Math.hypot(...north);

function pier(out, u, v, top, level, index, broad = false) {
  const w = broad ? 8.2 : 5.0;
  const f = face([u - w, v + w], [u + w, v + w]);
  const depth = -f.length;
  fbox(out, 'coral', f, 0, f.length, -0.29, top, depth, 0, index % 4 ? wall : stone);
  if (top >= 1.55) {
    fbox(out, 'dressed', f, -0.06, f.length + 0.06, 1.64, 1.83, depth - 0.06, 0.06, dressed);
  }
  if (level < 2) return;
  // Dark, damp courses at the base and the joints between surviving pier blocks.
  fbox(
    out,
    'coral',
    f,
    -0.012,
    f.length + 0.012,
    -0.15,
    0.24 + (index % 3) * 0.08,
    depth - 0.012,
    0.012,
    stained,
  );
  if (top < 1.55)
    fbox(
      out,
      'dressed',
      f,
      0.04,
      f.length - 0.04,
      top - 0.09,
      top + 0.03,
      depth + 0.04,
      -0.04,
      stone,
    );
}

function spandrel(out, f, a, b, ya, yb, ta, tb, depth, tone, ends = false) {
  const p = f.P;
  const fl = p(a, ya, depth),
    fr = p(b, yb, depth);
  const ft = p(a, ta, depth),
    fu = p(b, tb, depth);
  const bl = p(a, ya, -depth),
    br = p(b, yb, -depth);
  const bt = p(a, ta, -depth),
    bu = p(b, tb, -depth);
  quad4(out, 'coral', fl, fr, fu, ft, tone);
  quad4(out, 'coral', br, bl, bt, bu, tone);
  if (Math.abs(ta - tb) < 0.0001) quad4(out, 'coral', ft, fu, bu, bt, tone);
  else {
    tri(out, 'coral', ft, fu, bu, tone);
    tri(out, 'coral', ft, bu, bt, tone);
  }
  if (ends) {
    quad4(out, 'coral', bl, fl, ft, bt, tone);
    quad4(out, 'coral', fr, br, bu, fu, tone);
  }
}

/** A genuine opening, with exposed jambs, a masonry ring and an open bore. */
function arch(out, f, center, half, spring, rise, thickness, depth, level, round = false) {
  const p = f.P;
  const steps = [2, 2, 4, 6][level];
  const profile = (w, h) => (round ? roundArch(w, steps * 2) : pointedArch(w, h, steps));
  const inner = profile(half, rise);
  const outer = profile(half + thickness, rise + thickness);
  for (let i = 1; i < inner.length; i++) {
    const [a, y] = inner[i - 1],
      [b, h] = inner[i];
    const [u, v] = outer[i - 1],
      [x, z] = outer[i];
    const ia = p(center + a, spring + y, depth);
    const ib = p(center + b, spring + h, depth);
    const oa = p(center + u, spring + v, depth);
    const ob = p(center + x, spring + z, depth);
    const ja = p(center + a, spring + y, -depth);
    const jb = p(center + b, spring + h, -depth);
    const ka = p(center + u, spring + v, -depth);
    const kb = p(center + x, spring + z, -depth);
    const shade = level >= 2 && i % 3 === 0 ? stone : dressed;
    quad4(out, 'dressed', ia, ib, ob, oa, shade);
    quad4(out, 'dressed', jb, ja, ka, kb, shade);
    quad4(out, 'dressed', ib, ia, ja, jb, soffit);
    quad4(out, 'coral', oa, ob, kb, ka, wall);
  }
  return outer.map(([u, y]) => [center + u, spring + y]);
}

function perimeter(out, a, b, height, depth, doors, level, tone = wall) {
  const f = face(a, b);
  if (level === 0) {
    fbox(out, 'coral', f, 0, f.length, -0.32, height, -depth, depth, tone);
    return;
  }
  let cursor = 0;
  for (const [fraction, openingWidth, sill, spring] of doors) {
    const half = openingWidth * 0.5;
    const center = f.length * fraction;
    const left = center - half - 0.15;
    const right = center + half + 0.15;
    spandrel(out, f, cursor, left, -0.32, -0.32, height, height, depth, tone, true);
    const head = arch(out, f, center, half, spring, half, 0.15, depth + 0.018, level, true);
    if (sill > 0) fbox(out, 'coral', f, left, right, -0.32, sill, -depth, depth, tone);
    fbox(out, 'dressed', f, left, center - half, sill, spring, -depth, depth, stone);
    fbox(out, 'dressed', f, center + half, right, sill, spring, -depth, depth, stone);
    for (let j = 1; j < head.length; j++) {
      const [l, yl] = head[j - 1],
        [r, yr] = head[j];
      spandrel(out, f, l, r, yl, yr, height, height, depth, tone);
    }
    cursor = right;
  }
  spandrel(out, f, cursor, f.length, -0.32, -0.32, height, height, depth, tone, true);
}

function brokenWall(out, a, b, heights, depth, level, tone = wall) {
  const f = face(a, b);
  const count =
    level === 0
      ? heights.length - 1
      : Math.max(heights.length - 1, Math.ceil(f.length / (level >= 2 ? 0.44 : 1.8)));
  const height = (index) => {
    const p = (index * (heights.length - 1)) / count;
    const l = Math.floor(p),
      h = Math.min(heights.length - 1, l + 1);
    const worn = level >= 2 ? (((index * 23 + Math.round(a[0])) % 17) - 8) * 0.013 : 0;
    return heights[l] + (heights[h] - heights[l]) * (p - l) + worn;
  };
  for (let i = 0; i < count; i++) {
    const l = (i / count) * f.length;
    const r = ((i + 1) / count) * f.length;
    spandrel(
      out,
      f,
      l,
      r,
      -0.38,
      -0.38,
      height(i),
      height(i + 1),
      depth,
      tone,
      i === 0 || i === count - 1,
    );
  }
}

/** Domes are thin shells with ochre intrados, including the broken rim segments. */
function dome(out, u, v, radius, rise, level, index, damaged = false) {
  const [segments, rings] = [
    [7, 2],
    [8, 3],
    [14, 5],
    [20, 8],
  ][level];
  const base = 4.25;
  const thickness = 0.15;
  const r = radius * pixelsPerMeter;
  const stoneTint = domeTints[index % domeTints.length];
  const domePoint = (row, sector, inner) => {
    const azimuth = (sector / segments) * Math.PI * 2;
    const retained = damaged
      ? 0.16 + 0.65 * Math.pow(Math.max(0, Math.sin(azimuth + index)), 2)
      : 1;
    const inclination = (((row / rings) * Math.PI) / 2) * retained;
    const rr = row === rings && !damaged ? 0 : (r - (inner ? 1.12 : 0)) * Math.cos(inclination);
    return plan3(
      u + rr * Math.cos(azimuth),
      v + rr * Math.sin(azimuth),
      base + rise * Math.sin(inclination) - (inner ? thickness : 0),
    );
  };
  const panel = (a, b, c, d, tint) => {
    tri(out, 'plaster', a, b, c, tint);
    tri(out, 'plaster', a, c, d, tint);
  };
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < rings; j++) {
      const a = domePoint(j, i, false),
        b = domePoint(j, i + 1, false);
      const c = domePoint(j + 1, i + 1, false),
        d = domePoint(j + 1, i, false);
      if (j + 1 === rings && !damaged) tri(out, 'plaster', a, d, b, stoneTint);
      else panel(a, d, c, b, stoneTint);
      if (level < 2) continue;
      const e = domePoint(j, i, true),
        f = domePoint(j, i + 1, true);
      const g = domePoint(j + 1, i + 1, true),
        h = domePoint(j + 1, i, true);
      if (j + 1 === rings && !damaged) tri(out, 'plaster', e, f, h, soffit);
      else panel(e, f, g, h, soffit);
      if (j === 0) quad4(out, 'plaster', a, b, f, e, plaster);
      if (damaged && j + 1 === rings) {
        tri(out, 'dressed', d, h, g, stone);
        tri(out, 'dressed', d, g, c, stone);
      }
    }
    if (level === 0) continue;
    // The square bay narrows to the circular dome spring. Keep the cell corners closed.
    const apron = (s, y) => {
      const theta = (s / segments) * Math.PI * 2;
      const ca = Math.cos(theta),
        sa = Math.sin(theta);
      const extent = (r * 1.075) / Math.max(Math.abs(ca), Math.abs(sa));
      return plan3(u + extent * ca, v + extent * sa, y);
    };
    const a = domePoint(0, i, false),
      b = domePoint(0, i + 1, false);
    quad4(out, 'plaster', apron(i, base), a, b, apron(i + 1, base), plaster);
    if (level >= 2) {
      const e = domePoint(0, i, true),
        f = domePoint(0, i + 1, true);
      quad4(
        out,
        'plaster',
        e,
        apron(i, base - thickness),
        apron(i + 1, base - thickness),
        f,
        soffit,
      );
    }
  }
}

function barrel(out, a, b, v, level) {
  const count = [4, 6, 9, 13][level];
  const shell = (u, i, inner) => {
    const theta = (i * Math.PI) / count;
    const radius = inner ? 18 : 20.3;
    return plan3(
      u,
      v + radius * Math.cos(theta),
      4.21 + (inner ? 0.79 : 1.02) * Math.sin(theta) - (inner ? 0.12 : 0),
    );
  };
  for (let i = 1; i <= count; i++) {
    const A = shell(a, i - 1, false),
      B = shell(b, i - 1, false);
    const C = shell(b, i, false),
      D = shell(a, i, false);
    quad4(out, 'plaster', A, B, C, D, plaster);
    if (level < 2) continue;
    const e = shell(a, i - 1, true),
      f = shell(b, i - 1, true);
    const g = shell(b, i, true),
      h = shell(a, i, true);
    quad4(out, 'plaster', f, e, h, g, soffit);
    quad4(out, 'dressed', D, h, e, A, stone);
    quad4(out, 'dressed', B, f, g, C, stone);
  }
}

const columns = [191, 238, 285, 333, 381, 431, 482];
const rows = [121, 163, 206, 250, 293, 336];
const crossArcs = [
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
  [2, 1],
  [2, 2],
  [2, 3],
  [2, 4],
  [2, 5],
  [3, 1],
  [3, 2],
  [3, 3],
  [3, 4],
  [3, 5],
  [4, 2],
  [4, 3],
  [4, 4],
  [5, 2],
  [5, 3],
  [5, 4],
];
const alongArcs = [
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
  [2, 2],
  [2, 3],
  [2, 4],
  [2, 5],
  [3, 1],
  [3, 2],
  [3, 3],
  [3, 4],
  [3, 5],
  [4, 2],
  [4, 3],
  [4, 4],
  [4, 5],
];

function bay(out, a, b, level, cap) {
  const f = face(a, b);
  const half = f.length * 0.5 - 0.31;
  const center = f.length * 0.5;
  const spring = 1.79;
  const rise = 1.58;
  const head = arch(out, f, center, half, spring, rise, 0.24, 0.33, level);
  if (!cap) return;
  for (let i = 1; i < head.length; i++) {
    const [a, ya] = head[i - 1],
      [b, yb] = head[i];
    spandrel(out, f, a, b, ya, yb, 4.24, 4.24, 0.315, sunlit);
  }
}

function vaultedHall(out, level) {
  for (const [r, v] of rows.entries()) {
    for (const [c, u] of columns.entries()) {
      if (c < 2 && r >= 4) continue;
      if ((r === 0 || r === 5) && (level === 0 || c < 2 || c > 5)) continue;
      const lost = (c < 2 && (r === 1 || r === 2)) || (r === 4 && c === 6);
      if (level === 0 && !lost && !(r === 4 && c >= 3)) continue;
      pier(out, u, v, lost ? 0.62 + 0.16 * ((r + c) % 3) : 4.2, level, r + c * 3);
    }
  }
  for (const [r, c] of crossArcs) {
    if (level === 0 && (r !== 5 || c !== 4)) continue;
    if (level === 1 && r < 4 && !(r === 2 && c >= 4)) continue;
    bay(out, [columns[c], rows[r]], [columns[c + 1], rows[r]], level, c >= 2 && r < 5);
  }
  for (const [r, c] of alongArcs) {
    if (level === 0) continue;
    if (level === 1 && c !== 5 && !(c === 4 && r < 3)) continue;
    bay(out, [columns[c], rows[r]], [columns[c], rows[r + 1]], level, c >= 2 && c < 6 && r < 4);
  }
  const intact = [
    [306, 144],
    [354, 143],
    [404, 141],
    [458, 184],
    [309, 228],
    [357, 228],
    [407, 227],
    [458, 226],
    [457, 269],
    [310, 315],
  ];
  for (const [i, [u, v]] of intact.entries()) {
    dome(out, u, v, i === 7 ? 1.57 : 1.48, 1.14 + ((i * 17) % 5) * 0.12, level, i);
  }
  for (const [i, [u, v]] of [
    [258, 143],
    [455, 140],
    [354, 315],
    [409, 317],
  ].entries())
    dome(out, u, v, 1.43, i === 1 ? 1.25 : 0.75, level, i + 2, true);
  barrel(out, 285, 431, 184, level);
  barrel(out, 285, 431, 272, level);
}

function northernCourt(out, level) {
  // Roofless prayer hall, niches in the qibla wall and an irregular attached room.
  brokenWall(out, [486, 190], [668, 185], [1.88, 2.42, 2.52, 2.06, 1.32], 0.36, level);
  brokenWall(out, [492, 317], [668, 309], [2.67, 2.43, 2.19, 1.33, 2.38], 0.42, level);
  perimeter(out, [669, 308], [668, 187], 3.08, 0.43, [[0.5, 1.02, 0.2, 1.48]], level, sunlit);
  if (level > 0) {
    const qibla = face([669, 308], [668, 187]);
    const h = qibla.length * 0.5;
    fbox(out, 'coral', qibla, h - 0.56, h + 0.56, -0.31, 2.19, -1.03, -0.76, stained);
  }
  brokenWall(out, [674, 222], [684, 228], [2.64, 2.46], 0.3, level);
  brokenWall(out, [684, 228], [685, 254], [2.46, 2.34, 2.45], 0.3, level);
  brokenWall(out, [685, 254], [674, 260], [2.45, 2.54], 0.3, level);
  brokenWall(out, [485, 194], [487, 309], [3.12, 2.61, 2.84, 3.08], 0.32, level);
  brokenWall(out, [490, 115], [515, 114], [1.38, 2.05, 2.82], 0.3, level, sunlit);
  brokenWall(out, [514, 107], [535, 60], [2.62, 2.32, 1.16], 0.34, level);
  brokenWall(out, [535, 60], [644, 61], [0.52, 1.13, 1.57], 0.34, level);
  brokenWall(out, [644, 61], [631, 110], [1.65, 1.17, 0.74], 0.35, level);
  brokenWall(out, [633, 113], [672, 113], [1.25, 1.73, 1.87], 0.3, level);
  brokenWall(out, [672, 113], [689, 184], [1.89, 2.12, 1.07], 0.34, level);
  if (level > 0) {
    brokenWall(out, [541, 174], [546, 84], [1.12, 0.75, 1.33], 0.29, level);
    brokenWall(out, [550, 109], [609, 110], [1.09, 1.54, 0.75], 0.29, level);
    for (const [i, v] of [203, 231, 268, 293].entries()) {
      pier(out, 509 + (i % 2) * 107, v, 0.54 + (i % 3) * 0.12, level, i, true);
    }
  }
}

function annex(out, level) {
  brokenWall(out, [89, 120], [136, 462], [1.53, 1.28, 0.83, 0.94, 1.73, 1.55], 0.39, level, sunlit);
  brokenWall(out, [137, 462], [311, 389], [1.55, 1.06, 1.38, 1.09, 1.82], 0.42, level);
  brokenWall(out, [311, 389], [482, 336], [1.79, 1.32, 1.81, 2.52], 0.42, level);
  brokenWall(out, [90, 121], [186, 121], [1.53, 1.12, 1.81, 2.14], 0.36, level);
  brokenWall(out, [188, 124], [197, 423], [2.15, 1.77, 1.51, 0.87, 1.82], 0.38, level);
  if (level === 0) return;
  brokenWall(out, [113, 261], [191, 265], [1.3, 0.65, 1.19], 0.29, level);
  brokenWall(out, [129, 365], [197, 352], [0.72, 0.75, 1.21], 0.31, level);
  brokenWall(out, [213, 326], [213, 390], [0.71, 1.09, 1.65], 0.31, level);
  brokenWall(out, [249, 362], [307, 360], [1.21, 1.02, 1.69], 0.31, level);
  brokenWall(out, [310, 360], [316, 328], [1.59, 1.17, 2.08], 0.31, level);
}

function chapelFloors(out, level) {
  if (level < 2) return;
  extrude(
    out,
    'floor',
    planRing([
      [200, 125],
      [480, 119],
      [480, 322],
      [210, 332],
    ]),
    -0.5,
    0.1,
    path,
    { bottom: false, sides: true },
  );
  const pads = [
    [119, 216],
    [160, 306],
    [220, 352],
    [332, 343],
    [519, 290],
    [608, 195],
    [548, 130],
    [636, 145],
  ];
  for (const [i, [u, v]] of pads.entries()) {
    const radius = 3 + ((i * 7) % 5);
    const ring = [
      [u - radius, v],
      [u, v - radius],
      [u + radius, v - 1],
      [u + radius * 0.7, v + radius],
      [u - radius * 0.5, v + radius],
    ];
    extrude(out, 'coral', planRing(ring), -0.02, 0.22 + (i % 3) * 0.09, i % 2 ? wall : stone, {
      bottom: false,
    });
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  vaultedHall(out, level);
  const west = [
    [0.15, 0.95, 0.15, 1.72],
    [0.31, 1.5, 0.32, 1.57],
    [0.47, 0.95, 0.07, 1.64],
    [0.64, 1.36, 0.22, 1.72],
    [0.83, 1.14, 0.03, 1.72],
  ];
  perimeter(out, [188, 120], [489, 113], 4.22, 0.47, west, level, sunlit);
  perimeter(
    out,
    [482, 330],
    [364, 335],
    3.72,
    0.36,
    [
      [0.32, 0.94, 0.14, 1.54],
      [0.75, 1.12, 0.07, 1.64],
    ],
    level,
  );
  brokenWall(out, [364, 335], [246, 338], [3.7, 3.14, 2.23, 1.94, 2.21], 0.38, level);
  northernCourt(out, level);
  annex(out, level);
  chapelFloors(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
