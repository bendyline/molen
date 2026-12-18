import {
  beam,
  loft,
  radialRing,
} from '../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const faceTilt = Math.PI / 8;
const wallThickness = 0.27;
const timber = [0.35, 0.27, 0.18];
const floorTimber = [0.5, 0.39, 0.27];
const exteriorMasonry = [0.47, 0.24, 0.16];
const exteriorTimber = [0.2, 0.24, 0.22];

function rotatePoint(x, y, z, angle) {
  return [x * Math.cos(angle) + z * Math.sin(angle), y, z * Math.cos(angle) - x * Math.sin(angle)];
}

function wallSection(out, face, bottom, top, radius, material, color, openings) {
  const angle = (face * Math.PI) / 4;
  const normal = [Math.sin(angle), 0, Math.cos(angle)];
  const yEdges = [
    ...new Set([bottom, top, ...openings.flatMap(({ low, high }) => [low, high])]),
  ].sort((a, b) => a - b);
  const wallPoint = (x, height, inner = false) => {
    const distance = radius(height) - (inner ? wallThickness : 0);
    const halfWidth = distance * Math.tan(faceTilt);
    const across = Math.max(-halfWidth, Math.min(halfWidth, x));
    return rotatePoint(across, height, distance, angle);
  };
  const wallBand = (x0, x1, low, high) => {
    const corners = [
      [x0, low],
      [x1, low],
      [x1, high],
      [x0, high],
    ];
    quad(
      out,
      material,
      corners.map(([x, y]) => wallPoint(x, y)),
      normal,
      color,
    );
    quad(
      out,
      material,
      corners.reverse().map(([x, y]) => wallPoint(x, y, true)),
      normal.map((value) => -value),
      material === 'brick' ? exteriorMasonry : timber,
    );
  };
  for (const [index, high] of yEdges.slice(1).entries()) {
    const low = yEdges[index];
    const opening = openings.find(({ low: sill, high: head }) => sill <= low && head >= high);
    if (!opening) wallBand(-Infinity, Infinity, low, high);
    else {
      wallBand(-Infinity, -opening.halfWidth, low, high);
      wallBand(opening.halfWidth, Infinity, low, high);
    }
  }
  for (const { low, high, halfWidth } of openings) {
    const rim = [
      [-halfWidth, low],
      [halfWidth, low],
      [halfWidth, high],
      [-halfWidth, high],
    ];
    for (const [i, [x, y]] of rim.entries()) {
      const [nextX, nextY] = rim[(i + 1) % rim.length];
      const corners = [
        wallPoint(x, y),
        wallPoint(nextX, nextY),
        wallPoint(nextX, nextY, true),
        wallPoint(x, y, true),
      ];
      const towardCenter = rotatePoint((x + nextX) / 2, (y + nextY) / 2, radius(y), angle);
      const mid = rotatePoint(0, (low + high) / 2, radius(y), angle);
      const n = mid.map((coordinate, axis) => coordinate - towardCenter[axis]);
      const norm = Math.hypot(...n);
      quad(
        out,
        'timber',
        corners,
        n.map((value) => value / norm),
        timber,
      );
    }
  }
}

export function buildInteriorWalls(out) {
  const brickOutside = 4.85 * Math.cos(faceTilt);
  const smockOutside = (height) => (4.8 - (height - 6) * (1.6 / 13)) * Math.cos(faceTilt);
  for (let face = 0; face < 8; face++) {
    const brickOpenings = face === 0 ? [{ low: 0.32, high: 2.92, halfWidth: 0.9 }] : [];
    if (face % 2 === 0) {
      const low = face === 0 ? 3.5 : 2.1;
      brickOpenings.push({ low, high: low + 1.4, halfWidth: 0.53 });
    }
    const timberOpenings = face === 3 ? [{ low: 6.07, high: 8.12, halfWidth: 0.59 }] : [];
    if (face % 2 === 0) {
      for (const low of [8.7, 13.6]) timberOpenings.push({ low, high: low + 1.4, halfWidth: 0.53 });
    }
    wallSection(out, face, 0.32, 6, () => brickOutside, 'brick', exteriorMasonry, brickOpenings);
    wallSection(out, face, 6, 19, smockOutside, 'smock', exteriorTimber, timberOpenings);
  }
}

const stairs = [
  { x0: 0.54, x1: 1.45, z0: -1.76, z1: 1.76 },
  { x0: 1.55, x1: 2.46, z0: -1.76, z1: 1.76 },
];
const centerOpening = { x0: -0.4, x1: 0.4, z0: -0.4, z1: 0.4 };
const stoneOpening = { x0: -1.9, x1: -1.625, z0: -0.14, z1: 0.14 };
const nearFloors = [3.15, 6.07, 9.15, 12.25, 15.35];
export const millingRamps = nearFloors.map((y, index) => {
  const { x0, x1, z0, z1 } = stairs[index % 2];
  return [
    x0 + 0.03,
    x1 - 0.03,
    nearFloors[index - 1] ?? 0.32,
    y,
    index % 2 === 0 ? z1 : z0,
    index % 2 === 0 ? z0 : z1,
  ];
});

