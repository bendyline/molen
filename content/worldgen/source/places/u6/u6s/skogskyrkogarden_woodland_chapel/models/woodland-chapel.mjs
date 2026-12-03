import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  shingles: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  chimney: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.94 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.57, metallic: 0.45 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.78, alphaMode: 'OPAQUE' },
};
const {
  axes: { u, v },
  extents: b,
} = site;
const XZ = (x, z) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const P = (x, z, y) => {
  const [px, pz] = XZ(x, z);
  return [px, y, pz];
};
const tones = {
  lime: rgb('ddd8ca'),
  wood: rgb('d1c8b2'),
  floor: rgb('939189'),
  base: rgb('7e7b71'),
  brick: rgb('545652'),
  dark: rgb('373a38'),
  door: rgb('292d2a'),
  glass: rgb('485651'),
  gold: rgb('d6a74a'),
  highlight: rgb('f4c969'),
  shade: rgb('b38135'),
};
const shingleTints = ['414748', '44494a', '414647', '44484b', '454847', '43484a'].map(rgb);
const stoneTints = ['96968e', '90928b', '929187', '968f82', '969185'].map(rgb);
const eave = 3.03,
  top = 9.18,
  porchZ = -3.28;
const body = { x0: b.x0 + 0.52, x1: b.x1 - 0.48, z0: porchZ, z1: b.z1 - 0.54 };
const et = { x0: b.x0 + 0.018, x1: b.x1 - 0.025, z0: b.z0 + 0.026, z1: b.z1 - 0.015 };
const floor = site.porchGrid;
function pavedGrade(x, z) {
  const n = floor.steps - 1;
  const dx = Math.min(n, Math.max(0, ((x - floor.x0) / (floor.x1 - floor.x0)) * n));
  const dz = Math.min(n, Math.max(0, ((z - floor.z0) / (floor.z1 - floor.z0)) * n));
  const i = Math.min(n - 1, Math.floor(dx)),
    j = Math.min(n - 1, Math.floor(dz));
  const mix = (a, b, t) => a + (b - a) * t;
  const y = (r, c) => floor.relativeHeights[r * floor.steps + c];
  return mix(mix(y(j, i), y(j, i + 1), dx - i), mix(y(j + 1, i), y(j + 1, i + 1), dx - i), dz - j);
}
const deck = pavedGrade(0, porchZ);
const ring = (x0, x1, z0, z1) => outwardRing([XZ(x0, z0), XZ(x0, z1), XZ(x1, z1), XZ(x1, z0)]);
const wallPanel = (out, role, F, u0, u1, y0, y1, d, c) =>
  quad4(out, role, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), c);
