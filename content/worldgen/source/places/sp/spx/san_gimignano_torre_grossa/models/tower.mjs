import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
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
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.82 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark recessed tower openings',
    roughness: 0.77,
  },
};
const [mortar, sunlit, old, crown, trim, roof, interior, shadow, glass, bell, metal] = [
  '96917f',
  'a6a18e',
  '8c8270',
  'aba18a',
  'b9ab90',
  '8e5c40',
  '777363',
  '3c392f',
  '53534d',
  '615845',
  '48433a',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const face = (a, b) => wallFace(Q(...a), Q(...b));
const shell = (o, s, f, u0, u1, y0, y1, d0, d1, c) =>
  fbox(o, s, f, u0, u1, y0, y1, d0, d1, c, { bottom: true });
const poly = (o, s, ring, y0, y1, c) =>
  extrude(withFootprintCaps(o), s, outwardRing(ring.map((v) => Q(...v))), y0, y1, c, {
    bottom: true,
  });
const rect = ([w, e, n, s]) => [
  [w, n],
  [w, s],
  [e, s],
  [e, n],
];
const box = (o, s, bounds, y0, y1, c) => poly(o, s, rect(bounds), y0, y1, c);
const ringFaces = (ring) => ring.map((p, i) => face(p, ring[(i + 1) % ring.length]));
const controls = site.ring;
const pSouthEast = controls[0],
  pSouthWest = controls[2],
  pNorthWest = controls[3],
  pNorthEast = controls[5];
const sides = [
  face(pSouthWest, pSouthEast),
  face(pSouthEast, pNorthEast),
  face(pNorthEast, pNorthWest),
  face(pNorthWest, pSouthWest),
];
const [southPortal, northPortal] = site.passageCenterline;
export const roadHalfWidth = 1.72;
const spring = 3.08,
  shallow = 7.9;

function profile(f, span, y, offset, depth = 0) {
  return span.map(([u, h]) => f.P(u + offset, y + h, depth));
}

function vaultMouth(o, f, u, level) {
  const r = roadHalfWidth;
  const samples = roundArch(r, [5, 8, 13, 19][level]);
  const inside = profile(f, samples, spring, u);
  const top = profile(
    f,
    samples.map(([x]) => [x, 0]),
    shallow,
    u,
  );
  for (let i = 1; i < samples.length; i++)
    quad4(o, 'stone', inside[i - 1], inside[i], top[i], top[i - 1], mortar);
  if (level >= 1) {
    const outline = profile(f, samples, spring, u, 0.047);
    beamPath(o, 'trim', outline, 0.215, 0.15, trim);
    for (const x of [-r, r])
      shell(o, 'trim', f, u + x - 0.09, u + x + 0.09, 0.03, spring, -0.02, 0.12, trim);
  }
  return inside;
}

function passage(o, level) {
  const r = roadHalfWidth;
  const [[sx, sz], [nx, nz]] = [southPortal, northPortal];
  const leftAtSouth = [sx - r, sz + 0.022],
    rightAtSouth = [sx + r, sz + 0.02];
  const leftAtNorth = [nx - r, nz - 0.048],
    rightAtNorth = [nx + r, nz - 0.047];
  poly(
    o,
    'stone',
    [pSouthWest, controls[1], leftAtSouth, leftAtNorth, controls[4], pNorthWest],
    -1.32,
    shallow,
    mortar,
  );
  poly(o, 'stone', [pSouthEast, rightAtSouth, rightAtNorth, pNorthEast], -1.32, shallow, mortar);
  const s = face(leftAtSouth, rightAtSouth),
    n = face(rightAtNorth, leftAtNorth);
  const southArch = vaultMouth(o, s, s.length / 2, level),
    northArch = vaultMouth(o, n, n.length / 2, level).reverse();
  for (let i = 1; i < southArch.length; i++)
    quad4(o, 'paving', southArch[i], southArch[i - 1], northArch[i - 1], northArch[i], interior);
}

function shaftWindows(o, f, index, level) {
  // The north face overlooks the cathedral steps. The south face has one large upper light.
  const layouts = [
    [[0.51, 35.0, 1.22, 1.68]],
    [
      [0.53, 17.5, 0.76, 1.52],
      [0.53, 25, 0.8, 1.39],
      [0.47, 36.2, 1.03, 1.61],
    ],
    [
      [0.54, 9.9, 0.25, 1.17],
      [0.53, 14.03, 1.17, 1.89],
      [0.51, 21.36, 1.14, 1.88],
      [0.48, 26.16, 1.07, 1.84],
      [0.47, 29.96, 0.22, 1.25],
      [0.43, 35.31, 0.24, 1.06],
      [0.47, 38.68, 1.11, 1.49],
    ],
    [
      [0.47, 12.29, 0.96, 1.37],
      [0.47, 19.9, 0.89, 1.77],
      [0.48, 36.33, 0.98, 1.55],
    ],
  ];
  for (const [frac, y, w, h] of layouts[index]) {
    const u = f.length * frac,
      head = w < 0.4 ? 'flat' : 'round';
    if (level === 0) {
      quad4(
        o,
        'glass',
        f.P(u - w / 2, y, 0.032),
        f.P(u + w / 2, y, 0.032),
        f.P(u + w / 2, y + h, 0.032),
        f.P(u - w / 2, y + h, 0.032),
        glass,
      );
      continue;
    }
    opening(o, f, u, y, w, h, {
      head,
      glassSlot: 'glass',
      frameSlot: 'trim',
      glass: w < 0.4 ? shadow : glass,
      frame: old,
      frameWidth: level >= 2 ? 0.1 : 0,
      frameDepth: 0.11,
      d: 0.025,
      sill: w > 0.4,
    });
  }
}

function fabric(o, f, index, level) {
  if (level < 2) return;
  const found = level === 2 ? 14 : 32;
  const tones = [rgb('948c79'), rgb('958d7c'), rgb('a99d85'), rgb('ad9f8b'), rgb('9f9b8d')];
  for (let i = 0; i < found; i++) {
    const x = ((i * 43 + index * 23) % 127) / 127,
      y = 9.31 + ((i * 37 + index * 29) % 117) * 0.284;
    const u = 0.43 + x * (f.length - 0.86),
      w = 0.14 + ((i * 13 + index) % 21) * 0.014;
    const c = tones[(i + index) % tones.length];
    shell(o, 'stone', f, u - w / 2, u + w / 2, y, y + 0.19, 0.004, 0.021, c);
  }
  for (let i = 0; i < (level === 3 ? 35 : 13); i++) {
    const frac = ((i * 13 + index * 17) % 67) / 69,
      y = 9.79 + ((i * 9 + index * 19) % 79) * 0.409;
    const u = 0.61 + frac * (f.length - 1.22);
    shell(o, 'glass', f, u - 0.084, u + 0.084, y, y + 0.16, 0.022, 0.034, shadow);
  }
}

function machicolation(o, f, u, w, level) {
  const h = 44.42,
    r = w * 0.49;
  const path = pointedArch(r, 0.59, [1, 3, 6, 8][level]);
  const front = profile(f, path, h, u, 0.254);
  const back = profile(f, path, h, u, 0.025);
  for (let i = 1; i < path.length; i++) {
    const [a] = path[i - 1],
      [b] = path[i];
    quad4(
      o,
      'trim',
      front[i - 1],
      front[i],
      f.P(u + b, 45.22, 0.254),
      f.P(u + a, 45.22, 0.254),
      crown,
    );
    quad4(o, 'paving', front[i], front[i - 1], back[i - 1], back[i], old);
  }
}

function parapet(o, level) {
  const deck = [-4.96, 4.64, -5.84, 5.87];
  box(o, 'stone', deck, 45.07, 46.02, crown);
  box(o, 'paving', [-5.06, 4.74, -5.94, 5.95], 45.91, 46.13, old);
  for (const f of ringFaces(rect(deck))) {
    shell(o, 'stone', f, 0, f.length, 46.09, 48.27, -0.48, 0, crown);
    shell(o, 'trim', f, -0.01, f.length + 0.01, 48.18, 48.43, -0.52, 0.102, trim);
    const n = f.length > 10.0 ? 10 : 8,
      stride = f.length / n;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * stride;
      machicolation(o, f, u, stride * 0.88, level);
      if (level >= 1) {
        shell(
          o,
          'trim',
          f,
          u - stride * 0.51,
          u - stride * 0.37,
          43.84,
          45.18,
          -0.17,
          0.272,
          crown,
        );
        shell(o, 'trim', f, u - stride * 0.52, u - stride * 0.34, 43.78, 44.02, -0.15, 0.265, old);
      }
    }
  }
}

