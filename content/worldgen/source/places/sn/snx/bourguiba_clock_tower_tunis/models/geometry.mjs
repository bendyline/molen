import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  bronze: { slot: 'wall', graph: 'metal_painted', roughness: 0.77 },
  gold: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  clock: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  water: {
    slot: 'foundation',
    localRef: 'palette:#7e9491',
    name: 'Fountain basin',
    roughness: 0.58,
  },
};
const stone = rgb('b6ad99'),
  taupe = rgb('aca18c'),
  bronze = rgb('aa7856'),
  edge = rgb('be9369'),
  shadow = rgb('725d50'),
  gold = rgb('c5a376'),
  light = rgb('d0c6a5'),
  water = rgb('7b9390');
const turns = [
  ([x, y, z]) => [x, y, z],
  ([x, y, z]) => [z, y, -x],
  ([x, y, z]) => [-x, y, -z],
  ([x, y, z]) => [-z, y, x],
];
function bodyRing(y, h) {
  return [
    [-h, -h],
    [-h, h],
    [h, h],
    [h, -h],
  ].map(([x, z]) => [x, y, z]);
}
function basin(out, detail) {
  const n = detail > 1 ? 48 : detail ? 32 : 10;
  const ring = (y, r) => radialRing(y, r, r, n);
  loft(out, 'base', [ring(-0.35, 15.24), ring(0.11, 15.24), ring(0.52, 14.01)], stone);
  loft(out, 'water', [ring(0.51, 12.91), ring(0.57, 12.91)], water);
  loft(
    out,
    'base',
    [ring(0.53, 14), ring(0.88, 13.95), ring(0.88, 12.98), ring(0.57, 12.94)],
    taupe,
    { cap: false },
  );
  loft(out, 'base', [ring(0.42, 5.42), ring(0.81, 5.42), ring(1.25, 4.69)], stone);
}
function face(out, turn, detail) {
  const divisions = detail > 1 ? 13 : detail ? 9 : 2;
  const local = (u, y) =>
    turn([u * (3.97 - (y - 1.25) * 0.044), y, 3.97 - (y - 1.25) * 0.044 + 0.055]);
  for (let i = 0; i < divisions; i++) {
    const y = 2.2 + ((i + 0.5) * 25) / divisions,
      rise = 10.15 / divisions;
    for (const u of detail > 1 ? [-0.6, 0, 0.6] : [0]) {
      const width = detail > 1 ? 0.22 : 0.43;
      const diamond = [
        local(u - width, y),
        local(u, y + rise),
        local(u + width, y),
        local(u, y - rise),
      ];
      beamPath(out, 'bronze', diamond, 0.13, 0.12, i % 2 ? edge : shadow, true);
    }
  }
  const y = 30.15,
    z = 2.93,
    n = detail ? 24 : 12;
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return turn([1.66 * Math.cos(a), y + 1.66 * Math.sin(a), z]);
  });
  const center = turn([0, y, z]);
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[(i + 1) % n];
    out.addTriangle(
      'clock',
      'palette:#ffffff',
      [center, a, b],
      normalFor(center, a, b),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      light,
    );
  }
  if (detail) beamPath(out, 'bronze', ring, 0.16, 0.16, shadow, true);
  beamPath(
    out,
    'clock',
    [turn([-0.84, y + 0.47, z + 0.09]), turn([0, y, z + 0.09]), turn([0.91, y + 0.62, z + 0.09])],
    0.119,
    0.115,
    shadow,
  );
  if (detail > 1)
    for (let i = 0; i < 12; i++) {
      const a = (2 * Math.PI * i) / 12;
      beam(
        out,
        'clock',
        turn([1.35 * Math.cos(a), y + 1.35 * Math.sin(a), z + 0.083]),
        turn([1.51 * Math.cos(a), y + 1.51 * Math.sin(a), z + 0.083]),
        0.078,
        0.058,
        shadow,
      );
    }
}
function build(out, detail) {
  basin(out, detail);
  loft(out, 'bronze', [bodyRing(1.13, 3.97), bodyRing(28.49, 2.77), bodyRing(31.94, 2.69)], bronze);
  loft(out, 'gold', [bodyRing(31.69, 2.87), bodyRing(32.39, 2.87), bodyRing(37, 0.06)], gold);
  for (const turn of turns) {
    face(out, turn, detail);
    beam(out, 'bronze', turn([3.9, 1.26, 3.95]), turn([2.67, 32, 2.74]), 0.154, 0.206, edge);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
