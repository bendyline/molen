import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  rubble: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
  relief: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
};

const sand = rgb('b28c64');
const pale = rgb('c0a181');
const ochre = rgb('a78460');
const deep = rgb('6a5140');
const door = rgb('9b6d57');
/** The minaret goes this deep, below the court in front of its plinth. */
const FOOT = -2.4;
/** Ruin walls and pier stubs go this far below the ground beside them. */
const FEET = 1;
const rubble = ['b19878', 'ac9376', 'a58b6d', 'c0a787'].map(rgb);
const [ex, ez] = site.east;
const [sx, sz] = site.south;
const plan = (x, z) => [ex * x + sx * z, ez * x + sz * z];
const point = (x, y, z) => {
  const [u, v] = plan(x, z);
  return [u, y, v];
};
const rect = (x0, x1, z0, z1) =>
  outwardRing([plan(x0, z0), plan(x1, z0), plan(x1, z1), plan(x0, z1)]);
const box = (out, slot, x0, x1, z0, z1, y0, y1, color) =>
  extrude(out, slot, rect(x0, x1, z0, z1), y0, y1, color);

const gridRows = [];
for (const {
  along: [x, z],
  height,
} of site.terrainSamples) {
  if (x === -27.5) gridRows.push({ z, height: [] });
  gridRows.at(-1).height.push(height - site.terrainDatum);
}
function terrainY(x, z) {
  const section = x < 0 ? 0 : 1;
  const t = Math.max(0, Math.min(1, (x + (section === 0 ? 27.5 : 0)) / 27.5));
  const sample = (row) => row.height[section] * (1 - t) + row.height[section + 1] * t;
  const high = gridRows.findIndex((row) => z <= row.z);
  if (high === 0) return sample(gridRows[0]);
  if (high < 0) return sample(gridRows.at(-1));
  const low = gridRows[high - 1],
    top = gridRows[high];
  const s = (z - low.z) / (top.z - low.z);
  return sample(low) * (1 - s) + sample(top) * s;
}

function actualArchedReveal(out, F, u, width, spring, head, level) {
  const shape = roundArch(width, level < 2 ? 5 : 10);
  const scale = (head - spring) / width;
  for (let i = 1; i < shape.length; i++) {
    const [a, yA] = shape[i - 1],
      [b, yB] = shape[i];
    const A = F.P(u + a, spring + yA * scale);
    const B = F.P(u + b, spring + yB * scale);
    const C = F.P(u + b, head + 0.25);
    const D = F.P(u + a, head + 0.25);
    quad4(out, 'ashlar', A, B, C, D, sand);
    quad4(
      out,
      'relief',
      B,
      A,
      F.P(u + a, spring + yA * scale, -0.78),
      F.P(u + b, spring + yB * scale, -0.78),
      ochre,
    );
  }
}

function frontElevation(out, F, level) {
  const u = F.length / 2;
  const half = 0.8,
    base = FOOT,
    top = 24.53;
  fbox(out, 'ashlar', F, 0, u - half, base, top, -0.81, 0, sand);
  fbox(out, 'ashlar', F, u + half, F.length, base, top, -0.81, 0, sand);
  for (const [a, b] of [
    [base, 8.15],
    [10.92, 12.32],
    [14.49, 15.9],
    [18.21, top],
  ]) {
    fbox(out, 'ashlar', F, u - half, u + half, a, b, -0.81, 0, sand, { bottom: true });
  }
  actualArchedReveal(out, F, u, half, 9.91, 10.67, level);
  fbox(out, 'relief', F, u - half, u + half, 8.15, 18.47, -2.81, -2.65, deep);
  opening(out, F, u, 0.37, 1.72, 3.31, {
    head: 'tudor',
    rise: 0.54,
    glassSlot: 'door',
    frameSlot: 'relief',
    glass: door,
    frame: pale,
    frameWidth: 0.16,
    frameDepth: 0.18,
  });
  if (level > 0) {
    fbox(out, 'relief', F, u - 0.69, u + 0.69, 3.9, 4.19, 0.018, 0.12, pale);
    for (const side of [-1, 1]) {
      const v = u + side * 2.21;
      for (const [y, height, w] of [
        [8.14, 6.15, 0.64],
        [15.5, 3.04, 0.65],
        [19.72, 2.45, 0.68],
      ]) {
        opening(out, F, v, y, w, height, {
          head: 'round',
          glassSlot: 'relief',
          frameSlot: 'relief',
          glass: ochre,
          frame: pale,
          frameWidth: 0.1,
          frameDepth: 0.078,
          sill: false,
          d: 0.011,
        });
      }
    }
    const arc = roundArch(1.02, level > 1 ? 9 : 5);
    for (const d of [-1.04, 1.04])
      beam(out, 'relief', F.P(u + d, 8.18, 0.07), F.P(u + d, 21.4, 0.07), 0.115, 0.13, pale);
    for (let i = 1; i < arc.length; i++) {
      const [a, ap] = arc[i - 1],
        [b, bp] = arc[i];
      beam(
        out,
        'relief',
        F.P(u + a, 21.4 + ap, 0.07),
        F.P(u + b, 21.4 + bp, 0.07),
        0.105,
        0.13,
        pale,
      );
    }
  }
  if (level < 2) return;
  for (const [y, h] of [
    [5.77, 0.97],
    [19.07, 1.04],
  ]) {
    fbox(out, 'relief', F, u - 1.82, u - 1.73, y, y + h, 0.01, 0.051, deep);
  }
  for (let i = 0; i < 5; i++) {
    const x = u - 0.52 + i * 0.235;
    beam(out, 'relief', F.P(x, 3.94, 0.131), F.P(x + 0.074, 4.12, 0.131), 0.034, 0.043, ochre);
  }
}