function box(out, role, x0, x1, z0, z1, y0, y1, color) {
  const r = ring(x0, x1, z0, z1);
  extrude(out, role, r, y0, y1, color, { top: false });
  fan(
    out,
    role,
    r.map(([x, z]) => [x, y1, z]),
    color,
  );
}
function platform(out, tier) {
  box(out, 'stone', body.x0, body.x1, body.z0, body.z1, -0.76, deck, tones.base);
  const nx = [4, 8, 15, 15][tier],
    nz = [3, 5, 9, 9][tier];
  const width = (floor.x1 - floor.x0) / nx,
    depth = (floor.z1 - floor.z0) / nz;
  const point = (x, z, lift = 0) => P(x, z, pavedGrade(x, z) + lift);
  const edge = (x, z, a, b) =>
    quad4(out, 'stone', P(x, z, -0.76), P(a, b, -0.76), point(a, b), point(x, z), tones.base);
  for (let i = 0; i < nx; i++) {
    const x = floor.x0 + i * width,
      a = x + width;
    edge(a, floor.z0, x, floor.z0);
    for (let j = 0; j < nz; j++) {
      const z = floor.z0 + j * depth,
        c = z + depth;
      quad4(out, 'stone', point(x, z), point(x, c), point(a, c), point(a, z), tones.floor);
      if (tier > 0)
        quad4(
          out,
          'stone',
          point(x + 0.009, z + 0.011, 0.014),
          point(x + 0.009, c - 0.011, 0.014),
          point(a - 0.009, c - 0.011, 0.014),
          point(a - 0.009, z + 0.011, 0.014),
          stoneTints[(2 * i + j * 3) % stoneTints.length],
        );
    }
  }
  for (let j = 0; j < nz; j++) {
    const z = floor.z0 + j * depth,
      c = z + depth;
    edge(floor.x0, z, floor.x0, c);
    edge(floor.x1, c, floor.x1, z);
  }
}
function columns(out, tier) {
  for (const x of [-5.37, -1.8, 1.79, 5.36])
    for (const z of [-8.66, -6.5, -4.43]) {
      const xy = XZ(x, z),
        n = [6, 9, 14, 20][tier];
      const ground = pavedGrade(x, z) + 0.006;
      const profile = [
        [ground, 0.202, 0.202],
        [ground + 0.133, 0.2, 0.2],
        [0.76, 0.192, 0.192],
        [2.02, 0.167, 0.167],
        [2.84, 0.142, 0.142],
        [2.94, 0.145, 0.145],
      ];
      const height = tier === 0 ? [profile[0], profile[3], profile.at(-1)] : profile;
      lathe(out, 'plaster', xy, height, n, tones.lime, { capTop: false });
      if (tier > 0)
        box(out, 'wood', x - 0.194, x + 0.194, z - 0.191, z + 0.191, 2.886, 3.013, tones.dark);
    }
}
function door(out, tier) {
  const F = facade(
    XZ(0, porchZ),
    u.map((a) => -a),
  );
  const width = 1.14;
  // The portico is open up to the closed double door in the chapel wall.
  fbox(out, 'iron', F, -1.23, 1.23, deck + 0.017, 2.87, -0.15, 0.025, tones.door);
  fbox(out, 'stone', F, -1.21, 1.21, deck, deck + 0.101, 0.016, 0.211, tones.floor);
  if (tier === 0) return;
  for (const a of [-width, 0, width])
    fbox(out, 'wood', F, a - 0.038, a + 0.038, deck + 0.073, 2.838, 0.014, 0.068, tones.dark);
  for (const y of [0.36, 0.99, 1.6, 2.24, 2.74]) {
    fbox(out, 'wood', F, -1.13, 1.13, y - 0.023, y + 0.023, 0.024, 0.061, tones.dark);
  }
  for (const side of [-1, 1]) {
    const a = side * 0.58;
    for (const y of [0.64, 1.32, 1.93, 2.54]) {
      if (tier > 1) {
        const diamond = [
          [-0.115, 0],
          [0, 0.12],
          [0.115, 0],
          [0, -0.11],
        ];
        for (let i = 0; i < diamond.length; i++) {
          const p = diamond[i],
            q = diamond[(i + 1) % diamond.length];
          beam(
            out,
            'iron',
            F.P(a + p[0], y + p[1], 0.07),
            F.P(a + q[0], y + q[1], 0.07),
            0.018,
            0.014,
            tones.base,
          );
        }
      }
    }
    fbox(
      out,
      'gold',
      F,
      side * 0.148 - 0.032,
      side * 0.148 + 0.032,
      1.27,
      1.33,
      0.055,
      0.083,
      tones.shade,
    );
  }
}
function rearWindow(out, F, mid, tier) {
  const lo = mid - 0.424,
    hi = mid + 0.424,
    y = 0.431,
    h = 1.212;
  wallPanel(out, 'iron', F, lo - 0.057, hi + 0.057, y - 0.059, h + 0.054, 0.011, tones.dark);
  wallPanel(out, 'glass', F, lo + 0.038, hi - 0.034, y + 0.042, h - 0.039, 0.027, tones.glass);
  if (tier === 0) return;
  for (const u of [lo, mid, hi])
    fbox(out, 'wood', F, u - 0.04, u + 0.04, y, h, 0.02, 0.069, tones.base);
  for (const w of [y, 0.847, h])
    fbox(out, 'wood', F, lo, hi, w - 0.041, w + 0.038, 0.022, 0.076, tones.base);
  fbox(out, 'stone', F, lo - 0.062, hi + 0.062, y - 0.089, y - 0.04, 0.005, 0.143, tones.base);
}
function chapelWalls(out, tier) {
  box(out, 'plaster', body.x0, body.x1, body.z0, body.z1, deck - 0.04, eave, tones.lime);
  const backFace = facade(XZ(0, body.z1), u),
    frontFace = facade(
      XZ(0, body.z0),
      u.map((a) => -a),
    );
  for (const x of [-4.28, 0, 4.22]) rearWindow(out, backFace, x, tier);
  if (tier > 1)
    fbox(
      out,
      'wood',
      frontFace,
      body.x0 + 0.025,
      body.x1 - 0.026,
      0.161,
      0.274,
      0.005,
      0.036,
      tones.wood,
    );
  door(out, tier);
}
function roofRing(y, x0, x1, z0, z1) {
  return [P(x0, z0, y), P(x0, z1, y), P(x1, z1, y), P(x1, z0, y)];
}
function roof(out, tier) {
  const a = roofRing(eave, et.x0, et.x1, et.z0, et.z1),
    b = roofRing(top, -0.071, 0.073, -0.54, 1.22);
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length,
      lo = a[i],
      right = a[j],
      high = b[i],
      cap = b[j];
    quad4(out, 'shingles', lo, right, cap, high, shingleTints[i]);
    if (tier >= 2) {
      const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t + (i === 1 ? 0.01 : 0));
      const n = tier === 2 ? 27 : 39;
      for (let k = 0; k < n; k++) {
        const s = k / n,
          t = (k + 0.37) / n;
        quad4(
          out,
          'shingles',
          mix(lo, high, s),
          mix(right, cap, s),
          mix(right, cap, t),
          mix(lo, high, t),
          shingleTints[(i + 2 * k) % shingleTints.length],
        );
      }
      beam(out, 'shingles', lo, high, 0.053, 0.033, shingleTints[i]);
    }
  }
  fan(out, 'wood', a.slice().reverse(), tones.wood);
  for (let i = 0; i < a.length; i++)
    beam(out, 'iron', a[i], a[(i + 1) % a.length], tier === 0 ? 0.08 : 0.122, 0.095, tones.dark);
  box(out, 'iron', -0.112, 0.12, -0.59, 1.24, top - 0.024, top + 0.083, tones.dark);
  const cap = [0.22, 0.27, 0.271, 0.239];
  box(out, 'chimney', 0.19, 1.16, 5.4, 6.6, 4.61, 8.99, tones.brick);
  box(out, 'chimney', 0.265, 1.088, 5.45, 6.55, 8.36, 9.49, tones.brick);
  box(out, 'iron', 0.155, 1.233, 5.365, 6.651, 9.444, 9.533, tones.dark);
  if (tier > 0) {
    box(out, 'iron', 0.066, 1.283, 5.32, 6.77, 4.96, 5.143, tones.base);
    box(out, 'chimney', 0.12, 1.22, 5.37, 6.68, 6.36, 6.515, tones.brick);
  }
  if (tier > 1) {
    for (const [x, z] of [
      [et.x0 + 0.36, body.z1 - 0.1],
      [et.x1 - 0.34, body.z1 - 0.11],
    ]) {
      beam(out, 'iron', P(x, z, 0.38), P(x, z, eave - 0.47), 0.071, 0.065, tones.dark);
      beam(
        out,
        'iron',
        P(x, z, eave - 0.47),
        P(x, z + 0.24, eave - 0.038),
        0.071,
        0.065,
        tones.dark,
      );
    }
    for (let i = 0; i < cap.length; i++)
      box(out, 'iron', 0.85, 0.904, 5.52, 6.57, 7.02 + cap[i] * i, 7.072 + cap[i] * i, tones.base);
  }
}
function angel(out, tier) {
  const y = 3.33;
  const roofZ = (height) => et.z0 + ((-0.54 - et.z0) * (height - eave)) / (top - eave);
  const points = (x, r, depth) => P(x, roofZ(y + r) - 0.24 + depth, y + r);
  if (tier === 0) {
    const a = points(-0.382, 0.23, 0.22),
      b = points(0.381, 0.23, 0.22),
      top = points(0, 0.62, 0.41);
    tri(out, 'gold', b, a, top, tones.gold);
    return;
  }
  const side = tier === 1 ? 6 : 10;
  const sculpt = (rows, center, c) => {
    const point = ([h, r, depth], index) => {
      const a = (2 * Math.PI * index) / side;
      return points(center + r * Math.cos(a), h, 0.154 + depth * Math.sin(a));
    };
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < side; i++)
        quad4(
          out,
          'gold',
          point(rows[j], i),
          point(rows[j + 1], i),
          point(rows[j + 1], i + 1),
          point(rows[j], i + 1),
          c,
        );
  };
  sculpt(
    [
      [-0.038, 0.045, 0.038],
      [0.139, 0.159, 0.071],
      [0.255, 0.138, 0.078],
      [0.43, 0.137, 0.08],
      [0.52, 0.064, 0.058],
    ],
    0,
    tones.gold,
  );
  sculpt(
    [
      [0.505, 0.034, 0.038],
      [0.548, 0.075, 0.055],
      [0.645, 0.08, 0.069],
      [0.697, 0.036, 0.03],
    ],
    0.02,
    tones.highlight,
  );
  beam(out, 'gold', points(0, -0.135, 0.216), points(0, 0.025, 0.324), 0.039, 0.039, tones.shade);
  for (const k of [-1, 1]) {
    const fanPoints = [
      points(k * 0.1, 0.422, 0.106),
      points(k * 0.266, 0.443, 0.147),
      points(k * 0.342, 0.312, 0.065),
      points(k * 0.414, 0.012, -0.049),
      points(k * 0.301, 0.035, -0.026),
      points(k * 0.21, 0.147, 0.034),
      points(k * 0.137, 0.219, 0.103),
    ];
    const pivot = points(k * 0.234, 0.249, 0.026);
    for (let i = 0; i < fanPoints.length; i++) {
      const p = fanPoints[i],
        q = fanPoints[(i + 1) % fanPoints.length];
      if (k > 0) tri(out, 'gold', p, q, pivot, tones.gold);
      else tri(out, 'gold', q, p, pivot, tones.gold);
    }
    beam(
      out,
      'gold',
      points(k * 0.083, 0.42, 0.073),
      points(k * 0.281, 0.286, -0.047),
      0.055,
      0.052,
      tones.highlight,
    );
    beam(
      out,
      'gold',
      points(k * 0.067, 0.154, 0.082),
      points(k * 0.104, -0.084, 0.026),
      0.061,
      0.053,
      tones.shade,
    );
    if (tier >= 2)
      for (let i = 0; i < 6; i++) {
        const f = i / 6;
        beam(
          out,
          'gold',
          points(k * (0.128 + 0.08 * f), 0.36, 0.013),
          points(k * (0.219 + 0.16 * f), 0.047 + 0.042 * f, -0.061),
          0.011,
          0.009,
          tones.highlight,
        );
      }
  }
}
function build(out, tier) {
  platform(out, tier);
  chapelWalls(out, tier);
  columns(out, tier);
  roof(out, tier);
  angel(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
