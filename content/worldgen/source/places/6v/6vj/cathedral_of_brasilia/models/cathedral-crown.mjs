import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
  torus,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import fit from './cathedral-fit.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  foundation: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.83 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.15 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.56, metallic: 0.26 },
};

const concrete = rgb('ecebe2'),
  plinth = rgb('a9aaa1'),
  lead = rgb('4f595b'),
  crossColor = rgb('c6c7be');
const glasses = ['616a70', '636c71', '5f696f', '666e73', '626a70', '5e676d'].map(rgb);
const mix = (a, b, t) => a + (b - a) * t;
const profile = [
  // Height, radial axis, tangential width multiplier, radial shell depth.
  [-3.1, 29.61, 1.02, 0.99],
  [0, 29.39, 1, 0.96],
  [2, 27.11, 1.15, 1.25],
  [5, 23.53, 1.35, 1.56],
  [9, 19.4, 1.53, 1.76],
  [13, 15.89, 1.65, 1.8],
  [17, 12.85, 1.7, 1.69],
  [21, 10.66, 1.57, 1.5],
  [25, 9.64, 1.34, 1.11],
  [28, 9.83, 1.04, 0.8],
  [30.5, 10.82, 0.68, 0.58],
  [33, 12.43, 0.14, 0.18],
];
const tiers = [
  { ribs: [0, 1, 3, 6, 8, 11], roof: [1, 3, 5, 7, 9], paneBays: 1 },
  {
    ribs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    roof: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    paneBays: 2,
  },
  {
    ribs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    roof: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    paneBays: 3,
  },
  {
    ribs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    roof: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    paneBays: 6,
  },
];
const at = (angle, radius, y, tangent = 0) => [
  Math.cos(angle) * radius - Math.sin(angle) * tangent,
  y,
  Math.sin(angle) * radius + Math.cos(angle) * tangent,
];
const radiusFor = (rib, h, r) =>
  r +
  (rib.outerRadius - 29.65) * Math.max(0, 1 - h / 15) +
  ((rib.mappedInnerRadius - 7.66) * Math.max(0, h - 12)) / 21;
const subdivisions = (indices, steps) =>
  indices.flatMap((i, k) => {
    if (k === indices.length - 1) return [profile[i]];
    const a = profile[i],
      b = profile[indices[k + 1]];
    return Array.from({ length: steps }, (_, j) =>
      a.map((value, index) => mix(value, b[index], j / steps)),
    );
  });

function pier(out, rib, stations) {
  const rings = stations.map(([h, r, w, d]) => {
    const radius = radiusFor(rib, h, r);
    const half = rib.outerWidth * w * 0.5;
    return [
      [d * 0.36, -half],
      [-d * 0.64, -half * 0.86],
      [-d * 0.64, half * 0.86],
      [d * 0.36, half],
    ].map(([depth, tangent]) => at(rib.angle, radius + depth, h, tangent));
  });
  loft(out, 'wall', rings, concrete);
}

function wallRing(out, bottom, top) {
  const base = fit.outline.toReversed();
  loft(
    out,
    'foundation',
    [bottom, top].map((h) => base.map(([x, z]) => [x, h, z])),
    plinth,
  );
}

function exteriorGlazing(out, stations, bays, lod) {
  for (let ribIndex = 0; ribIndex < fit.ribs.length; ribIndex++) {
    const first = fit.ribs[ribIndex],
      second = fit.ribs[(ribIndex + 1) % fit.ribs.length];
    const seats = stations.map(([h, r, w, d], j) => {
      if (j === stations.length - 1) {
        h = 29.82;
        r = 9.63;
      }
      const start = at(
        first.angle,
        radiusFor(first, h, r) - d * 0.32,
        h,
        first.outerWidth * w * 0.44,
      );
      const end = at(
        second.angle,
        radiusFor(second, h, r) - d * 0.32,
        h,
        -second.outerWidth * w * 0.44,
      );
      return Array.from({ length: bays + 1 }, (_, i) =>
        start.map((v, j) => mix(v, end[j], i / bays)),
      );
    });
    for (let j = 1; j < seats.length; j++) {
      for (let k = 0; k < bays; k++) {
        const points = [seats[j - 1][k + 1], seats[j - 1][k], seats[j][k], seats[j][k + 1]];
        const color =
          glasses[
            lod < 2
              ? (ribIndex + Math.floor(j / 3)) % 3
              : (ribIndex * 7 + k + j * 2) % glasses.length
          ];
        quad(out, 'window', points, normalFor(points[0], points[1], points[2]), color);
      }
    }
    if (lod < 2) continue;
    for (let k = 1; k < bays; k++)
      for (let j = 1; j < seats.length; j++) {
        beam(out, 'trim', seats[j - 1][k], seats[j][k], 0.053, 0.051, lead);
      }
    for (let j = 3; j < seats.length - 1; j += lod === 3 ? 2 : 3) {
      beam(out, 'trim', seats[j][0], seats[j].at(-1), 0.055, 0.055, lead);
    }
  }
}

function build(out, lod) {
  const tier = tiers[lod];
  wallRing(out, -3.25, 0.17);
  const ribStations = subdivisions(tier.ribs, lod > 1 ? 2 : 1);
  for (const rib of fit.ribs) pier(out, rib, ribStations);
  exteriorGlazing(out, subdivisions(tier.roof, lod > 1 ? 2 : 1), tier.paneBays, lod);

  const sides = [12, 24, 32, 48][lod];
  // A recessed cap and its compression ring sit below the projecting rib tips.
  loft(
    out,
    'window',
    [radialRing(29.55, 9.49, 9.49, sides), radialRing(30.02, 9.49, 9.49, sides)],
    glasses[2],
  );
  if (lod > 0) torus(out, 'wall', [0, 29.72, 0], 9.45, 0.25, concrete, sides, lod < 2 ? 4 : 6);
  const crossSeatSides = lod === 0 ? 8 : 12;
  loft(
    out,
    'wall',
    [radialRing(29.95, 1.0, 1.0, crossSeatSides), radialRing(33.05, 0.22, 0.22, crossSeatSides)],
    concrete,
  );
  beam(
    out,
    'trim',
    [0, 31.8, 0],
    [0, 40, 0],
    lod < 2 ? 0.3 : 0.14,
    lod < 2 ? 0.3 : 0.14,
    crossColor,
  );
  beam(
    out,
    'trim',
    at(fit.ribs[0].angle, 2.16, 37.28),
    at(fit.ribs[0].angle, -2.16, 37.28),
    0.17,
    0.15,
    crossColor,
  );
  if (lod === 3) {
    torus(out, 'trim', [0, 30.22, 0], 9.0, 0.066, lead, 48, 4);
    torus(out, 'trim', [0, 0.18, 0], 28.75, 0.06, lead, 64, 4);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
