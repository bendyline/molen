/**
 * Surat Diamond Bourse: nine office wings, four west and five east, on a long spine whose red
 * west wall swings out into curved blades at both ends. Each wing is two offset slabs of dark
 * glass in pale stone frames above a recessed ground floor, with a red panel standing free at
 * its outer end. A low bronze drum lies in the northwest.
 *
 * Plan: OpenStreetMap way 1238631790 with its parts and way 1467356682, +X east and +Z south of
 * the origin. Heights are solved from two open aerial photographs together with that plan; see
 * reference-rights/open-review.md.
 */
import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  red: { graph: 'stone_sandstone', slot: 'wall', roughness: 0.86, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.84, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  bronze: { graph: 'metal_painted', slot: 'wall', roughness: 0.5, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.14, metallic: 0.2 },
};

const RED = rgb('8a4238');
const RED_DARK = rgb('6f332c');
// Red wall and dark windows mixed by area, for the skyline.
const RED_FAR = RED.map((v, i) => v * 0.835 + rgb('1c232d')[i] * 0.165);
const RED_ROOF = rgb('9a5348');
const STONE = rgb('cfc9ba');
const STONE_SHADE = rgb('b9b3a4');
const ROOF = rgb('c4c0b5');
const PLANT = rgb('a3a098');
const FOIL = rgb('a9bac2');
const GLASS = rgb('2b3a4c');
const GLASS_LINE = rgb('46566a');
const RECESS = rgb('1c232d');
const BRONZE = rgb('7d5c4c');
const BRONZE_DARK = rgb('66493c');
const RIM = rgb('8d8a86');

const ROOF_INNER = 71;
const ROOF_OUTER = 65;
const PANEL_TOP = 57;
const UNDERSIDE = 5.6;
const SPINE_ROOF = 69;
const END_ROOF = 64;
const DRUM_DECK = 15.6;
// Walls reach this far below the forecourt, because the open terrain is uneven.
const FOOT = -3.9;

// Corners in metres east and north: northwest, northeast, southeast, southwest.
// `inner` meets the spine, `outer` is offset along the court, `low` ends one storey block lower.
const WINGS = [
  {
    side: -1,
    inner: [
      [-44.5, 110.13],
      [-6, 110.5],
      [-3.6, 82.5],
      [-44.5, 74.1],
    ],
    outer: [
      [-101.3, 102.65],
      [-44.5, 104.35],
      [-44.5, 67.64],
      [-101.3, 66.8],
    ],
    low: [
      [-114.27, 99.35],
      [-101.3, 99.46],
      [-101.3, 70.2],
      [-114.27, 70],
    ],
    panel: [-118.2, 79.4, 91.45],
    canopy: [-123.4, -105.5, 57.1, 79.4],
  },
  {
    side: -1,
    inner: [
      [-65.1, 17.7],
      [0.6, 18.75],
      [1, -3.35],
      [-65.1, -4.5],
    ],
    outer: [
      [-100.5, 8.5],
      [-65.1, 9.13],
      [-65.1, -12.35],
      [-100.5, -12.97],
    ],
    low: [
      [-109.76, 8.39],
      [-100.5, 8.5],
      [-100.5, -10.4],
      [-109.76, -10.6],
    ],
    panel: [-115.7, -4.6, 1.8],
    canopy: [-120.2, -103.3, -22.95, -3.67],
  },
  {
    side: -1,
    inner: [
      [-65.6, -60],
      [-1.9, -59.1],
      [-2.6, -75.95],
      [-65.6, -76.85],
    ],
    outer: [
      [-99.6, -66.07],
      [-65.6, -65.54],
      [-65.6, -81.9],
      [-99.6, -82.15],
    ],
    low: [
      [-109.07, -66.21],
      [-99.6, -66.07],
      [-99.6, -80.2],
      [-109.07, -80.35],
    ],
    panel: [-114.85, -76.2, -69.7],
    canopy: [-118.8, -99.17, -89.56, -74.46],
  },
  {
    side: -1,
    inner: [
      [-64.6, -133.9],
      [-9.1, -133.05],
      [-10.4, -149.9],
      [-64.6, -150.73],
    ],
    outer: [
      [-98.4, -139.95],
      [-64.6, -139.42],
      [-64.6, -155.78],
      [-98.4, -156.04],
    ],
    low: [
      [-107.99, -140.09],
      [-98.4, -139.95],
      [-98.4, -154.1],
      [-107.99, -154.25],
    ],
    panel: [-113.77, -150, -143.55],
    canopy: [-117.7, -98.08, -163.44, -148.34],
  },
  {
    side: 1,
    inner: [
      [17, 165.57],
      [65.4, 165.98],
      [65.4, 133.62],
      [17.4, 133.28],
    ],
    outer: [
      [65.4, 172.6],
      [98.4, 172.88],
      [98.4, 139.87],
      [65.4, 139.59],
    ],
    low: [
      [98.4, 169.7],
      [106.45, 169.8],
      [106.65, 142.3],
      [98.4, 142.2],
    ],
    panel: [111.9, 150.2, 162],
  },
  {
    side: 1,
    inner: [
      [18.1, 66.15],
      [64, 67.02],
      [64, 43.03],
      [18.26, 42.68],
    ],
    outer: [
      [64, 77.25],
      [93.6, 77.5],
      [93.6, 53.32],
      [64, 53.08],
    ],
    low: [
      [93.6, 75.6],
      [100.42, 75.65],
      [100.52, 55.2],
      [93.6, 55.1],
    ],
    panel: [105.05, 53.6, 64.05],
  },
  {
    side: 1,
    inner: [
      [18.82, -19.11],
      [68.3, -18.72],
      [68.3, -34.56],
      [19.03, -34.9],
    ],
    outer: [
      [68.3, -12.88],
      [98.8, -12.65],
      [98.8, -28.64],
      [68.3, -28.87],
    ],
    low: [
      [98.8, -14.4],
      [107.13, -14.35],
      [107.2, -26.8],
      [98.8, -26.9],
    ],
    panel: [112.4, -28.55, -22.1],
  },
  {
    side: 1,
    inner: [
      [19.57, -95.99],
      [69.5, -95.65],
      [69.5, -109.12],
      [19.61, -109.43],
    ],
    outer: [
      [69.5, -89.89],
      [99, -89.69],
      [99, -103.25],
      [69.5, -103.44],
    ],
    low: [
      [99, -91.3],
      [107.33, -91.25],
      [107.4, -101.6],
      [99, -101.7],
    ],
    panel: [112.9, -103.15, -97.25],
  },
  {
    side: 1,
    inner: [
      [19.85, -170.37],
      [70.5, -170.05],
      [70.5, -185.16],
      [19.89, -185.91],
    ],
    outer: [
      [70.5, -164.1],
      [100.5, -163.9],
      [100.5, -178.7],
      [70.5, -179.19],
    ],
    low: [
      [100.5, -165.6],
      [108.84, -165.5],
      [108.9, -176.9],
      [100.5, -177.1],
    ],
    panel: [113.5, -178.5, -172.58],
  },
];

