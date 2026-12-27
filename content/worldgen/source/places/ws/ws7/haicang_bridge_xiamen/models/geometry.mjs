import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** The east-channel three-span Haicang suspension crossing. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.25 },
  cable: {
    slot: 'trim',
    localRef: 'palette:#6e7874',
    name: 'Main suspension cables and hangers',
    roughness: 0.57,
    metallic: 0.29,
  },
  road: {
    slot: 'roof',
    localRef: 'palette:#6a6e64',
    name: 'Asphalt and lane markings',
    roughness: 0.96,
  },
};
const concrete = rgb('c9cbc2'),
  darker = rgb('a3a89f'),
  steel = rgb('879995');
const cable = rgb('838f87'),
  road = rgb('636b65'),
  marks = rgb('d3cbb6');

// Match the exposed asphalt surface at the station heights in replaceRoads.
const deck = (z) =>
  Math.abs(z) <= 324 ? 59.8 - (2.4 * Math.abs(z)) / 324 : 57.4 - (4.6 * (Math.abs(z) - 324)) / 230;
const central = (z) => 72 + 61 * (z / 324) ** 2;
function sideCable(z) {
  const start = z < 0 ? -324 : 324;
  const frac = (Math.abs(z) - 324) / 230;
  return 49 + (central(start) - 49) * (1 - frac) * (1 - 0.17 * frac);
}
function deckAssembly(out, detail) {
  const z = detail
    ? [-554, -492, -424, -324, -219, -108, 0, 108, 219, 324, 424, 492, 554]
    : [-554, -324, 0, 324, 554];
  beamPath(
    out,
    'steel',
    z.map((v) => [0, deck(v) - 1.77, v]),
    33.2,
    3.48,
    steel,
  );
  beamPath(
    out,
    'road',
    z.map((v) => [0, deck(v) + 0.09, v]),
    31.24,
    0.22,
    road,
  );
  beamPath(
    out,
    'concrete',
    z.map((v) => [0, deck(v) + 0.28, v]),
    0.63,
    0.45,
    darker,
  );
  if (detail) {
    for (const side of [-1, 1]) {
      const x = side * 16.38;
      beamPath(
        out,
        'steel',
        z.map((v) => [x, deck(v) + 0.78, v]),
        0.19,
        0.54,
        concrete,
      );
      const posts = [0, 25, 50, 80][detail];
      for (let i = 0; i < posts; i++) {
        const v = -545 + (1090 * i) / (posts - 1);
        beam(out, 'steel', [x, deck(v) - 0.12, v], [x, deck(v) + 0.91, v], 0.13, 0.12, darker);
      }
    }
  }
  if (detail > 1) {
    const laneCount = detail === 2 ? 16 : 31;
    for (const line of [-10, -5, 5, 10]) {
      for (let i = 0; i < laneCount; i++) {
        const z = -549 + (1098 * i) / laneCount;
        beam(
          out,
          'road',
          [line, deck(z) + 0.25, z],
          [line, deck(z + 14) + 0.25, z + 14],
          0.12,
          0.08,
          marks,
        );
      }
    }
  }
}
function tower(out, z, detail) {
  for (const side of [-1, 1]) {
    const at = (y, x, w, d) => chamferedRectangle(side * x, y, z, w, d, 0.92);
    const rings = [
      at(-9, 18.82, 10.6, 13.9),
      at(1.38, 18.79, 10.3, 13.5),
      at(22.75, 18.32, 9.0, 11.7),
      at(63, 17.6, 8.15, 10.1),
      at(109.5, 16.79, 6.95, 8.7),
      at(130.76, 16.1, 5.3, 6.8),
      at(135, 16.03, 4.52, 6.04),
    ];
    loft(out, 'concrete', detail ? rings : rings.filter((_, i) => [0, 3, 6].includes(i)), concrete);
    if (detail) {
      box(
        out,
        'concrete',
        [side * 18.82 - 7.3, -1.7, z - 9.4],
        [side * 18.82 + 7.3, 2.56, z + 9.4],
        darker,
      );
      box(
        out,
        'steel',
        [side * 16.03 - 1.18, 131.44, z - 2.46],
        [side * 16.03 + 1.18, 133.68, z + 2.46],
        darker,
      );
    }
  }
  for (const [y, width, height, depth] of [
    [31.2, 35.9, 5.3, 6.4],
    [76, 35.56, 8.0, 7.2],
    [126, 34.14, 6.2, 6.45],
  ]) {
    loft(
      out,
      'concrete',
      [
        chamferedRectangle(0, y - height / 2, z, width, depth, 0.37),
        chamferedRectangle(0, y + height / 2, z, width + 0.72, depth, 0.42),
      ],
      y < 50 ? darker : concrete,
    );
  }
}
function cableSets(out, detail) {
  const segments = [5, 17, 30, 42][detail],
    sideCount = [3, 8, 14, 18][detail];
  for (const x of [-16.1, 16.1]) {
    const sample = (n, a, b, profile) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const v = a + ((b - a) * i) / n;
        return [x, profile(v), v];
      });
    const radius = [0.69, 0.48, 0.32, 0.29][detail];
    const sides = detail > 1 ? 6 : 4;
    tubePath(out, 'cable', sample(segments, -324, 324, central), radius, cable, sides);
    for (const s of [-1, 1])
      tubePath(out, 'cable', sample(sideCount, s * 324, s * 554, sideCable), radius, cable, sides);
    const division = segments;
    for (let i = 1; i < division; i++) {
      const v = -324 + (648 * i) / division;
      beam(
        out,
        'cable',
        [x, deck(v) - 0.13, v],
        [x, central(v), v],
        detail ? 0.19 : 0.38,
        0.2,
        cable,
      );
    }
    if (detail) {
      const n = sideCount;
      for (const s of [-1, 1])
        for (let i = 1; i < n; i++) {
          const v = s * (324 + (230 * i) / n);
          if (sideCable(v) <= deck(v) + 0.12) continue;
          beam(out, 'cable', [x, deck(v) - 0.13, v], [x, sideCable(v), v], 0.18, 0.17, cable);
        }
    }
  }
}
function anchorBlocks(out, detail) {
  for (const side of [-1, 1]) {
    const z = side * 550;
    const rim = (y, w, d) => chamferedRectangle(0, y, z, w, d, 1.5);
    loft(
      out,
      'concrete',
      [rim(-9, 50.2, 38.1), rim(16.1, 46.2, 38.1), rim(45, 36.7, 15.3), rim(49.8, 33.81, 9.1)],
      darker,
    );
    if (detail) box(out, 'concrete', [-16.31, 47.1, z - 9.63], [16.31, 50.2, z + 9.63], concrete);
  }
}
function bridge(target, detail) {
  // The section builder sweeps along Z. The viewer clips bridge approaches along local X.
  const rotate = ([x, y, z]) => [z, y, -x];
  const turn =
    (method) =>
    (slot, ref, points, normal, ...rest) =>
      target[method](slot, ref, points.map(rotate), rotate(normal), ...rest);
  const out = {
    addQuad: turn('addQuad'),
    addTriangle: turn('addTriangle'),
    addConvexPolygon: turn('addConvexPolygon'),
  };

  deckAssembly(out, detail);
  tower(out, -324, detail);
  tower(out, 324, detail);
  cableSets(out, detail);
  anchorBlocks(out, detail);
}
export const buildSkyline = outward((out) => bridge(out, 0));
export const buildDistrict = outward((out) => bridge(out, 1));
export const buildStreet = outward((out) => bridge(out, 2));
export const buildCloseup = outward((out) => bridge(out, 3));
