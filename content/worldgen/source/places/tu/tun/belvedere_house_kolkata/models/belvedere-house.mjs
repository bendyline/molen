/** The Belvedere mansion, raised portico, broad stairs and stucco arcades. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0 },
  pane: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.6, metallic: 0 },
};

const stucco = [0.88, 0.853, 0.775];
const white = [0.93, 0.911, 0.851];
const stone = [0.67, 0.62, 0.541];
const roof = [0.54, 0.533, 0.501];
const timber = [0.24, 0.36, 0.324];
const recess = [0.24, 0.236, 0.191];

function arch(out, x, y, z, half, straight, side, detail) {
  const centerY = y + straight;
  const ref = 'palette:#ffffff';
  const edge = (a, r, depth) => [x + r * Math.cos(a), centerY + r * Math.sin(a), z + side * depth];
  const front = (points) => (side === 1 ? points : points.reverse());
  const p = [
    [x - half, y, z],
    [x + half, y, z],
    [x + half, centerY, z],
    [x - half, centerY, z],
  ];
  quad(out, 'pane', front(p), [0, 0, side], timber);
  const sides = detail ? 8 : 4;
  const center = [x, centerY, z];
  for (let i = 0; i < sides; i++) {
    const a = (Math.PI * i) / sides;
    const b = (Math.PI * (i + 1)) / sides;
    const points = front([center, edge(a, half, 0), edge(b, half, 0)]);
    out.addTriangle(
      'pane',
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      recess,
    );
    if (!detail) continue;
    const band = front([
      edge(a, half, 0.05),
      edge(a, half + 0.16, 0.05),
      edge(b, half + 0.16, 0.05),
      edge(b, half, 0.05),
    ]);
    quad(out, 'plaster', band, [0, 0, side], white);
  }
  if (detail) {
    box(
      out,
      'frame',
      [x - 0.035, y, z - 0.045],
      [x + 0.035, centerY + half * 0.94, z + 0.045],
      recess,
    );
    box(
      out,
      'frame',
      [x - half, y + straight * 0.69, z - 0.045],
      [x + half, y + straight * 0.69 + 0.068, z + 0.045],
      recess,
    );
  }
}

function classicalColumn(out, x, z, from, to, tier) {
  const radius = (to - from) * 0.042;
  const sides = tier === 'master' ? 10 : tier === 'district' ? 8 : 6;
  const height = to - from;
  const station = (h, r) => [from + height * h, r * radius, r * radius, 'plaster', white];
  profile(
    out,
    [
      station(0, 1.54),
      station(0.05, 1.54),
      station(0.1, 1.06),
      station(0.86, 0.8),
      station(0.94, 1.29),
      station(1, 1.37),
    ],
    sides,
    [x, z],
  );
}

function steps(out, side, width, rise, tier) {
  const count = tier === 'master' ? 28 : tier === 'district' ? 14 : 5;
  const inner = 14;
  const run = 10.2;
  const half = width / 2;
  for (let i = 0; i < count; i++) {
    const a = inner + (run * i) / count;
    const b = inner + (run * (i + 1)) / count;
    box(
      out,
      'plaster',
      [-half, 0, Math.min(side * a, side * b)],
      [half, rise * (1 - i / count), Math.max(side * a, side * b)],
      stone,
    );
  }
  for (const edge of [-1, 1]) {
    const p = edge * (half + 0.2);
    const points = [
      [p, 0, side * inner],
      [p, 0, side * (inner + run)],
      [p, 0.7, side * (inner + run)],
      [p, rise + 0.7, side * inner],
    ];
    quad(out, 'plaster', points, normalFor(points[0], points[1], points[2]), stucco);
    const a = [p - 0.3, rise + 0.65, side * inner];
    const b = [p + 0.3, rise + 0.65, side * inner];
    const c = [p + 0.3, 0.65, side * (inner + run)];
    const d = [p - 0.3, 0.65, side * (inner + run)];
    quad(out, 'plaster', [a, b, c, d], [0, 1, 0], white);
  }
}

function balustrade(out, left, right, depth, y, tier) {
  box(out, 'plaster', [left, y, depth - 0.16], [right, y + 0.15, depth + 0.16], stucco);
  box(out, 'plaster', [left, y + 0.89, depth - 0.15], [right, y + 1.07, depth + 0.15], white);
  if (tier !== 'master') return;
  const bays = Math.round((right - left) / 0.79);
  for (let i = 0; i <= bays; i++) {
    const x = left + ((right - left) * i) / bays;
    box(
      out,
      'plaster',
      [x - 0.057, y + 0.15, depth - 0.08],
      [x + 0.057, y + 0.89, depth + 0.08],
      white,
    );
  }
}

function mansion(out, tier) {
  const wide = tier !== 'skyline';
  const detail = tier === 'master';
  box(out, 'plaster', [-33.4, 0, -13.4], [33.4, 4.7, 11.3], stone);
  box(out, 'plaster', [-32.6, 4.7, -12.7], [32.6, 14.03, 11.3], stucco);
  box(out, 'roof', [-32.2, 14.14, -12.3], [32.2, 14.4, 10.9], roof);
  box(out, 'plaster', [-33.08, 13.82, -13.18], [33.08, 14.21, 11.72], white);
  box(out, 'plaster', [-33.16, 4.55, -13.2], [33.16, 4.88, 11.59], white);
  if (wide) {
    for (const side of [-1, 1]) {
      const x = side * 32.61;
      for (const z of [-9.9, -5.6, -1.3, 3, 7.3]) {
        box(out, 'pane', [x - 0.03, 5.8, z - 1.15], [x + 0.03, 9.53, z + 1.15], timber);
        box(out, 'plaster', [x - 0.15, 5.64, z - 1.23], [x + 0.15, 5.85, z + 1.23], white);
      }
    }
  }
  for (const side of [-1, 1]) {
    const deck = side === 1 ? 4.7 : 4.48;
    const porticoZ = side > 0 ? 13.46 : -13.58;
    const facing = side > 0 ? 11.32 : -12.73;
    const portico = (y0, y1, left, right, depth, palette) =>
      box(
        out,
        'plaster',
        [left, y0, Math.min(facing, side * depth)],
        [right, y1, Math.max(facing, side * depth)],
        palette,
      );
    portico(deck - 0.4, deck, -17.4, 17.4, 14.3, stucco);
    portico(12.48, 13.25, -18.5, 18.5, 14.58, white);
    portico(13.2, 13.75, -18.9, 18.9, 14.82, stucco);
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 4.72;
      if (wide) classicalColumn(out, x, porticoZ, deck, 12.5, tier);
      else
        box(
          out,
          'plaster',
          [x - 0.27, deck, porticoZ - 0.26],
          [x + 0.27, 12.5, porticoZ + 0.26],
          white,
        );
    }
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 4.72;
      if (side === 1 || wide)
        arch(out, x, 5.35, facing, 1.28, 3.17, side, detail || (wide && (i === 5 || i === 7)));
      if (wide) arch(out, x, 0.62, side > 0 ? facing : -13.42, 1.25, 1.52, side, detail);
      if (wide) arch(out, x, 10.38, facing, 0.87, 0.77, side, false);
    }
    balustrade(out, -32.7, 32.7, side > 0 ? 11.07 : -12.46, 14.23, tier);
    if (wide) balustrade(out, -18.1, 18.1, side * 14.45, 13.67, tier);
    steps(out, side, side === 1 ? 16.4 : 12.2, deck, tier);
  }
}

export const buildMaster = (out) => mansion(out, 'master');
export const buildDistrict = (out) => mansion(out, 'district');
export const buildSkyline = (out) => mansion(out, 'skyline');
