import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  shingles: { slot: 'roof', graph: 'siding_shingle', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.86 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark window glazing',
    roughness: 0.75,
  },
};
const [stone, pale, old, darkStone, boards, greyBoards, tiles, frame, glazing, black] = [
  'c7c1ad',
  'ddd1b8',
  'b2a992',
  'a4a091',
  '584537',
  '7b7b73',
  '694d3d',
  'bdb7a2',
  '3e4849',
  '2e3536',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const face = (a, b) => wallFace(Q(...a), Q(...b));
const rect = ([w, e, n, s]) => [
  [w, n],
  [w, s],
  [e, s],
  [e, n],
];
const volume = (out, slot, ring, base, top, color) =>
  extrude(
    withFootprintCaps(out),
    slot,
    outwardRing(ring.map((point) => Q(...point))),
    base,
    top,
    color,
    { bottom: true },
  );
const box = (out, slot, bounds, base, top, tint) =>
  volume(out, slot, rect(bounds), base, top, tint);
const shell = (out, slot, f, u0, u1, y0, y1, d0, d1, color) =>
  fbox(out, slot, f, u0, u1, y0, y1, d0, d1, color, { bottom: true });

const core = [-12.44, 12.4, -10.91, 11.045];
const rear = [-8.954, 8.678, -17.43, -10.91];
const porch = [-8.959, 8.674, 11.045, 17.607];
const balcony = [-3.9, 3.62, -3.63, 3.73];
const axis = -0.14;
export const columns = [-7.78, -4.72, -1.66, 1.39, 4.45, 7.51];
const columnZ = 16.66;
const eave = 10.62;

function ringFacades(bounds) {
  const r = rect(bounds);
  return r.map((point, i) => face(point, r[(i + 1) % r.length]));
}

function panel(out, f, u, y, w, h, level, small = false) {
  const width = level >= 2 ? (small ? 0.075 : 0.09) : 0;
  opening(out, f, u, y, w, h, {
    glassSlot: 'glazing',
    frameSlot: 'trim',
    glass: small ? black : glazing,
    frame,
    frameWidth: width,
    frameDepth: 0.115,
    d: 0.027,
    sill: level >= 1,
    mullions: level >= 2 && !small ? 1 : 0,
    transoms: level >= 2 && !small ? 3 : 0,
    mullionColor: frame,
  });
}

function windows(out, f, offsets, level, door = false) {
  for (const u of offsets) {
    if (door && Math.abs(u - f.length / 2) < 0.5) {
      shell(out, 'timber', f, u - 0.77, u + 0.77, 0.135, 3.27, -0.008, 0.048, rgb('524237'));
      if (level >= 2) {
        shell(out, 'trim', f, u - 0.93, u + 0.93, 3.27, 3.49, -0.03, 0.19, pale);
        shell(out, 'timber', f, u - 0.026, u + 0.026, 0.16, 3.3, 0.045, 0.097, rgb('796655'));
      }
    } else {
      panel(out, f, u, 0.99, 1.175, 2.38, level);
    }
    panel(out, f, u, 4.98, 1.11, 2.38, level);
  }
}

function body(out, level) {
  box(out, 'masonry', core, 0.18, eave, stone);
  box(out, 'masonry', rear, 0.18, eave, stone);
  volume(out, 'plinth', site.ring, -0.94, 0.23, darkStone);
  for (const bounds of [core, rear]) {
    const [w, e, n, s] = bounds;
    box(out, 'trim', [w - 0.15, e + 0.15, n - 0.15, s + 0.15], 0.12, 0.45, old);
    if (level >= 1) {
      box(out, 'trim', [w - 0.19, e + 0.19, n - 0.19, s + 0.19], 9.54, 9.73, pale);
      box(out, 'trim', [w - 0.25, e + 0.25, n - 0.25, s + 0.25], 10.21, 10.48, pale);
    }
    box(out, 'trim', [w - 0.4, e + 0.4, n - 0.4, s + 0.4], 10.42, 10.65, pale);
  }
  const street = face([-8.95, 11.045], [8.67, 11.045]);
  const back = face([8.678, -17.43], [-8.954, -17.43]);
  windows(out, street, [2.7, 5.76, 8.82, 11.87, 14.92], level, true);
  windows(out, back, [2.77, 5.77, 8.82, 11.87, 14.92], level, true);
  for (const f of [
    face([core[0], core[2]], [core[0], core[3]]),
    face([core[1], core[3]], [core[1], core[2]]),
  ]) {
    windows(out, f, [2.6, 6.7, 10.99, 15.3, 19.38], level);
    if (level >= 1)
      for (const u of [2.6, 6.7, 10.99, 15.3, 19.38])
        panel(out, f, u, 9.76, 0.77, 0.43, level, true);
  }
  for (const f of [
    face([rear[0], rear[2]], [rear[0], rear[3]]),
    face([rear[1], rear[3]], [rear[1], rear[2]]),
  ]) {
    windows(out, f, [3.25], level);
  }
  for (const f of [
    face([core[0], core[3]], [porch[0], core[3]]),
    face([porch[1], core[3]], [core[1], core[3]]),
    face([rear[0], core[2]], [core[0], core[2]]),
    face([core[1], core[2]], [rear[1], core[2]]),
  ]) {
    windows(out, f, [f.length / 2], level);
  }
}

function roofBand(out, slot, foot, crest, base, top, tint) {
  const lo = rect(foot),
    hi = rect(crest);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(
      out,
      slot,
      P(lo[i][0], base, lo[i][1]),
      P(lo[j][0], base, lo[j][1]),
      P(hi[j][0], top, hi[j][1]),
      P(hi[i][0], top, hi[i][1]),
      tint,
    );
  }
}

