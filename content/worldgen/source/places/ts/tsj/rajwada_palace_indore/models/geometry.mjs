/** Rajwada Palace's seven-story entrance wing and enclosed courtyard. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.89 },
  pale: { slot: 'trim', graph: 'plaster_lime', roughness: 0.86 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.86 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4e4941',
    name: 'Inset palace shutters',
    roughness: 0.64,
  },
};

const stone = rgb('ae9375'),
  darkStone = rgb('917a63'),
  ivory = rgb('cfb58e');
const plaster = rgb('d4b994'),
  timber = rgb('875f4d'),
  red = rgb('9a6954');
const outline = rgb('9c785d'),
  sash = rgb('4f4e43'),
  roof = rgb('76584b');
const door = rgb('624a3a'),
  metal = rgb('817666'),
  paving = rgb('a59b83');

function B(out, slot, x0, x1, z0, z1, y0, y1, c) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], c);
}
function F(out, slot, p, c) {
  quad(out, slot, p, normalFor(...p), c);
}
function archLine(x, y, r, h, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / n;
    return [x + r * Math.cos(a), y + h * Math.sin(a)];
  });
}
function glazedArch(out, plane, x, y, w, h, detail) {
  const n = [4, 6, 8, 10][detail],
    r = w / 2,
    k = h * 0.73;
  const arcs = archLine(x, y + k, r, h - k, n);
  const p = [[x - r, y], [x + r, y], ...arcs].map(([u, v]) => plane(u, v, 0.04));
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    p,
    normalFor(...p),
    (v) => [v[0] + v[2], v[1]],
    sash,
  );
  if (detail === 0) return;
  if (detail === 1) {
    const outline = archLine(x, y + k, r + 0.12, h - k + 0.1, n);
    const trim = [[x - r - 0.12, y - 0.08], [x + r + 0.12, y - 0.08], ...outline].map(([u, v]) =>
      plane(u, v, 0.027),
    );
    out.addConvexPolygon(
      'pale',
      'palette:#ffffff',
      trim,
      normalFor(...trim),
      (v) => [v[0] + v[2], v[1]],
      ivory,
    );
    return;
  }
  const border = archLine(x, y + k, r + 0.12, h - k + 0.08, n).map(([u, v]) => plane(u, v, 0.11));
  beamPath(out, 'pale', border, 0.12, 0.14, ivory);
  for (const side of [-1, 1])
    beam(
      out,
      'pale',
      plane(x + side * (r + 0.12), y - 0.08, 0.08),
      plane(x + side * (r + 0.12), y + k, 0.08),
      0.13,
      0.14,
      ivory,
    );
  if (detail > 1)
    beam(out, 'timber', plane(x, y, 0.057), plane(x, y + h - 0.08, 0.057), 0.069, 0.09, outline);
}

function entrance(out, detail) {
  B(out, 'footing', -22.0, 22.0, 18.1, 26.02, -0.45, 0.39, paving);
  B(out, 'stone', -20.1, -3.45, 17.8, 25.05, 0.3, 10.56, stone);
  B(out, 'stone', 3.45, 20.1, 17.8, 25.05, 0.3, 10.56, stone);
  const line = archLine(0, 4.1, 3.45, 3.12, [6, 8, 12, 16][detail]);
  for (let i = 1; i < line.length; i++) {
    const [a, u] = line[i - 1],
      [b, v] = line[i];
    F(
      out,
      'stone',
      [
        [b, v, 25.05],
        [a, u, 25.05],
        [a, 10.56, 25.05],
        [b, 10.56, 25.05],
      ],
      stone,
    );
    F(
      out,
      'stone',
      [
        [b, v, 17.8],
        [b, 10.56, 17.8],
        [a, 10.56, 17.8],
        [a, u, 17.8],
      ],
      stone,
    );
    F(
      out,
      'stone',
      [
        [a, u, 25.05],
        [b, v, 25.05],
        [b, v, 17.8],
        [a, u, 17.8],
      ],
      darkStone,
    );
  }
  beamPath(
    out,
    'pale',
    line.map(([u, v]) => [u, v, 25.18]),
    0.23,
    0.23,
    ivory,
  );
  B(out, 'timber', -3.42, 3.42, 20.15, 20.52, 0.44, 4.35, door);
  if (detail > 0) {
    const top = archLine(0, 4.12, 3.39, 3.04, 10);
    for (const [z, side] of [
      [20.528, 1],
      [20.14, -1],
    ]) {
      const gate = [
        [-3.39, 4.33, z],
        [3.39, 4.33, z],
        ...top.slice(1, -1).map(([x, y]) => [x, y, z]),
      ];
      const face = side > 0 ? gate : [...gate].reverse();
      out.addConvexPolygon(
        'timber',
        'palette:#ffffff',
        face,
        normalFor(...face),
        (p) => [p[0], p[1]],
        door,
      );
    }
  }

  for (const x of [-3.5, 3.5]) B(out, 'pale', x - 0.21, x + 0.21, 24.92, 25.34, 0.42, 4.51, ivory);
  const p = (u, y, d) => [u, y, 25.059 + d];
  const tiers = detail === 0 ? [6.45] : [2.58, 6.44];
  for (const y of tiers)
    for (const x of [-16.41, -12.23, -8.05, 8.05, 12.23, 16.41])
      glazedArch(out, p, x, y, 1.42, 2.17, detail);
  for (const y of [3.54, 7.59, 10.4])
    for (const [a, b] of [
      [-20.4, -3.67],
      [3.67, 20.4],
    ])
      B(out, 'pale', a, b, 24.94, 25.26, y, y + 0.23, ivory);
  if (detail > 0) {
    for (const x of [-2.86, -1.83, -0.76, 0.76, 1.83, 2.86]) {
      B(out, 'timber', x - 0.077, x + 0.077, 20.486, 20.57, 0.54, 4.28, red);
      for (const y of [1.12, 1.82, 2.53, 3.24])
        B(out, 'iron', x - 0.083, x + 0.083, 20.55, 20.68, y, y + 0.13, metal);
    }
  }
}

function roofCap(out, x, z, y, w, d, h) {
  loft(
    out,
    'roof',
    [
      chamferedRectangle(x, y, z, w, d, 0.32),
      chamferedRectangle(x, y + 0.37 * h, z, w * 0.91, d * 0.87, 0.27),
      chamferedRectangle(x, y + h, z, w * 0.53, d * 0.39, 0.2),
    ],
    roof,
  );
}

function timberFloors(out, detail) {
  const levels = [10.55, 13.76, 16.86, 19.81];
  for (const [i, y] of levels.entries()) {
    const margin = i * 0.43;
    B(out, 'timber', -19.95 + margin, 19.95 - margin, 18.15, 24.49, y, y + 3.03, red);
    B(out, 'pale', -20.29 + margin, 20.29 - margin, 24.22, 25.85, y + 0.11, y + 0.42, plaster);
    B(out, 'timber', -20.22 + margin, 20.22 - margin, 24.52, 25.97, y + 0.37, y + 0.66, timber);
    B(out, 'roof', -20.4 + margin, 20.4 - margin, 24.19, 25.99, y + 2.88, y + 3.19, roof);
    const n = [5, 9, 11, 11][detail];
    for (let j = 0; j < n; j++) {
      const x = (-17.25 + (34.5 * j) / (n - 1)) * (1 - margin / 24);
      const p = (u, v, d) => [u, v, 24.501 + d];
      glazedArch(out, p, x, y + 0.91, i === 3 ? 1.08 : 1.46, 1.7, Math.min(detail, 2));
      if (detail > 0) {
        const k = x + 0.97;
        B(out, 'pale', k - 0.092, k + 0.092, 24.49, 25.06, y + 0.52, y + 2.88, plaster);
        if (detail > 1) {
          beam(out, 'timber', [x, y + 2.56, 24.53], [x, y + 2.98, 25.82], 0.13, 0.16, outline);
          B(out, 'timber', x - 0.57, x + 0.57, 25.45, 25.56, y + 0.51, y + 1.12, timber);
        }
      }
    }
  }
  if (detail > 0) {
    const back = (u, y, d) => [-u, y, 18.14 - d];
    for (const y of [13.47, 19.35]) {
      B(out, 'pale', -17.6, 17.6, 17.82, 18.17, y, y + 0.19, plaster);
      for (const x of [-14.9, -9.98, -4.96, 0, 4.96, 9.98, 14.9])
        glazedArch(out, back, x, y - 2.24, 1.34, 1.72, 1);
    }
  }
  roofCap(out, 0, 21.76, 22.72, 37.4, 8.75, 1.46);
  B(out, 'timber', -4.65, 4.65, 17.59, 24.55, 22.89, 25.71, red);
  roofCap(out, 0, 21.04, 25.63, 10.72, 8.05, 1.72);
  if (detail > 0) {
    const front = (u, v, d) => [u, v, 24.566 + d];
    for (const x of [-2.65, 0, 2.65]) glazedArch(out, front, x, 23.34, 1.11, 1.83, detail);
  }
}

function bastion(out, x, z, front, detail) {
  const n = [7, 9, 12, 15][detail];
  const y = front ? 10.52 : 5.84;
  const ring = (h, r) => radialRing(h, r, r, n, [x, z], Math.PI / 7);
  loft(out, 'stone', [ring(0.32, 2.58), ring(0.79, 2.65), ring(y, 2.47)], darkStone);
  loft(out, 'pale', [ring(y - 0.08, 2.62), ring(y + 0.13, 2.65)], ivory);
  if (front) {
    loft(out, 'timber', [ring(y + 0.09, 2.47), ring(18.44, 2.36), ring(22.3, 2.24)], red);
    for (const h of detail === 0 ? [16.86] : [13.76, 16.86, 19.81])
      loft(out, 'pale', [ring(h - 0.08, 2.39), ring(h + 0.19, 2.47)], plaster);
    loft(out, 'roof', [ring(22.21, 2.55), ring(22.69, 2.41), ring(23.55, 1.82)], roof);
  } else {
    loft(out, 'roof', [ring(y + 0.11, 2.63), ring(6.51, 2.37), ring(7.29, 1.56)], roof);
  }
  if (front && detail > 1) {
    const p = (u, h, d) => [x + u, h, z + 2.29 + d];
    for (const level of [11.22, 14.4, 17.56, 20.52]) glazedArch(out, p, 0, level, 1.13, 1.71, 1);
  }
}

function courtyard(out, detail) {
  B(out, 'footing', -19.89, 19.89, -22.03, 18.1, -0.4, 0.29, paving);
  for (const x of [-17.27, 17.27]) {
    B(out, 'stone', x - 2.76, x + 2.76, -21.96, 17.92, 0.28, 5.7, stone);
    roofCap(out, x, -2.03, 5.62, 6.12, 40.38, 1.71);
    if (detail > 0) {
      const sign = Math.sign(x),
        plane = (u, y, d) => [x - sign * (2.76 + d), y, sign * u];
      for (const z of [-17.4, -11.2, -5.0, 1.2, 7.4, 13.6])
        glazedArch(out, plane, sign * z, 1.04, 1.64, 3.69, detail === 1 ? 1 : 2);
    }
  }
  B(out, 'stone', -14.75, 14.75, -22.26, -17.08, 0.29, 8.79, red);
  roofCap(out, 0, -19.75, 8.68, 30.2, 6.21, 2.0);
  B(out, 'pale', -9.86, 9.86, -17.28, -16.15, 4.25, 4.81, plaster);
  const count = [5, 7, 9, 11][detail];
  for (let i = 0; i < count; i++) {
    const from = -17.07 + (i * 7.56) / count,
      to = -17.07 + ((i + 1) * 7.56) / count;
    B(out, 'stone', -3.92, 3.92, from, to, 0.22, 4.44 - (i * 4.08) / count, outline);
  }
  for (const x of [-4.1, 4.1])
    beam(out, 'pale', [x, 4.82, -17.04], [x, 0.66, -9.57], 0.28, 0.25, plaster);
  if (detail > 0) {
    const front = (u, y, d) => [u, y, -17.076 + d];
    for (const x of [-11.2, -6.2, 0, 6.2, 11.2])
      glazedArch(out, front, x, 5.14, 1.35, 2.46, detail);
  }
}

function build(out, detail) {
  courtyard(out, detail);
  entrance(out, detail);
  timberFloors(out, detail);
  for (const x of [-19.8, 19.8]) {
    bastion(out, x, 22.06, true, detail);
    bastion(out, x, -20.65, false, detail);
  }
}
export function buildSkyline(out) {
  B(out, 'footing', -19.89, 19.89, -22.03, 18.1, -0.4, 0.29, paving);
  for (const x of [-17.27, 17.27]) {
    B(out, 'stone', x - 2.76, x + 2.76, -21.96, 17.92, 0.28, 6.9, stone);
    const front = (y, r) => radialRing(y, r, r, 6, [x * 1.15, 22.06]);
    const rear = (y, r) => radialRing(y, r, r, 6, [x * 1.15, -20.65]);
    loft(out, 'stone', [front(0.32, 2.61), front(10.52, 2.47)], darkStone);
    loft(out, 'timber', [front(10.52, 2.47), front(22.31, 2.27)], red);
    loft(out, 'roof', [front(22.29, 2.59), front(23.55, 1.82)], roof);
    loft(out, 'stone', [rear(0.32, 2.58), rear(7.21, 2.36)], darkStone);
  }
  B(out, 'stone', -14.75, 14.75, -22.26, -17.08, 0.29, 8.79, red);
  entrance(out, 0);
  timberFloors(out, 0);
}
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
