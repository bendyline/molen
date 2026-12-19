/** The photographed canopy, surface cap and guarded cistern vault mouths. */

import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  ashlar: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  cap: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98 },
};
const colors = Object.fromEntries(
  Object.entries({
    roof: 'eaefef',
    fascia: 'c5cac9',
    beam: '64594b',
    rail: '9d6b60',
    limestone: 'c6baa8',
    inner: 'a29a8a',
    ashlar: 'd9c8af',
    slab: 'c7b9a6',
    hood: 'b9ada0',
    curb: 'aaa193',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const { canopy, cap, portal, stockGrades } = site;
const minimum = stockGrades.axis[0];
const mix = (a, b, t) => a + (b - a) * t;
export function grade(x, z) {
  const u = x - minimum,
    v = z - minimum;
  const i = Math.floor(u),
    j = Math.floor(v),
    a = stockGrades.values[j],
    b = stockGrades.values[j + 1];
  return mix(mix(a[i], a[i + 1], u - i), mix(b[i], b[i + 1], u - i), v - j);
}
const shade = (base, seed, spread = 0.15) => {
  const tone = 1 + (((seed * 37 + 19) % 101) / 100 - 0.5) * spread;
  return base.map((channel) => Math.min(1, channel * tone));
};
const roofHeight = (x) => canopy.profile[0] + canopy.profile[1] * x;

function sheet(out, role, x0, x1, z0, z1, height, thickness, tint) {
  const p = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  const top = p.map(([x, z]) => [x, height(x, z), z]);
  const low = top.map(([x, y, z]) => [x, y - thickness, z]);
  quad4(out, role, top[3], top[2], top[1], top[0], tint);
  quad4(out, role, low[0], low[1], low[2], low[3], tint);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, role, low[j], low[i], top[i], top[j], tint);
  }
}

function shelter(out, tier) {
  const [x0, x1] = canopy.x,
    [a, b] = canopy.z;
  sheet(out, 'roof', x0, x1, a, b, roofHeight, 0.062, colors.roof);
  const supportZ = tier === 0 ? [-5.78, 5.82] : [-5.78, -0.05, 5.82];
  for (const x of [-5.77, 5.78]) {
    for (const z of supportZ) {
      const y = grade(x, z);
      abox(out, 'cap', [x - 0.22, y - 0.1, z - 0.2], [x + 0.22, y + 0.14, z + 0.2], colors.curb);
      abox(
        out,
        'metal',
        [x - 0.052, y + 0.14, z - 0.052],
        [x + 0.052, roofHeight(x) - 0.075, z + 0.052],
        colors.beam,
      );
    }
    beam(
      out,
      'metal',
      [x, roofHeight(x) - 0.121, a + 0.08],
      [x, roofHeight(x) - 0.121, b - 0.08],
      0.084,
      0.096,
      colors.beam,
    );
  }
  for (const z of tier === 0 ? [-5.78, 5.82] : [-5.78, 0, 5.82]) {
    beam(
      out,
      'metal',
      [x0 + 0.09, roofHeight(x0) - 0.11, z],
      [x1 - 0.09, roofHeight(x1) - 0.11, z],
      0.08,
      0.115,
      colors.beam,
    );
  }
  if (tier < 2) return;
  const ribs = tier === 2 ? 26 : 88;
  for (let i = 0; i < ribs; i++) {
    const x = x0 + 0.048 + ((x1 - x0 - 0.096) * i) / (ribs - 1);
    const y = roofHeight(x) + 0.002;
    beam(
      out,
      'roof',
      [x, y, a + 0.02],
      [x, y, b - 0.02],
      0.023,
      0.016,
      shade(colors.roof, i, 0.08),
    );
  }
  for (const z of [a + 0.032, b - 0.032]) {
    beam(
      out,
      'metal',
      [x0, roofHeight(x0) - 0.017, z],
      [x1, roofHeight(x1) - 0.017, z],
      0.039,
      0.077,
      colors.fascia,
    );
  }
  for (const x of [-3.9, -1.95, 0, 1.95, 3.9]) {
    beam(
      out,
      'metal',
      [x, roofHeight(x) - 0.12, a + 0.09],
      [x, roofHeight(x) - 0.12, b - 0.09],
      0.049,
      0.062,
      colors.beam,
    );
  }
}

function visibleCap(out, tier) {
  const height = (x, z) => grade(x, z) + 0.27 + (z > -10.6 ? 0.01 : 0.05);
  const dividers = (span, opening, index, pads) =>
    [
      span[0],
      ...opening.flatMap((point) => [
        point[index] - point[index + 2] / 2,
        point[index] + point[index + 2] / 2,
      ]),
      ...pads,
      span[1],
    ].sort((a, b) => a - b);
  const nx = dividers(cap.x, cap.apertures, 0, [-0.12]);
  const nz = dividers(cap.z, cap.apertures, 1, [-10.8, -8.55]);
  // Partition the exposed lid around its two actual inspection holes.
  for (let i = 1; i < nx.length; i++) {
    for (let j = 1; j < nz.length; j++) {
      const a = nx[i - 1],
        b = nx[i],
        c = nz[j - 1],
        d = nz[j];
      const x = (a + b) / 2,
        z = (c + d) / 2;
      const hole = cap.apertures.some(
        ([u, v, w, h]) => Math.abs(x - u) < w / 2 && Math.abs(z - v) < h / 2,
      );
      if (hole) continue;
      sheet(
        out,
        'cap',
        a,
        b,
        c,
        d,
        height,
        0.29,
        shade(z < -10.8 ? colors.slab : colors.hood, i * 31 + j, 0.08),
      );
    }
  }
  for (const [i, [x, z, r]] of cap.fittings.entries()) {
    const y = height(x, z);
    const sides = [6, 8, 12, 15][tier];
    loft(
      out,
      'cap',
      [
        radialRing(y - 0.014, r * 1.24, r * 1.15, sides, [x, z]),
        radialRing(y + 0.061, r * 1.22, r * 1.12, sides, [x, z]),
        radialRing(y + 0.097, r * 0.87, r * 0.83, sides, [x, z]),
      ],
      shade(colors.slab, i + 4, 0.08),
    );
  }
}

function mouth(out, tier, center, seed) {
  const count = [5, 9, 13, 16][tier],
    y = portal.spring,
    near = portal.front,
    far = near + portal.depth;
  const w = portal.widthRadius,
    h = portal.heightRadius,
    t = portal.stoneThickness;
  const at = (i, rise, depth) => {
    const a = (Math.PI * i) / count;
    return [center - (w + rise) * Math.cos(a), y + (h + rise) * Math.sin(a), depth];
  };
  for (let i = 0; i < count; i++) {
    const b = i + 1;
    const tint = shade(colors.limestone, seed + i, 0.25);
    const inner = shade(colors.inner, seed + i, 0.25);
    const A = at(i, 0, near),
      B = at(b, 0, near),
      C = at(b, t, near),
      D = at(i, t, near);
    const F = at(i, 0, far),
      G = at(b, 0, far),
      H = at(b, t, far),
      J = at(i, t, far);
    quad4(out, 'masonry', D, C, B, A, tint);
    quad4(out, 'masonry', A, B, G, F, inner);
    quad4(out, 'masonry', C, D, J, H, tint);
    quad4(out, 'masonry', F, G, H, J, inner);
    const upper = ([x, , z]) => [x, 1.89 + 0.013 * x, z];
    quad4(out, 'masonry', C, D, upper(D), upper(C), tint);
    if (tier > 0) quad4(out, 'masonry', J, H, upper(H), upper(J), tint);
  }
  const edge = center + Math.sign(center) * (w + 0.16);
  const bottom = grade(edge, near) - 0.18;
  abox(
    out,
    'masonry',
    [edge - 0.16, bottom, near],
    [edge + 0.16, y, far],
    shade(colors.limestone, seed + 17),
  );
}

function guard(out, tier) {
  // The central pier and short collars show the mouths at the upper opening.
  // The native terrain carries the rest of the buried structure.
  const front = portal.front - 0.19;
  const pier = grade(0, portal.front) - 0.17;
  abox(
    out,
    'ashlar',
    [-0.285, pier, portal.front - 0.045],
    [0.285, 0.55, portal.front + 0.75],
    colors.ashlar,
  );
  abox(
    out,
    'masonry',
    [-0.055, 0.51, portal.front],
    [0.055, 1.89, portal.front + 0.24],
    colors.limestone,
  );
  for (const [i, x] of portal.x.entries()) mouth(out, tier, x, 31 + i * 13);
  for (const x of [-3.23, -1.61, 0, 1.61, 3.23]) {
    beam(
      out,
      'metal',
      [x, grade(x, front) - 0.02, front],
      [x, 1.52, front],
      0.039,
      0.04,
      colors.rail,
    );
  }
  for (const y of [0.39, 0.99, 1.49]) {
    beam(out, 'metal', [-3.26, y, front], [3.26, y, front], 0.036, 0.042, colors.rail);
  }
  if (tier < 2) return;
  for (const x of [-3.36, 3.36]) {
    const y = grade(x, front) - 0.12;
    abox(
      out,
      'masonry',
      [x - 0.18, y, front + 0.03],
      [x + 0.18, y + 0.46, front + 0.88],
      colors.limestone,
    );
  }
}

function build(out, tier) {
  shelter(out, tier);
  visibleCap(out, tier);
  guard(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