// Outer face of the long red wall with its blade tips, from north to south.
const WALL = [
  [-41.54, 200.23, 67.5],
  [-34, 188.9, 68],
  [-27.28, 178.37, 68.6],
  [-19.34, 163.27, 69.6],
  [-15.33, 153.1, 70.3],
  [-11.73, 140.66, 71],
  [-7.67, 122.21, 72],
  [-4.97, 102.71, 72.6],
  [-2.52, 82.57, 73],
  [-0.64, 65.76, 73],
  [0.9, 33.74, 73],
  [1.34, -0.61, 73],
  [0.48, -19.56, 73],
  [-0.86, -49.91, 73],
  [-2.49, -73.13, 73],
  [-6.04, -109.99, 72.6],
  [-9.35, -135.73, 71.6],
  [-9.77, -145.11, 71],
  [-11.92, -156.5, 70.2],
  [-15.09, -168.48, 69.2],
  [-18.34, -177.55, 68.3],
  [-22.35, -187.15, 67.5],
];
const BLADE_LOW = [
  [-14.86, 217.73, 53.6],
  [-11.4, 209.9, 53.8],
  [-7.4, 199.8, 54],
  [-4.2, 189.6, 54],
  [-2.1, 179, 54],
  [-1.2, 171.6, 54],
];
const BLADE_MIDDLE = [
  [-28.69, 209.76, 57.6],
  [-24.1, 203.4, 57.8],
  [-19.2, 195, 58],
  [-15.2, 185.8, 58],
  [-12.4, 178, 58],
  [-10.6, 171.6, 58],
];
const BLADE_SOUTH = [
  [-1.2, -171.6, 58],
  [-2.2, -179, 58],
  [-3.07, -187.09, 57.8],
  [-4.17, -196.82, 57.6],
];
const DRUM = [
  [-61.83, 192.41],
  [-51.41, 193.51],
  [-46.29, 192.18],
  [-40.98, 189.33],
  [-37.09, 185.7],
  [-33.63, 180.6],
  [-28.86, 171.69],
  [-25.37, 161.93],
  [-23.23, 152.49],
  [-22.07, 144.2],
  [-22.25, 138.01],
  [-25.21, 131.87],
  [-31.41, 128.08],
  [-35.62, 126.91],
  [-61.74, 125.3],
  [-78.81, 124.75],
  [-86.39, 125.72],
  [-94.15, 129.73],
  [-98.32, 134.56],
  [-101.08, 143.47],
  [-99.85, 153.34],
  [-95.7, 162.29],
  [-86.93, 165.21],
  [-87.09, 178.89],
  [-80.64, 183.85],
  [-74.74, 187.86],
];
// The front skin of the drum runs on past the entrance in the northwest and stands free.
const DRUM_SCREEN = [
  [-86.9, 178.6],
  [-94, 171.2],
  [-101.6, 162],
  [-108.6, 152.4],
  [-114.8, 142.4],
];