function bellOpening(o, f, r, spring, rise, level, pointed) {
  const mid = f.length / 2,
    y0 = 47.99,
    cap = 51.93,
    depth = -0.38;
  shell(o, 'stone', f, 0, mid - r, y0, cap, depth, 0, sunlit);
  shell(o, 'stone', f, mid + r, f.length, y0, cap, depth, 0, sunlit);
  const samples = pointed
    ? pointedArch(r, rise, [2, 4, 7, 12][level])
    : roundArch(r, [5, 9, 14, 24][level]);
  const front = profile(f, samples, spring, mid),
    back = profile(f, samples, spring, mid, depth);
  for (let i = 1; i < samples.length; i++) {
    const [a] = samples[i - 1],
      [b] = samples[i];
    quad4(o, 'stone', front[i - 1], front[i], f.P(mid + b, cap), f.P(mid + a, cap), sunlit);
    quad4(
      o,
      'stone',
      back[i],
      back[i - 1],
      f.P(mid + a, cap, depth),
      f.P(mid + b, cap, depth),
      interior,
    );
    quad4(o, 'trim', front[i], front[i - 1], back[i - 1], back[i], old);
  }
  for (const sign of [-1, 1]) {
    const x = mid + sign * r,
      v = [f.P(x, y0), f.P(x, y0, depth), f.P(x, spring, depth), f.P(x, spring)];
    quad4(o, 'paving', ...(sign < 0 ? v : v.toReversed()), interior);
  }
  if (level >= 1)
    beamPath(
      o,
      'trim',
      front.map(([x, y, z]) => [x + f.normal[0] * 0.046, y, z + f.normal[1] * 0.046]),
      0.145,
      0.124,
      trim,
    );
}

