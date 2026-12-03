import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  gableRoof,
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.85 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.94 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
};

// Oriented from the long edges of OSM way 249003371. Positive v points up the entrance stair axis.
const forward = [-0.205504996, -0.978656067];
const across = [-forward[1], forward[0]];
const plan = (u, v) => [across[0] * u + forward[0] * v, across[1] * u + forward[1] * v];
const p = (u, y, v) => {
  const [x, z] = plan(u, v);
  return [x, y, z];
};
const limestone = rgb('e1d5ba');
const polished = rgb('e6dbc0');
const aged = rgb('c9bda4');
const shadowStone = rgb('b6a88c');
const roofTile = rgb('aa785c');
const leafTone = rgb('c9b58e');
const recess = rgb('62523e');

const rear = -15.92;
const podiumFront = rear + 26.42;
const podiumWidth = 13.54;
const podiumTop = 2.65;
const front = 9.12;
const back = -14.52;
const columnTop = 11.98;

function slab(out, slot, u0, u1, v0, v1, y0, y1, color) {
  const footprint = outwardRing([plan(u0, v0), plan(u1, v0), plan(u1, v1), plan(u0, v1)]);
  extrude(out, slot, footprint, y0, y1, color, { bottom: true });
}

function podium(out, level) {
  for (const [bottom, top, inset, tone] of [
    [-0.8, 0.2, 0, aged],
    [0.2, 0.42, 0.07, limestone],
    [0.42, 2.18, 0.19, aged],
    [2.18, 2.34, 0.1, shadowStone],
    [2.34, podiumTop, -0.06, polished],
  ]) {
    const half = podiumWidth / 2 - inset;
    slab(out, 'base', -half, half, rear + inset, podiumFront - inset, bottom, top, tone);
  }
  const divisions = [3, 9, 15, 15][level];
  const run = (15.92 - podiumFront) / divisions;
  for (let i = 0; i < divisions; i++) {
    const z = podiumFront + i * run;
    const height = podiumTop * (1 - i / divisions);
    slab(out, 'base', -4.88, 4.88, z, z + run, -0.05, height, i % 4 === 0 ? aged : limestone);
  }
}

function shaft(out, u, v, level) {
  const segments = [5, 10, 16, 72][level];
  const ring = (y, radius, fluted = false) =>
    Array.from({ length: segments }, (_, i) => {
      const a = (i * Math.PI * 2) / segments;
      const r = radius - (fluted && i % 3 !== 0 ? 0.029 : 0);
      return p(u + Math.cos(a) * r, y, v + Math.sin(a) * r);
    });
  const main =
    level < 2
      ? [
          [level === 0 ? podiumTop : 2.9, 0.54],
          [11.1, 0.42],
        ]
      : [
          [3.09, 0.53],
          [4.1, 0.536],
          [10.91, 0.433],
          [11.1, 0.428],
        ];
  loft(
    out,
    'carved',
    main.map(([y, r]) => ring(y, r, level === 3)),
    polished,
    { cap: false },
  );
  if (level === 0) {
    loft(out, 'carved', [ring(11.1, 0.42), ring(columnTop, 0.66)], limestone, { cap: false });
    return;
  }
  const base =
    level === 1
      ? [
          [podiumTop, 0.66],
          [2.9, 0.54],
        ]
      : [
          [podiumTop, 0.65],
          [2.76, 0.65],
          [2.82, 0.56],
          [2.92, 0.61],
          [3.09, 0.53],
        ];
  const cap =
    level === 1
      ? [
          [11.1, 0.45],
          [11.49, 0.54],
          [columnTop, 0.68],
        ]
      : [
          [11.1, 0.44],
          [11.19, 0.5],
          [11.46, 0.54],
          [11.75, 0.65],
          [columnTop, 0.68],
        ];
  loft(
    out,
    'carved',
    base.map(([y, r]) => ring(y, r)),
    limestone,
    { cap: false },
  );
  loft(
    out,
    'carved',
    cap.map(([y, r]) => ring(y, r)),
    limestone,
    { cap: false },
  );
  if (level === 1) return;
  slab(out, 'carved', u - 0.7, u + 0.7, v - 0.7, v + 0.7, 11.91, columnTop, polished);
  for (const [height, heel, tip] of [
    [11.23, 0.49, 0.63],
    [11.52, 0.54, 0.71],
  ]) {
    const leaves = level === 2 ? 6 : 10;
    for (let j = 0; j < leaves; j++) {
      const t = ((j + (height > 11.4 ? 0.5 : 0)) * Math.PI * 2) / leaves;
      const petal = (a, y, r) => p(u + Math.cos(a) * r, y, v + Math.sin(a) * r);
      const left = petal(t - 0.31, height, heel);
      const root = petal(t, height + 0.095, heel + 0.078);
      const right = petal(t + 0.31, height, heel);
      const edge = petal(t, height + 0.315, tip);
      tri(out, 'carved', left, root, edge, leafTone);
      tri(out, 'carved', right, edge, root, polished);
    }
  }
}