const xz = ([e, n]) => [e, -n];
const lerp = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Flat lid over a simple ring, by clipping ears; `up` false turns it downward. */
function lid(out, slot, ring, y, color, up = true) {
  const p = outwardRing(ring);
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const at = ([x, z]) => [x, y, z];
  while (p.length > 2) {
    const n = p.length;
    let best = -1;
    let score = -1;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n];
      const b = p[i];
      const c = p[(i + 1) % n];
      if (cross(a, b, c) >= -1e-9) continue;
      const inside = p.some(
        (q) =>
          q !== a &&
          q !== b &&
          q !== c &&
          cross(a, b, q) <= 1e-9 &&
          cross(b, c, q) <= 1e-9 &&
          cross(c, a, q) <= 1e-9,
      );
      if (inside) continue;
      const long = Math.max(
        Math.hypot(a[0] - b[0], a[1] - b[1]),
        Math.hypot(c[0] - b[0], c[1] - b[1]),
        Math.hypot(a[0] - c[0], a[1] - c[1]),
      );
      const s = -cross(a, b, c) / (long * long);
      if (s > score) {
        score = s;
        best = i;
      }
    }
    if (best < 0) return;
    const a = p[(best + n - 1) % n];
    const b = p[best];
    const c = p[(best + 1) % n];
    if (up) tri(out, slot, at(a), at(b), at(c), color);
    else tri(out, slot, at(c), at(b), at(a), color);
    p.splice(best, 1);
  }
}

function block(out, slot, ring, y0, y1, color, { roof = slot, roofColor = color, under } = {}) {
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const F = wallFace(a, r[(i + 1) % r.length]);
    quad4(out, slot, F.P(0, y0), F.P(F.length, y0), F.P(F.length, y1), F.P(0, y1), color);
  });
  lid(out, roof, r, y1, roofColor);
  if (under) lid(out, slot, r, y0, color, false);
}

