import { readFileSync } from 'node:fs';
import {
  loft,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  closed,
  edge,
  face,
  floorSampler,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const terrain = floorSampler(site.grid);
const colors = palette({
  stone: 'b3ab91',
  rim: 'c6bda4',
  mulch: '61523c',
  root: '554638',
  clay: 'a25f42',
  potRim: 'b77455',
  leaves: '526842',
  lime: '6e8751',
  blossom: 'bc7680',
  cream: 'cdba9a',
  fruit: 'cfaf4f',
});
export const surfaces = {
  stone: surface('foundation', 'stone_sandstone_raw', 0.95),
  mulch: surface('foundation', 'earth_rammed', 0.98),
  clay: { slot: 'trim', localRef: 'palette:#ffffff', name: 'clay and bark', roughness: 0.93 },
  foliage: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'citrus leaf and flower colors',
    roughness: 1,
  },
};

/** Meters the borders go into the ground, deep enough for terrain that lies lower than the sampled one. */
const footing = 1.35;

function point(xz, lift) {
  return at(xz, terrain(xz) + lift);
}

function outwardCorner(outline, i) {
  const a = outline[(i + outline.length - 1) % outline.length];
  const b = outline[i];
  const c = outline[(i + 1) % outline.length];
  const sign = areaSign(outline);
  const first = edge(a, b, sign).normal;
  const second = edge(b, c, sign).normal;
  const length = 1 + first[0] * second[0] + first[2] * second[2];
  return [(first[0] + second[0]) / length, (first[2] + second[2]) / length];
}

function tuckedBorder(out, outline, tier) {
  const cornerNormals = outline.map((_, i) => outwardCorner(outline, i));
  const delta = tier === 0 ? 4.3 : tier === 1 ? 2.1 : 0.78;
  const y = tier === 0 ? 0.15 : 0.1;
  for (const [[i, a], [j, b]] of pairs(closed(outline.map((p, i) => [i, p])))) {
    const normal = edge(a, b, areaSign(outline)).normal;
    const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / delta);
    const sample = (t, inset) =>
      a.map(
        (value, k) =>
          mix(value, b[k], t) - inset * mix(cornerNormals[i][k], cornerNormals[j][k], t),
      );
    for (let step = 0; step < count; step++) {
      const u = step / count,
        v = (step + 1) / count;
      const p = sample(u, 0),
        q = sample(v, 0);
      const r = sample(u, 0.24),
        s = sample(v, 0.24);
      face(
        out,
        'stone',
        [point(p, -footing), point(q, -footing), point(q, y), point(p, y)],
        normal,
        colors.stone,
      );
      face(out, 'stone', [point(p, y), point(q, y), point(s, y), point(r, y)], up, colors.rim);
      face(
        out,
        'mulch',
        [
          point(r, 0.055),
          point(s, 0.055),
          point(sample(v, 1.0), 0.047),
          point(sample(u, 1.0), 0.047),
        ],
        up,
        colors.mulch,
      );
      // The inner edge of the planted strip goes into the ground as well.
      const m = sample(u, 1.0),
        n = sample(v, 1.0);
      face(
        out,
        'mulch',
        [point(n, -footing), point(m, -footing), point(m, 0.047), point(n, 0.047)],
        normal.map((value) => -value),
        colors.mulch,
      );
    }
  }
}

function pottedCitrus(out, [x, z], tier, index) {
  const g = terrain([x, z]),
    n = tier === 0 ? 4 : tier === 1 ? 5 : tier === 2 ? 8 : 12;
  if (tier > 0) {
    box(out, 'stone', [x - 0.42, g - footing, z - 0.42], [x + 0.42, g + 0.08, z + 0.42], colors.stone);
    const base = radialRing(g + 0.075, 0.3, 0.3, n, [x, z]);
    const lip = radialRing(g + 0.53, 0.4, 0.4, n, [x, z]);
    loft(out, 'clay', [base, lip], colors.clay);
    if (tier > 1)
      loft(
        out,
        'clay',
        [radialRing(g + 0.47, 0.42, 0.42, n, [x, z]), radialRing(g + 0.55, 0.42, 0.42, n, [x, z])],
        colors.potRim,
        { cap: false },
      );
    box(
      out,
      'clay',
      [x - 0.052, g + 0.51, z - 0.052],
      [x + 0.052, g + 1.06, z + 0.052],
      colors.root,
    );
  } else {
    loft(
      out,
      'clay',
      [radialRing(g - footing, 0.35, 0.35, n, [x, z]), radialRing(g + 0.41, 0.4, 0.4, n, [x, z])],
      colors.clay,
    );
  }
  const h = tier === 0 ? 0.81 : 1.25;
  sphere(
    out,
    'foliage',
    [x, g + h, z],
    [0.64, 0.57, 0.6],
    index % 3 === 0 ? colors.lime : colors.leaves,
    n,
    tier <= 1 ? 3 : tier + 3,
  );
  if (tier > 1) {
    sphere(
      out,
      'foliage',
      [x + 0.38, g + 1.35, z + 0.11],
      [0.34, 0.39, 0.38],
      colors.lime,
      n,
      tier + 2,
    );
    sphere(
      out,
      'foliage',
      [x - 0.25, g + 1.49, z - 0.23],
      [0.3, 0.34, 0.32],
      colors.leaves,
      n,
      tier + 2,
    );
    if (tier === 3)
      for (const [dx, dy, dz] of [
        [0.35, 1.42, 0.44],
        [-0.48, 1.27, 0.11],
        [0.08, 1.7, -0.37],
      ])
        sphere(out, 'foliage', [x + dx, g + dy, z + dz], [0.048, 0.052, 0.048], colors.fruit, 5, 3);
  }
}

function floweringEdge(out, row, tier) {
  for (const [[a, b], index] of pairs(closed(row.outlineLocalM)).map((span, i) => [span, i])) {
    const side = edge(a, b, areaSign(row.outlineLocalM));
    const count = Math.floor(side.length / (tier === 2 ? 2.8 : 1.9));
    for (let i = 0; i < count; i++) {
      const [x, , z] = side.p((side.length * (i + 0.5)) / count, 0, -0.62);
      const g = terrain([x, z]);
      sphere(out, 'foliage', [x, g + 0.21, z], [0.24, 0.24, 0.2], colors.leaves, 5, 3);
      const accent = (i + index) % 3 === 0 ? colors.cream : colors.blossom;
      sphere(out, 'foliage', [x + 0.08, g + 0.42, z], [0.095, 0.065, 0.09], accent, 5, 3);
      if (tier === 3)
        sphere(out, 'foliage', [x - 0.12, g + 0.33, z + 0.065], [0.075, 0.06, 0.075], accent, 5, 3);
    }
  }
}

function build(out, tier) {
  for (const row of site.beds) {
    tuckedBorder(out, row.outlineLocalM, tier);
    row.pots.forEach((pot, i) => {
      if (tier !== 0 || i % 2 === 0) pottedCitrus(out, pot, tier, i);
    });
    if (tier >= 2) floweringEdge(out, row, tier);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });

export const buildMaster = buildCloseup;