function cella(out, level) {
  const face = 2.06;
  const width = 5.47;
  const thick = 0.64;
  const bottom = podiumTop;
  for (const u of [-width, width - thick]) {
    slab(out, 'wall', u, u + thick, back, face, bottom, columnTop, limestone);
  }
  slab(out, 'wall', -width, width, back, back + thick, bottom, columnTop, limestone);
  for (const [a, b] of [
    [-width, -1.19],
    [1.19, width],
  ]) {
    slab(out, 'wall', a, b, face - thick, face, bottom, columnTop, limestone);
  }
  slab(out, 'wall', -1.19, 1.19, face - thick, face, 8.35, columnTop, limestone);
  slab(out, 'door', -1.2, 1.2, face - 0.71, face - 0.64, bottom, 8.36, recess);
  if (level < 2) return;
  for (const u of [-1.41, 1.41]) {
    slab(out, 'carved', u - 0.26, u + 0.26, face - 0.02, face + 0.29, bottom, 8.62, polished);
  }
  slab(out, 'carved', -1.88, 1.88, face - 0.02, face + 0.43, 8.35, 8.8, aged);
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j <= 5; j++) {
      const u = -5.52 + j * 2.205;
      const z = face + row * 1.77;
      slab(out, 'carved', u - 0.087, u + 0.087, z, z + 1.77, 11.78, columnTop, aged);
    }
    const z = face + row * 1.77;
    slab(out, 'carved', -5.6, 5.6, z - 0.092, z + 0.092, 11.78, columnTop, aged);
  }
}

function entablature(out, level) {
  const frontEave = 10.64;
  const rearEave = -16.02;
  for (const [bottom, top, width, tone] of [
    [columnTop, 12.59, 6.17, polished],
    [12.59, 12.7, 6.28, aged],
    [12.7, 13.33, 6.24, limestone],
    [13.33, 13.48, 6.43, aged],
    [13.48, 13.76, 6.64, polished],
    [13.76, 14.1, 7.13, limestone],
  ]) {
    const inset = 7.13 - width;
    slab(out, 'carved', -width, width, rearEave + inset, frontEave - inset, bottom, top, tone);
  }
  gableRoof(
    out,
    'tiles',
    plan(0, rearEave + 0.1),
    plan(0, frontEave - 0.1),
    14.16,
    14.115,
    16.93,
    roofTile,
    {
      overhang: 0.1,
      endSlot: 'wall',
      endColor: aged,
    },
  );
  for (const z of [rearEave, frontEave]) {
    for (const side of [-1, 1]) {
      beam(out, 'carved', p(0, 16.92, z), p(side * 7.16, 14.1, z), 0.28, 0.33, polished);
      beam(out, 'carved', p(0, 16.64, z), p(side * 6.82, 13.98, z), 0.13, 0.18, limestone);
    }
  }
  if (level === 0) return;
  const interval = level === 1 ? 1.44 : 0.57;
  for (const side of [-1, 1]) {
    for (let z = rearEave + 0.6; z < frontEave - 0.35; z += interval) {
      const u = side * 6.73;
      slab(out, 'carved', u - 0.19, u + 0.19, z - 0.14, z + 0.14, 13.49, 13.83, aged);
    }
    for (let u = -6.7; u < 6.9; u += interval) {
      const z = side < 0 ? rearEave + 0.33 : frontEave - 0.33;
      slab(out, 'carved', u - 0.14, u + 0.14, z - 0.2, z + 0.2, 13.49, 13.83, aged);
    }
  }
  if (level < 3) return;
  for (let z = rearEave + 0.28; z < frontEave; z += 0.51) {
    for (const side of [-1, 1]) {
      beam(out, 'tiles', p(0, 16.945, z), p(side * 7.13, 14.117, z), 0.103, 0.082, roofTile);
      const x = side * 6.27;
      const curl = (d, y) => p(x, y, z + d);
      beam(out, 'carved', curl(-0.215, 12.97), curl(-0.05, 13.09), 0.082, 0.058, leafTone);
      beam(out, 'carved', curl(-0.05, 13.09), curl(0.17, 12.99), 0.082, 0.058, leafTone);
    }
  }
  for (const face of [rearEave + 0.855, frontEave - 0.855]) {
    for (let u = -5.98; u <= 5.98; u += 0.43) {
      const relief = (offset, y) => p(u + offset, y, face);
      beam(out, 'carved', relief(-0.19, 12.97), relief(-0.035, 13.11), 0.085, 0.068, leafTone);
      beam(out, 'carved', relief(-0.035, 13.11), relief(0.16, 12.98), 0.085, 0.068, leafTone);
    }
  }
  for (const z of [rearEave + 0.08, frontEave - 0.08]) {
    for (const side of [-1, 1]) {
      for (let r = 0.32; r < 6.67; r += 0.45) {
        const u = r * side;
        const y = 16.7 - 0.39 * r;
        slab(out, 'carved', u - 0.115, u + 0.115, z - 0.13, z + 0.13, y - 0.26, y, aged);
      }
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  podium(out, level);
  cella(out, level);
  for (let i = 0; i < 6; i++) {
    const u = -5.52 + i * 2.208;
    shaft(out, u, front, level);
    shaft(out, u, back, level);
  }
  for (let i = 1; i < 10; i++) {
    const v = front + ((back - front) * i) / 10;
    shaft(out, -5.52, v, level);
    shaft(out, 5.52, v, level);
  }
  entablature(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