function gable(out, front, w, e, near, far, low, high, level) {
  const mid = (w + e) / 2,
    section = front ? 1 : -1;
  const rank = front ? tiles : boards;
  const a = P(w, low, near),
    b = P(e, low, near),
    tip = P(mid, high, near);
  const into = P(mid, high, far);
  const outer = near + section * 0.23;
  const W = w - 0.39,
    E = e + 0.39,
    base = low - 0.195;
  const aa = P(W, base, outer),
    bb = P(E, base, outer),
    tt = P(mid, high + 0.035, outer);
  const cc = P(W, base, far),
    dd = P(E, base, far);
  tri(out, 'masonry', ...(front ? [a, b, tip] : [b, a, tip]), stone);
  for (const [verts, tint] of [
    [[aa, tt, into, cc], rank],
    [[tt, bb, dd, into], rank],
  ]) {
    quad4(out, front ? 'tile' : 'shingles', ...(front ? verts : verts.toReversed()), tint);
  }
  for (const x of [W, E]) {
    const fascia = front ? outer + 0.018 : outer - 0.018;
    beam(out, 'trim', P(x, base - 0.045, fascia), P(mid, high - 0.155, fascia), 0.18, 0.13, pale);
    if (level >= 1)
      beam(out, 'trim', P(x, base - 0.27, fascia), P(mid, high - 0.37, fascia), 0.14, 0.083, old);
  }
}

function tympanumWindow(out, f, y, r, level, semicircle = false) {
  const n = [12, 18, 24, 42][level],
    u = f.length / 2;
  const max = semicircle ? Math.PI : 2 * Math.PI;
  const point = (radius, i, d) =>
    f.P(u + radius * Math.cos((max * i) / n), y + radius * Math.sin((max * i) / n), d);
  const ring = Array.from({ length: n + 1 }, (_, i) => point(r, i, 0.043));
  if (!semicircle) ring.pop();
  fan(out, 'glazing', ring, black);
  if (level >= 1)
    for (let i = 0; i < n; i++) {
      quad4(
        out,
        'trim',
        point(r, i, 0.048),
        point(r + 0.13, i, 0.049),
        point(r + 0.13, i + 1, 0.049),
        point(r, i + 1, 0.048),
        pale,
      );
    }
  if (semicircle && level >= 2) {
    for (let i = 1; i < 5; i++)
      beam(out, 'trim', f.P(u, y, 0.072), point(r, (i * n) / 5, 0.072), 0.034, 0.026, frame);
    shell(out, 'trim', f, u - r - 0.07, u + r + 0.07, y - 0.07, y + 0.045, 0.04, 0.154, frame);
  }
}

function chimney(out, x, z, y, level) {
  box(out, 'masonry', [x - 0.51, x + 0.51, z - 0.43, z + 0.43], y, y + 2.7, stone);
  box(out, 'trim', [x - 0.63, x + 0.63, z - 0.53, z + 0.53], y + 2.61, y + 2.82, old);
  if (level >= 2)
    box(out, 'plinth', [x - 0.31, x + 0.31, z - 0.24, z + 0.24], y + 2.81, y + 2.86, darkStone);
}

