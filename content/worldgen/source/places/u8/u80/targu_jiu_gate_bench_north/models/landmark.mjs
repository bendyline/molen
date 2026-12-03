import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.94 },
};

const top = rgb('e0d9c8');
const benchStone = ['c9c1b6', 'd1c9bc', 'c7beb1', 'cec5b6'].map(rgb);
export const stoneBenches = [
  { length: 1.7, depth: 0.82, height: 0.79, seat: 0.425, back: 0.214 },
  { length: 0.89, depth: 0.81, height: 0.89, seat: 0.45, back: 0.233 },
];

// Monolithic L section with seating against a high, subtly battered stone back.
export function bench(out, tier, profile, x = 0, z = 0, floor = 0, facing = 1) {
  const { length, depth, height, seat, back } = profile;
  if (tier === 0) {
    abox(
      out,
      'stone',
      [x - length / 2, floor, z - depth / 2],
      [x + length / 2, floor + seat, z + depth / 2],
      benchStone[0],
    );
    const far = z - (facing * depth) / 2;
    const near = far + facing * back;
    abox(
      out,
      'stone',
      [x - length / 2, floor + seat, Math.min(far, near)],
      [x + length / 2, floor + height, Math.max(far, near)],
      benchStone[1],
    );
    return;
  }
  const section = [
    [-depth / 2 + 0.008, 0],
    [depth / 2 - 0.01, 0],
    [depth / 2, seat - 0.015],
    [depth / 2 - 0.012, seat],
    [-depth / 2 + back + 0.011, seat + 0.006],
    [-depth / 2 + back, seat + 0.026],
    [-depth / 2 + back * 0.92, height - 0.014],
    [-depth / 2 + back * 0.86, height],
    [-depth / 2 + 0.016, height - 0.01],
    [-depth / 2 + 0.003, height - 0.031],
  ];
  const capDepth = tier === 1 ? 0 : 0.016;
  const middle = section.map(([u, y]) => [u * 0.985, seat + (y - seat) * 0.977]);
  const sections = facing > 0 ? section : [...section].reverse();
  const endSections = facing > 0 ? middle : [...middle].reverse();
  const ring = (offset, nodes) => nodes.map(([u, y]) => [x + offset, floor + y, z + facing * u]);
  const wornSections =
    tier === 3
      ? [-0.28, -0.1, 0.14, 0.32].map((fraction, j) =>
          ring(
            length * fraction,
            sections.map(([u, y], i) => [u, y]),
          ),
        )
      : [];
  const sideRings =
    capDepth === 0
      ? [ring(-length / 2, sections), ring(length / 2, sections)]
      : [
          ring(-length / 2, endSections),
          ring(-length / 2 + capDepth, sections),
          ...wornSections,
          ring(length / 2 - capDepth, sections),
          ring(length / 2, endSections),
        ];
  for (let j = 1; j < sideRings.length; j++) {
    const a = sideRings[j - 1],
      b = sideRings[j];
    for (let i = 0; i < sections.length; i++) {
      const k = (i + 1) % sections.length;
      const sectionEdge = facing > 0 ? i : (2 * sections.length - 2 - i) % sections.length;
      const topSurface = sectionEdge === 3 || sectionEdge === 7;
      quad4(
        out,
        'stone',
        a[i],
        b[i],
        b[k],
        a[k],
        topSurface ? top : benchStone[sectionEdge % benchStone.length],
      );
    }
  }
  // Earcut the complete concave L profile, then explicitly wind each end outward.
  for (const offset of [-length / 2, length / 2]) {
    const cap = capDepth === 0 ? section : middle;
    const capMesh = new MeshBufferBuilder();
    if (
      !capMesh.addCap(
        'stone',
        'palette:#ffffff',
        cap,
        [],
        () => offset,
        [0, 1, 0],
        (p) => p,
        benchStone[0],
      )
    )
      throw new Error('Stone bench L-section cap triangulation failed');
    const geometry = capMesh.finalize();
    for (let index = 0; index < geometry.indices.length; index += 3) {
      const points = [0, 1, 2].map((n) => {
        const k = geometry.indices[index + n] * 3;
        return [
          x + geometry.positions[k + 1],
          floor + geometry.positions[k + 2],
          z + facing * geometry.positions[k],
        ];
      });
      const [a, b, c] = points;
      const normalX = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
      if (normalX * offset < 0) points.reverse();
      tri(out, 'stone', ...points, benchStone[0]);
    }
  }
}

const profile = stoneBenches[0];
export function buildSkyline(out) {
  bench(out, 0, profile);
}
export function buildDistrict(out) {
  bench(out, 1, profile);
}
export function buildStreet(out) {
  bench(out, 2, profile);
}
export function buildCloseup(out) {
  bench(out, 3, profile);
}
export const buildMaster = buildCloseup;