function perimeterAt(y) {
  return y < 6 ? 4.6 : 4.75 - (y - 6) * (1.6 / 13);
}

function floorPlanks(out, y, holes, detailed) {
  const perimeter = radialRing(y, perimeterAt(y), perimeterAt(y), 8, [0, 0], faceTilt);
  const halfWidth = (z) => {
    let limit = 0;
    for (const [i, p] of perimeter.entries()) {
      const q = perimeter[(i + 1) % perimeter.length];
      if (z < Math.min(p[2], q[2]) || z > Math.max(p[2], q[2])) continue;
      if (p[2] === q[2]) limit = Math.max(limit, Math.abs(p[0]), Math.abs(q[0]));
      else limit = Math.max(limit, Math.abs(p[0] + ((q[0] - p[0]) * (z - p[2])) / (q[2] - p[2])));
    }
    return limit;
  };
  const radialBreaks = [...new Set(perimeter.map((point) => Math.round(point[2] * 1e7) / 1e7))];
  const min = Math.min(...radialBreaks),
    max = Math.max(...radialBreaks);
  const divisions = detailed
    ? Array.from({ length: Math.floor((max - min) / 0.18) }, (_, i) => min + (i + 1) * 0.18)
    : [];
  const edges = [
    ...new Set([
      ...radialBreaks,
      ...holes.flatMap(({ z0, z1 }) => [z0, z1]).filter((z) => z > min && z < max),
      ...divisions,
    ]),
  ].sort((a, b) => a - b);
  for (const [i, z1] of edges.slice(1).entries()) {
    const z0 = edges[i];
    const openings = holes
      .filter((hole) => hole.z0 <= z0 && hole.z1 >= z1)
      .sort((a, b) => a.x0 - b.x0);
    const pairs = [-Infinity, ...openings.flatMap(({ x0, x1 }) => [x0, x1]), Infinity];
    const left0 = halfWidth(z0),
      left1 = halfWidth(z1);
    const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x));
    for (let segment = 0; segment < pairs.length; segment += 2) {
      const x0 = pairs[segment],
        x1 = pairs[segment + 1];
      const corners = [
        [clamp(x0, left0), z0],
        [clamp(x0, left1), z1],
        [clamp(x1, left1), z1],
        [clamp(x1, left0), z0],
      ];
      const points = corners.filter(([x, z], j) => {
        const [nextX, nextZ] = corners[(j + 1) % corners.length];
        return x !== nextX || z !== nextZ;
      });
      if (points.length < 3) continue;
      loft(
        out,
        'timber',
        [y - 0.14, y - 0.001].map((height) => points.map(([x, z]) => [x, height, z])),
        floorTimber.map((channel) => channel * (0.92 + (0.09 * ((i * 13) % 11)) / 10)),
      );
    }
  }
}

export function buildMillingFloors(out, treads, detailed) {
  for (const [index, y] of nearFloors.entries()) {
    const stairwell = stairs[index % 2];
    const holes = [stairwell];
    if (y >= 12.25) holes.push(centerOpening);
    if (y === 12.25) holes.push(stoneOpening);
    floorPlanks(out, y, holes, detailed);
    const [x0, x1, previous, , start, end] = millingRamps[index];
    const count = Math.ceil((y - previous) / 0.195);
    const rise = (y - previous) / count;
    const run = (end - start) / count;
    for (let i = 0; i < count; i++) {
      const top = previous + rise * (i + 1);
      const a = start + i * run;
      const b = start + (i + 1) * run;
      box(
        treads,
        'timber',
        [x0, top - 0.095, Math.min(a, b)],
        [x1, top, Math.max(a, b)],
        floorTimber,
      );
    }
    for (const x of [x0, x1]) {
      beam(treads, 'timber', [x, previous, start], [x, y - 0.12, end], 0.12, 0.18, timber);
      beam(out, 'timber', [x, previous + 0.91, start], [x, y + 0.91, end], 0.075, 0.095, timber);
      for (const fraction of [0.06, 0.27, 0.5, 0.72, 0.94]) {
        const z = start + (end - start) * fraction;
        const height = previous + (y - previous) * fraction;
        beam(out, 'timber', [x, height, z], [x, height + 0.91, z], 0.065, 0.075, timber);
      }
    }
    for (const x of [stairwell.x0 - 0.045, stairwell.x1 + 0.045]) {
      for (const z of [start, (start + end) / 2, end])
        beam(out, 'timber', [x, y, z], [x, y + 0.98, z], 0.08, 0.08, timber);
      beam(out, 'timber', [x, y + 0.98, start], [x, y + 0.98, end], 0.08, 0.095, timber);
    }
    for (const height of [y + 0.49, y + 0.98])
      beam(
        out,
        'timber',
        [stairwell.x0 - 0.045, height, start],
        [stairwell.x1 + 0.045, height, start],
        0.08,
        0.09,
        timber,
      );
  }
}