function roofPanel(o, start, end, y0, y1) {
  const lo = rect(start),
    hi = rect(end);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      p = lo[i],
      q = lo[j],
      r = hi[j],
      s = hi[i];
    const upper = [P(p[0], y0, p[1]), P(q[0], y0, q[1]), P(r[0], y1, r[1]), P(s[0], y1, s[1])];
    quad4(o, 'tile', ...upper, roof);
  }
}

function belfry(o, level) {
  const court = [-3.63, 3.8, -3.88, 3.93],
    outer = [-3.8, 3.97, -4.02, 4.1];
  const caps = [-0.065, 0.09, -3.7, 3.74];
  for (const [i, f] of ringFaces(rect(court)).entries()) {
    const broad = i === 1;
    bellOpening(
      o,
      f,
      broad ? 2.39 : 1.05,
      broad ? 48.88 : 49.77,
      broad ? 2.64 : 1.05,
      level,
      broad,
    );
  }
  box(o, 'timber', outer, 51.87, 52.15, old);
  roofPanel(o, outer, caps, 52.16, 52.44);
  box(o, 'tile', caps, 52.4, 52.47, roof);
  beam(o, 'timber', P(-3.28, 50.71, 0.16), P(3.43, 50.71, 0.16), 0.37, 0.42, interior);
  beam(o, 'timber', P(-0.18, 50.24, -2.8), P(-0.18, 50.24, 2.95), 0.25, 0.31, interior);
  const axis = Q(-0.16, 0.1);
  const profile = [
    [48.17, 0.91, 0.91],
    [48.33, 0.93, 0.93],
    [48.62, 0.75, 0.75],
    [49.38, 0.58, 0.58],
    [49.63, 0.48, 0.48],
    [49.82, 0.25, 0.25],
  ];
  lathe(
    o,
    'bronze',
    axis,
    level >= 1 ? profile : [profile[0], profile[3], profile[5]],
    [8, 14, 22, 34][level],
    bell,
    { capBottom: true },
  );
  const corner = Q(3.19, 2.95);
  lathe(
    o,
    'stone',
    corner,
    [
      [51.89, 0.93, 0.93],
      [53.89, 0.21, 0.21],
      [54, 0.12, 0.12],
    ],
    level >= 2 ? 7 : 5,
    old,
  );
  if (level >= 2) {
    beam(o, 'bronze', P(3.19, 53.95, 2.95), P(3.19, 54.29, 2.95), 0.05, 0.053, metal);
    for (const f of ringFaces(rect([-4.06, 4.11, -5.42, 5.38]))) {
      for (const r of [0.08, 0.82])
        shell(o, 'bronze', f, 0, f.length, 47.62 + r, 47.66 + r, 0.015, 0.052, metal);
      const n = Math.round(f.length / 0.56);
      for (let i = 0; i <= n; i++) {
        const u = (f.length * i) / n;
        shell(o, 'bronze', f, u - 0.025, u + 0.025, 47.65, 48.46, -0.01, 0.076, metal);
      }
    }
  }
}

function build(o, level) {
  passage(o, level);
  poly(o, 'stone', controls, shallow - 0.035, 45.43, mortar);
  for (const [i, f] of sides.entries()) {
    shaftWindows(o, f, i, level);
    fabric(o, f, i, level);
  }
  parapet(o, level);
  belfry(o, level);
}

export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