/** A thin standing wall along a line of [east, north, top]; the thickness goes to its east. */
function blade(out, line, thick, color) {
  const near = line.map(([e, n]) => xz([e, n]));
  const far = near.map((p, i) => {
    const a = near[Math.max(0, i - 1)];
    const b = near[Math.min(near.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [p[0] + ((b[1] - a[1]) / l) * thick, p[1] - ((b[0] - a[0]) / l) * thick];
  });
  const up = ([x, z], y) => [x, y, z];
  for (let i = 0; i + 1 < line.length; i++) {
    const a = near[i];
    const b = near[i + 1];
    const c = far[i + 1];
    const d = far[i];
    const ya = line[i][2];
    const yb = line[i + 1][2];
    quad4(out, 'red', up(a, FOOT), up(b, FOOT), up(b, yb), up(a, ya), color);
    quad4(out, 'red', up(c, FOOT), up(d, FOOT), up(d, ya), up(c, yb), color);
    quad4(out, 'red', up(a, ya), up(b, yb), up(c, yb), up(d, ya), color);
  }
  const e = line.length - 1;
  quad4(
    out,
    'stone',
    up(far[0], FOOT),
    up(near[0], FOOT),
    up(near[0], line[0][2]),
    up(far[0], line[0][2]),
    STONE_SHADE,
  );
  quad4(
    out,
    'stone',
    up(near[e], FOOT),
    up(far[e], FOOT),
    up(far[e], line[e][2]),
    up(near[e], line[e][2]),
    STONE_SHADE,
  );
}

/** A slab for the skyline: frame and glass side by side in one plane, so that nothing flickers. */
function farSlab(out, ring, faces, sides, y0, y1, ends) {
  const edge = 1.4;
  const y = y1 - 1.6;
  for (const F of faces) {
    const L = F.length;
    const wall = (slot, u0, u1, color) =>
      quad4(out, slot, F.P(u0, y0), F.P(u1, y0), F.P(u1, y), F.P(u0, y), color);
    wall('stone', 0, edge, STONE);
    wall('glass', edge, L - edge, GLASS);
    wall('stone', L - edge, L, STONE);
    quad4(out, 'stone', F.P(0, y), F.P(L, y), F.P(L, y1), F.P(0, y1), STONE);
  }
  sides.forEach((F, i) => {
    // An end inside another block stays out: it lies too close behind that block's own wall.
    if (!ends[i]) return;
    const L = F.length;
    quad4(out, 'stone', F.P(0, y0), F.P(L, y0), F.P(L, y1), F.P(0, y1), STONE);
  });
  lid(out, 'roof', outwardRing(ring), y1, ROOF);
}

/** One slab: a glass box in a pale stone frame above a recessed ground floor. */
function slab(out, corners, top, tier, { ends = [true, true], step } = {}) {
  const underside = tier > 0 ? UNDERSIDE : FOOT;
  const [nw, ne, se, sw] = corners.map(xz);
  const ring = [nw, ne, se, sw];
  const faces = [wallFace(ne, nw), wallFace(sw, se)];
  const sides = [wallFace(nw, sw), wallFace(se, ne)];
  if (tier < 1) {
    farSlab(out, ring, faces, sides, underside, top, ends);
    return;
  }
  block(out, 'glass', ring, underside, top - 1.2, GLASS, {
    roof: 'roof',
    roofColor: ROOF,
    under: true,
  });
  const d = 0.55;
  for (const F of faces) {
    const L = F.length;
    if (tier === 1) {
      const strip = (u0, u1, y0, y1) =>
        quad4(
          out,
          'stone',
          F.P(u0, y0, 0.3),
          F.P(u1, y0, 0.3),
          F.P(u1, y1, 0.3),
          F.P(u0, y1, 0.3),
          STONE,
        );
      strip(0, L, top - 1.5, top);
      strip(0, L, underside, underside + 1);
      strip(0, 1.3, underside + 1, top - 1.5);
      strip(L - 1.3, L, underside + 1, top - 1.5);
      continue;
    }
    fbox(out, 'stone', F, 0, L, top - 1.5, top, -0.5, d, STONE, { bottom: true });
    fbox(out, 'stone', F, 0, L, underside, underside + 1, -0.3, d, STONE, { bottom: true });
    fbox(out, 'stone', F, 0, 1.3, underside + 1, top - 1.5, -0.3, d, STONE);
    fbox(out, 'stone', F, L - 1.3, L, underside + 1, top - 1.5, -0.3, d, STONE);
    const floors = 15;
    for (let j = 1; j < floors; j++) {
      const y = lerp(underside + 1, top - 1.5, j / floors);
      quad4(
        out,
        'glass',
        F.P(1.3, y - 0.14, 0.06),
        F.P(L - 1.3, y - 0.14, 0.06),
        F.P(L - 1.3, y + 0.14, 0.06),
        F.P(1.3, y + 0.14, 0.06),
        GLASS_LINE,
      );
    }
    const bays = Math.round((L - 2.6) / 4.5);
    for (let i = 1; i < bays; i++) {
      const u = lerp(1.3, L - 1.3, i / bays);
      quad4(
        out,
        'glass',
        F.P(u - 0.09, underside + 1, 0.1),
        F.P(u + 0.09, underside + 1, 0.1),
        F.P(u + 0.09, top - 1.5, 0.1),
        F.P(u - 0.09, top - 1.5, 0.1),
        GLASS_LINE,
      );
    }
  }
  sides.forEach((F, i) => {
    const L = F.length;
    if (!ends[i]) {
      // Where the slab rises above the roof beside it, its parapet closes the step.
      if (step && i === 0)
        fbox(out, 'stone', F, 0, L, step - 0.3, top, -0.4, 0.3, STONE, { bottom: true });
      return;
    }
    if (tier > 1)
      fbox(out, 'stone', F, -0.5, L + 0.5, underside, top, -0.4, 0.3, STONE, { bottom: true });
    else
      quad4(
        out,
        'stone',
        F.P(0, underside, 0.3),
        F.P(L, underside, 0.3),
        F.P(L, top, 0.3),
        F.P(0, top, 0.3),
        STONE,
      );
  });
  // Recessed ground floor on pillars.
  const inset = (p, q, r) => {
    const a = between(p, q, 2.4 / Math.hypot(q[0] - p[0], q[1] - p[1]));
    return [a[0], lerp(p[1], r[1], 2.4 / Math.abs(r[1] - p[1]))];
  };
  const core = outwardRing([
    inset(nw, ne, sw),
    inset(ne, nw, se),
    inset(se, sw, ne),
    inset(sw, se, nw),
  ]);
  core.forEach((a, i) => {
    const F = wallFace(a, core[(i + 1) % 4]);
    quad4(
      out,
      'glass',
      F.P(0, FOOT),
      F.P(F.length, FOOT),
      F.P(F.length, underside),
      F.P(0, underside),
      RECESS,
    );
  });
  if (tier < 2) return;
  for (const F of faces) {
    const n = Math.max(1, Math.round(F.length / 9.5));
    for (let i = 0; i <= n; i++) {
      const u = lerp(0.6, F.length - 0.6, i / n);
      fbox(out, 'stone', F, u - 0.6, u + 0.6, FOOT, underside, -1, 0.3, STONE_SHADE);
    }
  }
}

/** Plant on a slab: a long walled strip on one half and pale units beside it. */
function plant(out, corners, top, strip, tier) {
  const [nw, ne, se, sw] = corners.map(xz);
  const P = (u, v) => between(between(nw, ne, u), between(sw, se, u), v);
  const [v0, v1] = strip;
  block(
    out,
    'stone',
    [P(0.05, v0), P(0.95, v0), P(0.95, v1), P(0.05, v1)],
    top - 1.2,
    top + 1.9,
    STONE_SHADE,
    { roof: 'roof', roofColor: PLANT },
  );
  if (tier < 2) return;
  const other = v0 < 0.4 ? [v1 + 0.1, v1 + 0.24] : [v0 - 0.24, v0 - 0.1];
  for (let i = 0; i < 6; i++) {
    const u = 0.09 + i * 0.15;
    block(
      out,
      'roof',
      [P(u, other[0]), P(u + 0.07, other[0]), P(u + 0.07, other[1]), P(u, other[1])],
      top - 1.2,
      top + 0.6,
      ROOF,
    );
  }
}

function wing(out, w, tier) {
  const west = w.side < 0;
  // The inner end sinks into the red wall in the west; in the east it shows above the spine roof.
  const inner = west ? [true, false] : [tier < 1, true];
  slab(out, w.inner, ROOF_INNER, tier, { ends: inner, step: west ? undefined : SPINE_ROOF });
  slab(out, w.outer, ROOF_INNER, tier, { ends: [true, true] });
  slab(out, w.low, ROOF_OUTER, tier, { ends: west ? [true, false] : [false, true] });
  if (tier > 0) {
    plant(out, w.inner, ROOF_INNER, west ? [0.1, 0.44] : [0.55, 0.9], tier);
    plant(out, w.outer, ROOF_INNER, west ? [0.1, 0.44] : [0.55, 0.9], tier);
  }
  // The red panel at the outer end, held by balconies.
  const [e, s, n] = w.panel;
  const t = west ? 0.7 : -0.7;
  const x0 = Math.min(e, e + t);
  const x1 = Math.max(e, e + t);
  abox(out, 'red', [x0, FOOT, -n], [x1, PANEL_TOP + 2.4, -s], RED, { bottom: false });
  const end = west ? w.low[0][0] : w.low[1][0];
  const lo = Math.min(end, west ? x1 : x0);
  const hi = Math.max(end, west ? x1 : x0);
  if (tier > 0) {
    const mid = west ? [lerp(lo, hi, 0.35), hi] : [lo, lerp(lo, hi, 0.65)];
    abox(out, 'glass', [mid[0], FOOT, -n + 0.6], [mid[1], PANEL_TOP, -s - 0.6], RECESS, {
      bottom: false,
    });
    for (const y of tier > 1 ? [15.5, 29, 42.5, PANEL_TOP - 0.6] : [29, PANEL_TOP - 0.6])
      abox(
        out,
        y > 50 ? 'red' : 'stone',
        [lo, y, -n + 0.3],
        [hi, y + 1, -s - 0.3],
        y > 50 ? RED_ROOF : STONE,
      );
  }
  if (tier > 1) {
    // Openwork of the panel, drawn as short dark slots.
    const F = west ? wallFace([x0, -n], [x0, -s]) : wallFace([x1, -s], [x1, -n]);
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 3; i++) {
        const u = F.length * (0.2 + 0.3 * i) + ((j * 7 + i * 3) % 5) * 0.16 - 0.32;
        const y = 5 + j * 3.3;
        quad4(
          out,
          'red',
          F.P(u - 0.55, y, 0.05),
          F.P(u + 0.55, y, 0.05),
          F.P(u + 0.55, y + 1.1, 0.05),
          F.P(u - 0.55, y + 1.1, 0.05),
          RED_DARK,
        );
      }
  }
}

/** Square entrance canopy with a round hole over a planted bed. */
function canopy(out, [w, e, s, n], tier) {
  const cx = (w + e) / 2;
  const cz = -(s + n) / 2;
  const y0 = 4.6;
  const y1 = 5.5;
  if (tier < 2) {
    abox(out, 'stone', [w, y0, -n], [e, y1, -s], STONE);
  } else {
    const steps = 16;
    const r = 2.8;
    const hx = (e - w) / 2;
    const hz = (n - s) / 2;
    const rim = (i, y) => {
      const a = (i / steps) * Math.PI * 2;
      return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
    };
    const edge = (i, y) => {
      const a = (i / steps) * Math.PI * 2;
      const c = Math.cos(a);
      const q = Math.sin(a);
      const k = Math.min(
        Math.abs(c) > 1e-6 ? 1 / Math.abs(c) : 9,
        Math.abs(q) > 1e-6 ? 1 / Math.abs(q) : 9,
      );
      return [cx + c * k * hx, y, cz + q * k * hz];
    };
    for (let i = 0; i < steps; i++) {
      quad4(out, 'stone', edge(i + 1, y1), edge(i, y1), rim(i, y1), rim(i + 1, y1), STONE);
      quad4(out, 'stone', edge(i, y0), edge(i + 1, y0), rim(i + 1, y0), rim(i, y0), STONE_SHADE);
      quad4(out, 'stone', edge(i, y0), edge(i, y1), edge(i + 1, y1), edge(i + 1, y0), STONE);
      quad4(out, 'stone', rim(i + 1, y0), rim(i + 1, y1), rim(i, y1), rim(i, y0), STONE_SHADE);
    }
  }
  for (const x of [w + 1.6, e - 1.6])
    for (const z of [-n + 1.6, -s - 1.6])
      abox(out, 'stone', [x - 0.35, FOOT, z - 0.35], [x + 0.35, y0, z + 0.35], STONE_SHADE, {
        bottom: false,
      });
}

function longWall(out, tier) {
  const pick =
    tier > 1
      ? WALL
      : tier > 0
        ? WALL.filter((_, i) => i % 2 === 0 || i === 21 || i === 9)
        : [0, 3, 8, 12, 16, 21].map((i) => WALL[i]);
  blade(out, pick, 1.1, tier > 0 ? RED : RED_FAR);
  if (tier < 1) return;
  // A grid of small square windows wherever a court meets the wall.
  const courts = [
    [152, 112.5],
    [79.5, 21],
    [-6, -57],
    [-78.5, -131],
  ];
  const at = (n) => {
    const i = Math.max(0, pick.findIndex((p) => p[1] <= n) - 1);
    const a = pick[i];
    const b = pick[i + 1];
    return { a, b, t: (n - a[1]) / (b[1] - a[1]) };
  };
  // The far level draws every second window at twice the size, which keeps the shade.
  const k = tier > 1 ? 1 : 2;
  const proud = tier > 1 ? 0.06 : 0.2;
  const pitch = 3.35 * k;
  for (const [n0, n1] of courts) {
    const count = Math.floor((n0 - n1) / pitch);
    for (let i = 0; i < count; i++) {
      const n = n0 - pitch * (i + 0.5);
      const { a, b, t } = at(n);
      const F = wallFace(xz(a), xz(b));
      const u = F.length * t;
      if (u < 0.8 * k || u > F.length - 0.8 * k) continue;
      for (let j = 0; j < 14 / k; j++) {
        const y = 6.6 + j * 4.2 * k;
        quad4(
          out,
          'glass',
          F.P(u - 0.75 * k, y, proud),
          F.P(u + 0.75 * k, y, proud),
          F.P(u + 0.75 * k, y + 1.55 * k, proud),
          F.P(u - 0.75 * k, y + 1.55 * k, proud),
          RECESS,
        );
      }
    }
  }
}

function spine(out, tier) {
  // Between the red wall and the straight east front.
  const west = WALL.slice(3, 18).map(([e, n]) => xz([e + 0.9, n]));
  const ring =
    tier > 0
      ? [
          ...(tier > 1 ? west : west.filter((_, i) => i % 2 === 0)),
          xz([6.93, -144.8]),
          xz([7.6, -171]),
          xz([19.85, -171]),
          xz([19.03, -34.9]),
          xz([18.12, 66.15]),
          xz([16.9, 171]),
          xz([-22, 171]),
        ]
      : [
          xz([-20, 171]),
          xz([-6.6, 122]),
          xz([2, 60]),
          xz([2, -20]),
          xz([-8.8, -145]),
          xz([7, -171]),
          xz([19.85, -171]),
          xz([18.5, 0]),
          xz([16.9, 171]),
        ];
  block(out, 'red', ring, FOOT, SPINE_ROOF, RED, { roof: 'roof', roofColor: ROOF });
  // Solid red end blocks, north and south.
  block(
    out,
    'red',
    [xz([2.09, 220.74]), xz([16.03, 220.96]), xz([16.9, 170]), xz([2.9, 170])],
    FOOT,
    END_ROOF,
    RED,
    { roof: 'roof', roofColor: ROOF },
  );
  block(
    out,
    'red',
    [xz([7.7, -170]), xz([19.87, -170]), xz([20.11, -208.74]), xz([8.03, -208.85])],
    FOOT,
    END_ROOF,
    RED,
    { roof: 'roof', roofColor: ROOF },
  );
  // Floors set back between the end blocks and the blades.
  const north = [
    xz([2.4, 205]),
    xz([2.4, 171]),
    xz([-22.6, 171]),
    xz([-32, 187.5]),
    xz([-26.6, 191]),
    xz([-20.4, 193.5]),
    xz([-10, 203.6]),
  ];
  const south = [
    xz([8.2, -196.6]),
    xz([-4, -196.8]),
    xz([-3, -187.1]),
    xz([-21, -187]),
    xz([-14.2, -168.4]),
    xz([-10.9, -156.5]),
    xz([-8.8, -145]),
    xz([8.2, -145]),
  ];
  const terrace = (outer, cx, cz) => {
    const small = outer.map(([x, z]) => [
      lerp(x, cx, 0.05),
      z + Math.sign(cz - z) * Math.min(2, Math.abs(cz - z)),
    ]);
    block(out, 'glass', small, FOOT, 49, RECESS, { roof: 'roof', roofColor: ROOF });
    if (tier < 1) return;
    for (const y of [24.6, 39.4, 49])
      block(out, 'stone', outer, y, y + 1.7, STONE, { roof: 'roof', roofColor: ROOF, under: true });
  };
  terrace(north, -6, -171);
  terrace(south, 0, 150);
  blade(out, tier > 1 ? BLADE_LOW : [BLADE_LOW[0], BLADE_LOW[2], BLADE_LOW[5]], 0.9, RED);
  blade(
    out,
    tier > 1 ? BLADE_MIDDLE : [BLADE_MIDDLE[0], BLADE_MIDDLE[2], BLADE_MIDDLE[5]],
    0.9,
    RED,
  );
  if (tier < 1) return;
  blade(out, tier > 1 ? BLADE_SOUTH : [BLADE_SOUTH[0], BLADE_SOUTH[3]], 0.9, RED);
  // Pale parapets and the light roof lane between the red wall and the rooftop houses.
  const lane = tier > 1 ? WALL.slice(4, 17) : [4, 8, 12, 16].map((i) => WALL[i]);
  for (let i = 0; i + 1 < lane.length; i++) {
    const [a, b] = [lane[i], lane[i + 1]];
    quad4(
      out,
      'roof',
      [a[0] + 2, SPINE_ROOF + 0.25, -a[1]],
      [b[0] + 2, SPINE_ROOF + 0.25, -b[1]],
      [7.6, SPINE_ROOF + 0.25, -b[1]],
      [7.6, SPINE_ROOF + 0.25, -a[1]],
      FOIL,
    );
  }
  const houses = tier > 1 ? 21 : 11;
  for (let i = 0; i < houses; i++) {
    const n = lerp(164, -166, i / (houses - 1));
    const e = lerp(9.2, 11, i / (houses - 1));
    const l = tier > 1 ? 4.6 : 8.4;
    const h = i % 3 === 1 ? 2.4 : 3.3;
    block(
      out,
      'red',
      [xz([e, n + l]), xz([e + 7, n + l]), xz([e + 7, n - l]), xz([e, n - l])],
      SPINE_ROOF,
      SPINE_ROOF + h,
      RED,
      { roof: 'roof', roofColor: ROOF },
    );
  }
  for (const [n0, n1, e0, e1] of [
    [218.5, 173, 3.6, 15],
    [-173, -206, 9.4, 18.4],
  ]) {
    abox(out, 'roof', [e0, END_ROOF, -n0], [e1, END_ROOF + 1.1, -n0 + 0.5], STONE, {
      bottom: false,
    });
    abox(
      out,
      'roof',
      [e0 + 2, END_ROOF, -(n0 + n1) / 2 - 9],
      [e1 - 2, END_ROOF + 1.8, -(n0 + n1) / 2 + 9],
      PLANT,
      { bottom: false },
    );
  }
  if (tier < 2) return;
  // Edge strips of the north end block, seen as shallow piers beside its plain face.
  for (const [a, b] of [
    [
      [16.03, 220.96],
      [2.09, 220.74],
    ],
    [
      [8.03, -208.85],
      [20.11, -208.74],
    ],
  ]) {
    const F = wallFace(xz(a), xz(b));
    fbox(out, 'red', F, -0.06, 1.3, FOOT, END_ROOF + 0.6, -0.4, 0.7, RED_DARK);
    fbox(out, 'red', F, F.length - 1.3, F.length + 0.06, FOOT, END_ROOF + 0.6, -0.4, 0.7, RED_DARK);
  }
  // Joints of the plain east front between the wings.
  for (const [a, b] of [
    [
      [18.12, 66.15],
      [16.95, 133],
    ],
    [
      [19.03, -19],
      [18.26, 42.6],
    ],
    [
      [19.57, -95.9],
      [19.03, -35],
    ],
    [
      [19.85, -170.2],
      [19.61, -109.5],
    ],
  ]) {
    const F = wallFace(xz(a), xz(b));
    for (let y = 9.8; y < 68; y += 8.4)
      quad4(
        out,
        'red',
        F.P(0.3, y, 0.05),
        F.P(F.length - 0.3, y, 0.05),
        F.P(F.length - 0.3, y + 0.35, 0.05),
        F.P(0.3, y + 0.35, 0.05),
        RED_DARK,
      );
  }
}

function drum(out, tier) {
  const pick =
    tier > 1
      ? DRUM
      : tier > 0
        ? DRUM.filter((_, i) => i % 2 === 0 || (i > 20 && i < 24))
        : [0, 4, 7, 10, 13, 16, 19, 21, 23].map((i) => DRUM[i]);
  const ring = outwardRing(pick.map(xz));
  block(out, 'bronze', ring, FOOT, DRUM_DECK, BRONZE, { roof: 'roof', roofColor: ROOF });
  // The rim is level with the roof in the north and rises toward the south and west.
  const top = ([, z]) => DRUM_DECK + 1.2 + 3 * Math.min(1, Math.max(0, (z + 176) / 34));
  const n = ring.length;
  const middle = [-60, -157];
  const inner = ring.map((p) =>
    between(p, middle, 0.9 / Math.hypot(p[0] - middle[0], p[1] - middle[1])),
  );
  const up = ([x, z], y) => [x, y, z];
  if (tier > 0)
    ring.forEach((a, i) => {
      const j = (i + 1) % n;
      const b = ring[j];
      // The entrance in the northwest stays open.
      const gap = (p) => p[0] < -86.8 && p[0] > -96 && p[1] > -179 && p[1] < -162;
      if (gap(a) && gap(b)) return;
      quad4(
        out,
        'bronze',
        up(a, DRUM_DECK),
        up(b, DRUM_DECK),
        up(b, top(b)),
        up(a, top(a)),
        BRONZE,
      );
      quad4(
        out,
        'bronze',
        up(inner[j], DRUM_DECK),
        up(inner[i], DRUM_DECK),
        up(inner[i], top(a)),
        up(inner[j], top(b)),
        RIM,
      );
      quad4(
        out,
        'bronze',
        up(a, top(a)),
        up(b, top(b)),
        up(inner[j], top(b)),
        up(inner[i], top(a)),
        RIM,
      );
      if (tier < 2) return;
      const F = wallFace(a, b);
      const m = Math.max(1, Math.round(F.length / 3.2));
      for (let k = 0; k < m; k++) {
        const u = (F.length * (k + 0.5)) / m;
        quad4(
          out,
          'bronze',
          F.P(u - 0.4, FOOT, 0.05),
          F.P(u + 0.4, FOOT, 0.05),
          F.P(u + 0.4, DRUM_DECK, 0.05),
          F.P(u - 0.4, DRUM_DECK, 0.05),
          BRONZE_DARK,
        );
      }
    });
  const screen = tier > 1 ? DRUM_SCREEN : [DRUM_SCREEN[0], DRUM_SCREEN[2], DRUM_SCREEN[4]];
  for (let i = 0; i + 1 < screen.length; i++) {
    const F = wallFace(xz(screen[i]), xz(screen[i + 1]));
    fbox(out, 'bronze', F, 0, F.length, FOOT, DRUM_DECK + 1.2, -0.6, 0, BRONZE);
    if (tier < 2) continue;
    for (let u = 1.6; u < F.length - 0.5; u += 3.2)
      quad4(
        out,
        'bronze',
        F.P(u - 0.4, FOOT, 0.05),
        F.P(u + 0.4, FOOT, 0.05),
        F.P(u + 0.4, DRUM_DECK, 0.05),
        F.P(u - 0.4, DRUM_DECK, 0.05),
        BRONZE_DARK,
      );
  }
}

function build(out, tier) {
  spine(out, tier);
  longWall(out, tier);
  for (const w of WINGS) {
    wing(out, w, tier);
    if (tier > 0 && w.canopy) canopy(out, w.canopy, tier);
  }
  if (tier > 0) canopy(out, [97.7, 115.6, 160.4, 182.7], tier);
  drum(out, tier);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
// The far level has no textures, joints or small windows. These factors, measured on rendered
// views of both levels, keep it as dark as the near ones.
const FAR = {
  red: [0.5, 0.49, 0.5],
  stone: [0.8, 0.79, 0.76],
  roof: [0.62, 0.61, 0.58],
  bronze: [0.86, 0.86, 0.86],
  glass: [0.47, 0.58, 0.66],
};
function farColors(out) {
  const tinted = (add) => (slot, ref, points, normal, uv, color) =>
    add.call(
      out,
      slot,
      ref,
      points,
      normal,
      uv,
      FAR[slot] ? color.map((v, i) => v * FAR[slot][i]) : color,
    );
  return {
    addQuad: tinted(out.addQuad),
    addTriangle: tinted(out.addTriangle),
    addConvexPolygon: tinted(out.addConvexPolygon),
  };
}
export const buildSkyline = (out) => build(farColors(out), 0);
