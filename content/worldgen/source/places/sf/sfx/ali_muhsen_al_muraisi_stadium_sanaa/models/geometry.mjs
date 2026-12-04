import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.92, metallic: 0 },
  base: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.93, metallic: 0 },
  brick: { graph: 'brick_longformat', slot: 'trim', roughness: 0.92, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.72, metallic: 0.21 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.22 },
  ground: {
    localRef: 'palette:#ffffff',
    name: 'athletics materials and terrace colors',
    slot: 'foundation',
    roughness: 0.96,
    metallic: 0,
  },
};

const concrete = [0.69, 0.66, 0.59];
const stone = [0.83, 0.8, 0.71];
const brick = [0.57, 0.36, 0.3];
const steel = [0.62, 0.64, 0.61];
const canopy = [0.71, 0.72, 0.67];
const pitch = [0.28, 0.43, 0.26];
const track = [0.59, 0.35, 0.3];
const white = [0.82, 0.8, 0.7];
const seats = [
  [0.31, 0.45, 0.56],
  [0.69, 0.56, 0.29],
  [0.62, 0.34, 0.3],
];

function capsule(radius, y, subdivisions) {
  return [-1, 1].flatMap((side, k) =>
    Array.from({ length: subdivisions + 1 }, (_, i) => {
      const theta = (Math.PI * i) / subdivisions + (1 - k) * Math.PI;
      return [radius * Math.cos(theta), y, side * 39.0 + radius * Math.sin(theta)];
    }),
  );
}

function panel(out, slot, p, direction, tint) {
  const n = normalFor(...p.slice(0, 3));
  const winding = n.reduce((sum, v, axis) => sum + v * direction[axis], 0) > 0 ? p : p.toReversed();
  quad(out, slot, winding, normalFor(...winding.slice(0, 3)), tint);
}

function surfacesBetween(out, a, b, dir, slot, tintFor) {
  for (let i = 0; i < a.length; i++) {
    const next = (i + 1) % a.length;
    const look = dir(a[i], a[next]);
    panel(out, slot, [a[i], a[next], b[next], b[i]], look, tintFor(i));
  }
}

function bowl(out, detail) {
  const segments = [12, 22, 36][detail];
  const ring = (r, y) => capsule(r, y, segments);
  const outwards = (a, b) => [a[0] + b[0], 0, a[2] + b[2]];
  const up = () => [0, 1, 0];
  const same = (c) => () => c;
  surfacesBetween(out, ring(65.1, 0), ring(65.1, 12.88), outwards, 'wall', same(stone));
  surfacesBetween(out, ring(65.1, 12.88), ring(64.3, 13.51), outwards, 'base', same(concrete));
  surfacesBetween(out, ring(64.3, 13.51), ring(62.6, 13.28), up, 'base', same(concrete));
  const levels = [4, 8, 14][detail];
  for (let step = 0; step < levels; step++) {
    const inner = 48.43 + (14.16 * step) / levels;
    const outer = 48.43 + (14.16 * (step + 1)) / levels;
    const low = 1.63 + (11.65 * step) / levels;
    const high = 1.63 + (11.65 * (step + 1)) / levels;
    const tint = (i) =>
      detail && i % 9 === 0 ? concrete : seats[Math.floor(i / 4) % seats.length];
    surfacesBetween(out, ring(inner, low), ring(outer, high), up, 'ground', tint);
  }
  surfacesBetween(out, ring(46.85, 0.16), ring(48.43, 1.63), up, 'base', same(concrete));
  surfacesBetween(out, ring(36.1, 0.16), ring(46.85, 0.16), up, 'ground', same(track));
  const field = ring(36.12, 0.165);
  for (let i = 0; i < field.length; i++) {
    const p = [[0, 0.165, 0], field[(i + 1) % field.length], field[i]];
    out.addTriangle(
      'ground',
      'palette:#ffffff',
      p,
      [0, 1, 0],
      [
        [0.5, 0.5],
        [0, 1],
        [1, 0],
      ],
      pitch,
    );
  }
  if (!detail) return;
  const lines = detail > 1 ? 6 : 3;
  for (let i = 1; i < lines; i++) {
    const radius = 36.1 + (i * 10.75) / lines;
    surfacesBetween(
      out,
      ring(radius, 0.181),
      ring(radius + 0.058, 0.181),
      up,
      'ground',
      same(white),
    );
  }
  box(out, 'ground', [-32.1, 0.165, -0.03], [32.1, 0.177, 0.03], white);
}

function facadeAndCanopy(out, detail) {
  box(out, 'base', [59.1, 0, -42.66], [77.02, 0.56, 42.66], concrete);
  box(out, 'wall', [61.05, 0.56, -40.43], [66.9, 10.25, 40.4], stone);
  box(out, 'brick', [66.61, 0.56, -12.51], [70.85, 12.42, 12.49], brick);
  const count = [5, 9, 15][detail];
  for (let i = 0; i < count; i++) {
    const z = -38.4 + (76.8 * i) / (count - 1);
    box(out, 'wall', [70.33, 0.56, z - 0.51], [71.47, 7.98, z + 0.51], stone);
  }
  box(out, 'wall', [66.5, 7.98, -41.05], [72.15, 9.14, 40.96], stone);
  const roof = [
    [40.83, 19.08, -43.58],
    [65.6, 23.29, -43.58],
    [65.6, 23.29, 43.58],
    [40.83, 19.08, 43.58],
  ];
  panel(out, 'roof', roof, [0, 1, 0], canopy);
  const underside = roof.map(([x, y, z]) => [x, y - 0.46, z]);
  panel(out, 'roof', underside, [0, -1, 0], canopy);
  const edgeNormals = [
    [0, 0, -1],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ];
  for (const [i, outward] of edgeNormals.entries()) {
    const next = (i + 1) % roof.length;
    panel(out, 'roof', [roof[i], roof[next], underside[next], underside[i]], outward, canopy);
  }
  box(out, 'roof', [65.31, 22.78, -43.57], [65.83, 23.3, 43.57], canopy);
  const supports = [4, 7, 11][detail];
  for (let i = 0; i < supports; i++) {
    const z = -41.0 + (82.0 * i) / (supports - 1);
    tube(out, 'steel', [63.69, 12.13, z], [64.83, 23.23, z], 0.31, steel, 4);
    if (detail) tube(out, 'steel', [63.77, 16.98, z], [51.37, 20.71, z], 0.18, steel, 4);
  }
}

function lightMast(out, x, z, detail) {
  tube(out, 'steel', [x, 0.2, z], [x, 37.22, z], 0.61, steel, detail ? 8 : 4);
  box(out, 'base', [x - 1.64, 0, z - 1.64], [x + 1.64, 0.24, z + 1.64], concrete);
  box(out, 'steel', [x - 2.55, 35.28, z - 0.46], [x + 2.55, 38.23, z + 0.46], steel);
  if (detail) {
    for (const offset of [-1.58, -0.52, 0.52, 1.58]) {
      box(
        out,
        'roof',
        [x + offset - 0.35, 36.21, z - 0.57],
        [x + offset + 0.35, 37.44, z + 0.57],
        canopy,
      );
    }
  }
}

function build(out, detail) {
  bowl(out, detail);
  facadeAndCanopy(out, detail);
  for (const x of [-60.8, 60.8]) for (const z of [-79.6, 79.6]) lightMast(out, x, z, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