function roof(out, level) {
  const hip = [-12.93, 12.91, -11.42, 11.59];
  roofBand(out, 'shingles', hip, [-10.53, 10.37, -9.46, 9.71], 10.65, 12.21, boards);
  roofBand(out, 'shingles', [-10.53, 10.37, -9.46, 9.71], balcony, 12.21, 18.12, boards);
  box(out, 'shingles', balcony, 18.1, 20.58, greyBoards);
  box(out, 'trim', [-4.04, 3.76, -3.77, 3.87], 18.2, 18.39, old);
  box(out, 'trim', [-4.13, 3.85, -3.86, 3.96], 20.43, 20.61, pale);
  roofBand(
    out,
    'shingles',
    [-4.23, 3.95, -3.96, 4.06],
    [axis - 0.27, axis + 0.27, -0.27, 0.36],
    20.6,
    22.71,
    boards,
  );
  box(out, 'tile', [axis - 0.28, axis + 0.28, -0.28, 0.37], 22.7, 22.84, tiles);
  for (const f of ringFacades(balcony))
    for (const p of [0.19, 0.5, 0.81]) panel(out, f, f.length * p, 18.86, 0.75, 1.05, level, true);
  gable(out, true, porch[0], porch[1], porch[3], 1.37, 10.69, 14.57, level);
  gable(out, false, rear[0], rear[1], rear[2], -1.37, 10.69, 14.37, level);
  tympanumWindow(out, face([porch[0], porch[3]], [porch[1], porch[3]]), 12.47, 0.89, level);
  tympanumWindow(out, face([rear[1], rear[2]], [rear[0], rear[2]]), 12.08, 1.34, level, true);
  for (const x of [-9.8, 9.54]) {
    chimney(out, x, 6.44, 12.25, level);
    if (level >= 1) chimney(out, x, -6.39, 12.25, level);
  }
  if (level >= 1)
    lathe(
      out,
      'trim',
      Q(axis, 0.04),
      [
        [22.8, 0.093, 0.093],
        [23.16, 0.032, 0.032],
        [23.82, 0.018, 0.018],
      ],
      6,
      old,
    );
}

function column(out, x, level) {
  const r = 0.71,
    sides = [6, 10, 14, 22][level],
    count = [3, 6, 9, 9][level];
  const center = Q(x, columnZ);
  lathe(
    out,
    'trim',
    center,
    [
      [0.27, r, r],
      [9.27, 0.61, 0.61],
    ],
    sides,
    pale,
    { capTop: false },
  );
  box(out, 'trim', [x - 0.83, x + 0.83, columnZ - 0.83, columnZ + 0.83], 0.2, 0.46, old);
  for (let i = 0; i < count; i++) {
    const y = 0.69 + (i * 8.47) / count,
      s = 0.79 - (0.061 * i) / (count - 1),
      top = y + (0.57 + 0.035 * (i % 2));
    box(out, 'trim', [x - s, x + s, columnZ - s, columnZ + s], y, top, i % 3 === 1 ? old : pale);
    if (level >= 2)
      box(
        out,
        'trim',
        [x - s - 0.025, x + s + 0.025, columnZ - s - 0.025, columnZ + s + 0.025],
        top - 0.05,
        top + 0.015,
        pale,
      );
    if (level === 3)
      lathe(
        out,
        'trim',
        center,
        [
          [top + 0.05, r - (0.061 * i) / (count - 1), r - (0.061 * i) / (count - 1)],
          [top + 0.09, r - (0.042 * i) / (count - 1), r - (0.042 * i) / (count - 1)],
        ],
        sides,
        old,
        { capTop: false },
      );
  }
  box(out, 'trim', [x - 0.8, x + 0.8, columnZ - 0.8, columnZ + 0.8], 8.89, 9.27, pale);
  if (level >= 1)
    box(out, 'trim', [x - 0.92, x + 0.92, columnZ - 0.9, columnZ + 0.9], 9.14, 9.46, pale);
}

function porchDetail(out, level) {
  const [w, e, n, s] = porch;
  for (const x of columns) column(out, x, level);
  box(out, 'plinth', [w, e, n, s], -0.12, 0.25, old);
  box(out, 'trim', [w - 0.1, e + 0.1, n, s + 0.13], -0.03, 0.098, pale);
  box(out, 'trim', [w - 0.14, e + 0.14, s - 1.88, s + 0.225], 9.36, 9.67, pale);
  box(out, 'masonry', [w - 0.15, e + 0.15, n, s + 0.16], 9.64, 10.39, stone);
  box(out, 'trim', [w - 0.32, e + 0.32, n, s + 0.28], 10.36, 10.67, pale);
  const f = face([w, s], [e, s]);
  if (level >= 1) {
    for (let i = 0; i < 13; i++) {
      const x = (f.length * (i + 0.3)) / 12.62;
      shell(out, 'trim', f, x - 0.21, x + 0.21, 9.69, 10.35, 0.16, 0.26, pale);
      if (level >= 2)
        for (const d of [-0.131, 0, 0.131])
          shell(out, 'trim', f, x + d - 0.028, x + d + 0.028, 9.73, 10.32, 0.261, 0.315, old);
    }
    const count = level >= 2 ? 47 : 23;
    for (let i = 0; i < count; i++) {
      const x = (f.length * (i + 0.5)) / count;
      shell(out, 'trim', f, x - 0.095, x + 0.095, 10.37, 10.53, 0.26, 0.355, pale);
    }
  }
  if (level === 3) {
    for (let ix = 0; ix < 13; ix++)
      for (let iz = 0; iz < 5; iz++) {
        const x = w + 0.31 + (ix * (e - w - 0.64)) / 12;
        const z = n + 0.37 + (iz * (s - n - 0.74)) / 4;
        box(out, 'trim', [x - 0.43, x + 0.43, z - 0.4, z + 0.4], 9.588, 9.644, old);
      }
  }
}

function build(out, level) {
  body(out, level);
  roof(out, level);
  porchDetail(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
