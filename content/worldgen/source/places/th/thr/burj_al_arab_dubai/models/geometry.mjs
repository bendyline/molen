import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  membrane: {
    localRef: 'palette:#ffffff',
    name: 'white PTFE sail',
    slot: 'wall',
    roughness: 0.83,
    metallic: 0,
  },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.21 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue hotel glazing',
    slot: 'window',
    roughness: 0.24,
    metallic: 0.17,
  },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.8, metallic: 0 },
};

const fabric = [0.87, 0.87, 0.86];
const white = [0.85, 0.86, 0.84];
const blue = [0.18, 0.34, 0.48];
const deep = [0.14, 0.28, 0.38];
const ivory = [0.62, 0.57, 0.46];
const landing = [0.26, 0.43, 0.32];
// Protomaps/OSM way 12700546 in the reviewed local frame, inset slightly for the footing.
const foundation = [
  [0, -55.5],
  [38.5, 35.8],
  [31.4, 41.9],
  [23.2, 46.6],
  [14.4, 50],
  [5, 51.9],
  [-4.3, 52],
  [-13.7, 50.8],
  [-22.7, 47.9],
  [-30.9, 43.4],
  [-38.5, 37.8],
];

// Each row gives height, sail half-width, crown depth, spine depth and bow of the fabric.
const tiers = [
  [3, 35.1, 50, -47, 13.5],
  [18, 34.9, 49, -47, 11.5],
  [35, 34.9, 49, -47, 11.5],
  [52, 34.9, 48, -47, 11.2],
  [69, 34.2, 47, -47, 10.7],
  [86, 32.5, 45, -46, 10.1],
  [103, 30.1, 42, -45, 9.5],
  [120, 27.7, 39, -44, 8.7],
  [137, 24, 35.8, -43, 7.8],
  [154, 20.6, 31.8, -42, 7],
  [171, 16.8, 28.0, -40, 6],
  [187, 13.1, 24.4, -39, 4.8],
  [202, 9.7, 20.1, -36, 3.7],
  [221, 5.8, 12.8, -30, 2],
  [240, 2.2, 2.8, -25, 1],
];

function front(t, [y, half, peak, , bow]) {
  return [t * half, y, peak - bow * t * t];
}

function back(side, [y, , , depth]) {
  return [side * Math.min(7, 3 + y / 70), y, depth];
}

function face(out, slot, points, direction, color) {
  const normal = normalFor(...points.slice(0, 3));
  const p = normal.reduce((n, v, i) => n + v * direction[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function glazedFlank(out, side, [r, p, q, s], glassColor, detail) {
  const direction = [side, 0, 0];
  for (const triangle of [[r, p, q], [r, q, s]]) {
    const normal = normalFor(...triangle);
    const points = normal[0] * side > 0 ? triangle : triangle.toReversed();
    const facing = normalFor(...points);
    out.addTriangle('glass', '', points, facing, undefined, glassColor);
  }
  if (!detail) return;
  const at = (start, end, t) => start.map((v, i) => v + (end[i] - v) * t);
  const row = (t) => [at(r, s, t), at(r, q, t), at(p, q, t)]
    .map(([x, y, z]) => [x + side * 0.19, y, z]);
  for (const fraction of [1 / 3, 2 / 3]) {
    const a = row(fraction);
    const b = row(fraction + 0.012);
    face(out, 'steel', [a[0], a[1], b[1], b[0]], direction, white);
    face(out, 'steel', [a[1], a[2], b[2], b[1]], direction, white);
  }
}

function sails(out, segments, detail) {
  for (let row = 0; row < tiers.length - 1; row++) {
    const a = tiers[row];
    const b = tiers[row + 1];
    for (let i = 0; i < segments; i++) {
      const u0 = -1 + (i * 2) / segments;
      const u1 = -1 + ((i + 1) * 2) / segments;
      const color = row < 12 ? fabric.map((v) => v * (row % 2 === 0 ? 1 : 0.988)) : white;
      face(
        out,
        row < 12 ? 'membrane' : 'steel',
        [front(u0, a), front(u1, a), front(u1, b), front(u0, b)],
        [0, 0, 1],
        color,
      );
    }
    for (const side of [-1, 1]) {
      const p = front(side, a);
      const q = front(side, b);
      const r = back(side, a);
      const s = back(side, b);
      glazedFlank(out, side, [r, p, q, s], row % 2 === 0 ? blue : deep, detail);
      tube(out, 'steel', p, q, detail ? 1.25 : 1.5, white, detail ? 6 : 4);
      if (side === 1) {
        face(out, 'steel', [back(-1, a), r, s, back(-1, b)], [0, 0, -1], white);
      }
      if (row === 0 || row === 4 || row === 8) {
        const railStart = [p[0] + side * 0.9, p[1], p[2]];
        const rear = back(side, tiers[row + 4]);
        const railEnd = [rear[0] + side * 0.85, rear[1], rear[2]];
        tube(out, 'steel', railStart, railEnd, detail ? 1.2 : 1.4, white, 4);
      }
    }
  }
}

function hotel(out, segments, detail) {
  prism(out, 'base', foundation, 0, 3.15, ivory);
  sails(out, segments, detail);
  box(out, 'steel', [-2.05, 238, -23.5], [2.05, 243, 2.8], white);
  profile(
    out,
    [
      [232, 2.05, 2.05, 'steel', white],
      [283, 1.1, 1.1, 'steel', white],
      [321, 0.22, 0.22, 'steel', white],
    ],
    8,
    [0, -19],
  );
  profile(
    out,
    [
      [191, 14.3, 5.1, 'steel', white],
      [192.5, 17.3, 6.4, 'glass', blue],
      [197, 17.3, 6.4, 'glass', blue],
      [199, 16.4, 5.85, 'steel', white],
    ],
    16,
    [0, -42],
  );
  profile(
    out,
    [
      [204.8, 8.4, 8.4, 'steel', white],
      [208.6, 13.2, 13.2, 'steel', white],
      [210, 13.2, 13.2, 'deck', landing],
    ],
    detail ? 28 : 12,
    [2.81, 37.06],
  );
  tube(out, 'steel', [0, 195, 20], [2.81, 206, 37.06], 1.15, white, 6);
  if (detail) {
    box(out, 'steel', [0.4, 210, 33.8], [1.14, 210.04, 40.3], white);
    box(out, 'steel', [4.48, 210, 33.8], [5.22, 210.04, 40.3], white);
    box(out, 'steel', [1.14, 210, 36.68], [4.48, 210.04, 37.42], white);
  }
}

export const buildSkyline = (out) => hotel(out, 3, false);
export const buildDistrict = (out) => hotel(out, 10, false);
export const buildMaster = (out) => hotel(out, 28, true);