function tower(out, level) {
  box(out, 'ashlar', -3.25, -2.36, -3.25, 2.44, FOOT, 24.53, ochre);
  box(out, 'ashlar', 2.36, 3.25, -3.25, 2.44, FOOT, 24.53, sand);
  box(out, 'ashlar', -2.36, 2.36, -3.25, -2.34, FOOT, 24.53, sand);
  const face = wallFace(plan(-3.25, 3.25), plan(3.25, 3.25));
  frontElevation(out, face, level);
  box(out, 'rubble', -3.23, 3.24, -3.23, 3.24, 24.17, 24.58, ochre);
  const n = level < 2 ? 4 : 10;
  for (let i = 0; i < n; i++) {
    const u = -3.24 + (6.48 * i) / n,
      w = 6.48 / n;
    for (const side of [-1, 1]) {
      const h = 24.62 + Math.sin(i * 2.33 + side) * 0.095;
      const min = side < 0 ? -3.22 : 2.74,
        max = side < 0 ? -2.74 : 3.22;
      box(
        out,
        'rubble',
        u,
        u + w - 0.017,
        min,
        max,
        24.47,
        h,
        rubble[(i + (side < 0 ? 1 : 0)) % rubble.length],
      );
    }
  }
}

/** The plinth at the foot of the minaret and the steps from the court up to its door. */
function plinth(out, level) {
  box(out, 'rubble', -6.1, 6.9, -2.5, 4.15, FOOT, 0, rubble[0]);
  if (level === 0) return;
  const rise = 0.2,
    tread = 0.3;
  for (let i = 1; i <= 5; i++) {
    const z = 4.15 + (i - 1) * tread;
    box(out, 'relief', -1.2, 1.2, z, z + tread, FOOT, -i * rise, pale);
  }
  box(out, 'relief', -1.15, 1.15, 3.25, 3.86, -0.1, 0.185, pale);
  box(out, 'relief', -1.15, 1.15, 3.25, 3.55, -0.1, 0.37, pale);
}

function wallSegment(out, a, b, height, width, variant) {
  const y0 = terrainY(...a),
    y1 = terrainY(...b);
  beam(
    out,
    'rubble',
    point(a[0], y0 + (height - FEET) / 2, a[1]),
    point(b[0], y1 + (height - FEET) / 2, b[1]),
    width,
    height + FEET,
    rubble[variant % rubble.length],
  );
}

function connectedRuins(out, level) {
  const walls = [
    [
      [-27.53, -2.5],
      [-3.28, -2.5],
    ],
    [
      [3.28, -2.5],
      [27.53, -2.5],
    ],
    [
      [-27.53, -2.5],
      [-28.3, 19.4],
    ],
    [
      [-28.56, 22.36],
      [-29.84, 58.97],
    ],
    [
      [27.53, -2.5],
      [27.5, 18.9],
    ],
    [
      [27.5, 21.86],
      [27.46, 60.98],
    ],
    [
      [-29.84, 58.97],
      [-22.9, 59.22],
    ],
    [
      [-22.9, 59.22],
      [-2.8, 59.92],
    ],
    [
      [2.65, 60.12],
      [27.46, 60.98],
    ],
    [
      [-27.9, 25.35],
      [-7.5, 25.35],
    ],
    [
      [7.5, 25.35],
      [27.1, 25.35],
    ],
    [
      [-10.2, 58.68],
      [-10.5, 52.7],
    ],
    [
      [10.45, 58.68],
      [10.71, 51.58],
    ],
  ];
  for (const [i, [a, b]] of walls.entries()) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.ceil(length / [11, 5, 3, 2][level]);
    for (let k = 0; k < n; k++) {
      const q = (t) => a.map((v, j) => v + (b[j] - v) * t);
      const height = 0.56 + (1 + Math.sin(i * 1.97 + k * 1.57)) * 0.35;
      wallSegment(out, q(k / n), q((k + 0.97) / n), height, i < 2 ? 1.24 : 0.98, i + k);
    }
  }
  for (let r = 0; r < 8; r++) {
    const z = 28.58 + r * 3.63;
    for (let c = 0; c < 12; c++) {
      if (level === 0 && (c % 3 || r % 2)) continue;
      if ((r * 5 + c * 3) % 11 < 2) continue;
      const x = (c - 5.5) * 4.05;
      const h = 0.26 + (0.52 * (1 + Math.sin((r + 3) * (c + 2) * 1.29))) / 2;
      const w = 0.61 + (0.16 * (1 + Math.sin(c * 2.1 + r))) / 2;
      const y = terrainY(x, z);
      box(
        out,
        'rubble',
        x - w,
        x + w,
        z - w * 0.86,
        z + w * 0.86,
        y - FEET,
        y + h,
        rubble[(r * 3 + c) % rubble.length],
      );
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  tower(out, level);
  plinth(out, level);
  connectedRuins(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
