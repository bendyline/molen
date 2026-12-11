import {
  loft,
  radialRing,
  beam,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  tri,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
};
const stone = rgb('c9aa8b'),
  pale = rgb('c6bba7'),
  trim = rgb('c6a78b');
const varied = (base, seed, amount = 0.045) =>
  base.map((v) => v * (1 + amount * Math.sin(seed * 2.47)));
const box = (out, slot, x, z, width, depth, bottom, top, color) =>
  abox(
    out,
    slot,
    [x - width / 2, bottom, z - depth / 2],
    [x + width / 2, top, z + depth / 2],
    color,
  );

function column(out, x, z, tier, seed) {
  const base = 0.96,
    height = 6.12,
    radius = 0.63,
    neck = 5.45;
  const sides = [4, 8, 40, 80][tier];
  const ring = (y, r, fluted) =>
    radialRing(base + y, r, r, sides).map(([px, py, pz], i) => {
      const a = (-i / sides) * Math.PI * 2;
      const flute = fluted && tier >= 2 ? 1 - 0.045 * (1 - Math.cos(a * 20)) : 1;
      const wear = tier === 3 ? 1 + 0.018 * Math.sin(i * 1.7 + seed + y) : 1;
      return [x + px * flute * wear, py, z + pz * flute * wear];
    });
  const color = varied(stone, seed);
  const fractions = tier === 3 ? [0, 0.18, 0.37, 0.57, 0.78, 1] : tier === 2 ? [0, 0.5, 1] : [0, 1];
  const radiusAt = (t) => radius * (1 - 0.26 * t + 0.052 * Math.sin(Math.PI * t));
  for (let i = 1; i < fractions.length; i++) {
    const a = fractions[i - 1],
      b = fractions[i];
    loft(
      out,
      'stone',
      [ring(a * neck, radiusAt(a), true), ring(b * neck, radiusAt(b), true)],
      varied(color, seed + i, 0.035),
      { cap: false },
    );
  }
  if (tier === 0) {
    const r = 0.82,
      y = base + neck,
      top = base + height;
    for (const [p, q] of [
      [
        [-r, -r],
        [r, -r],
      ],
      [
        [r, -r],
        [r, r],
      ],
      [
        [r, r],
        [-r, r],
      ],
      [
        [-r, r],
        [-r, -r],
      ],
    ]) {
      quad4(
        out,
        'stone',
        [x + q[0], y, z + q[1]],
        [x + p[0], y, z + p[1]],
        [x + p[0], top, z + p[1]],
        [x + q[0], top, z + q[1]],
        color,
      );
    }
  } else {
    const rings =
      tier === 1
        ? [
            [neck - 0.08, 0.49],
            [5.93, 0.82],
          ]
        : [
            [neck - 0.08, 0.49],
            [5.58, 0.52],
            [5.82, 0.78],
            [5.93, 0.82],
          ];
    const capitalSides = tier === 1 ? 8 : 16;
    loft(
      out,
      'stone',
      rings.map(([y, r]) =>
        radialRing(base + y, r, r, capitalSides).map(([px, py, pz]) => [x + px, py, z + pz]),
      ),
      color,
      { cap: false },
    );
    box(out, 'stone', x, z, 1.72, 1.72, base + 5.93, base + height, color);
  }
}

function masonryProfile(out, profile, z, depth, color) {
  // Each profile is a monotone upper boundary above a flat base: independent trapezoids
  // keep every exterior face outward-wound, including the uneven surviving crown.
  const bottom = profile[0][1];
  for (let i = 1; i + 1 < profile.length; i++) {
    const [x0, y0] = profile[i],
      [x1, y1] = profile[i + 1];
    const a = [x0, bottom, z - depth / 2],
      b = [x1, bottom, z - depth / 2],
      c = [x1, y1, z - depth / 2],
      d = [x0, y0, z - depth / 2];
    const A = [x0, bottom, z + depth / 2],
      B = [x1, bottom, z + depth / 2],
      C = [x1, y1, z + depth / 2],
      D = [x0, y0, z + depth / 2];
    quad4(out, 'trim', b, a, d, c, color);
    quad4(out, 'trim', A, B, C, D, color);
    quad4(out, 'trim', d, D, C, c, color);
    quad4(out, 'trim', a, b, B, A, color);
    if (i === 1) quad4(out, 'trim', a, A, D, d, color);
    if (i + 2 === profile.length) quad4(out, 'trim', B, b, c, C, color);
  }
}

function entablature(out, tier) {
  const y = 7.08;
  // Only the low architrave survives along the long sides; no reconstructed roof.
  for (const x of [-6.42, 6.42]) box(out, 'trim', x, 0, 1.16, 32.16, y, 7.92, trim);
  for (const z of [-15.45, 15.45]) box(out, 'trim', 0, z, 12.0, 1.18, y, 7.92, trim);
  // The east front retains a narrow, tall central fragment; the west keeps its broad pediment.
  box(out, 'trim', 0, 15.45, 8.0, 1.08, 7.92, 8.85, trim);
  masonryProfile(
    out,
    [
      [0, 8.85],
      [-2.65, 10.55],
      [-1.2, 10.8],
      [0.1, 11.12],
      [1.4, 10.76],
      [2.65, 10.51],
    ],
    15.45,
    1.02,
    trim,
  );
  box(out, 'trim', -0.05, 15.45, 2.45, 1.2, 10.87, 11.28, varied(trim, 42));
  box(out, 'trim', 0, -15.45, 12.2, 1.12, 7.92, 9.05, trim);
  masonryProfile(
    out,
    [
      [0, 9.05],
      [-5.55, 9.75],
      [-1.15, 11.02],
      [0.1, 11.25],
      [4.7, 10.03],
      [5.55, 9.8],
    ],
    -15.45,
    1.05,
    trim,
  );
  if (tier > 0) {
    beam(out, 'trim', [-5.65, 9.8, -15.45], [0.1, 11.32, -15.45], 1.2, 0.21, pale);
    beam(out, 'trim', [0.1, 11.32, -15.45], [5.65, 9.85, -15.45], 1.2, 0.21, pale);
  }
  if (tier >= 2) {
    for (const [z, count, half, top] of [
      [15.45, 7, 3.6, 8.82],
      [-15.45, 11, 5.7, 9.0],
    ]) {
      for (let i = 0; i < count; i++) {
        const x = -half + (i * half * 2) / (count - 1);
        for (const face of [-1, 1]) {
          box(out, 'trim', x, z + face * 0.565, 0.49, 0.07, 7.96, top, varied(trim, i + z, 0.055));
          if (tier === 3)
            for (const dx of [-0.16, 0, 0.16])
              box(
                out,
                'trim',
                x + dx,
                z + face * 0.611,
                0.064,
                0.032,
                8,
                top - 0.02,
                varied(trim, i + z, 0.04),
              );
        }
      }
    }
    for (const side of [-1, 1])
      for (let i = 0; i < 13; i++) {
        const z = -15.45 + (i * 30.9) / 12;
        // Broken block lips and joints have finite width, avoiding overlapping coplanar caps.
        box(
          out,
          'trim',
          side * 6.42,
          z,
          1.17,
          1.35,
          7.92,
          7.98 + 0.055 * (1 + Math.sin(i * 2.2)),
          varied(pale, i + side),
        );
      }
    // Coarse original masonry courses and restoration patches in the taller east fragment.
    for (let i = 0; i < 3; i++)
      for (const face of [-1, 1])
        box(
          out,
          'trim',
          0,
          15.45 + face * 0.522,
          5.12,
          0.028,
          9.15 + i * 0.43,
          9.18 + i * 0.43,
          varied(trim, i, 0.1),
        );
  }
}

function interior(out, tier) {
  // Present low cella bed and pronaos remnants. The ancient eight Ionic columns are not rebuilt.
  box(out, 'stone', 0, -2.8, 7.64, 17.9, 0.96, 1.74, pale);
  for (const x of [-3.55, 3.55])
    box(out, 'stone', x, -2.8, 0.65, 18.8, 1.74, tier === 0 ? 2.05 : 2.12, pale);
  box(out, 'stone', 0, -11.65, 7.65, 0.65, 1.74, 2.11, pale);
  for (let i = 0; i < 3; i++)
    box(out, 'stone', 0, 6.6 + i * 0.42, 6.3, 0.44, 0.96, 1.74 - i * 0.25, pale);
  if (tier > 0) {
    for (const x of [-3.0, -1, 1, 3.0])
      box(out, 'stone', x, 10.2, 1.05, 1.05, 0.96, 1.28, varied(pale, x));
    for (const x of [-3.5, 3.5])
      for (const z of [7.0, 10.2])
        box(out, 'stone', x, z, 0.83, 0.94, 0.96, 1.48, varied(pale, x + z));
  }
  if (tier >= 2)
    for (let i = 0; i < 12; i++) {
      const x = i % 2 ? 3.58 : -3.58,
        z = -10.7 + Math.floor(i / 2) * 3.05;
      box(
        out,
        'stone',
        x,
        z,
        0.69,
        2.35,
        2.09,
        2.18 + 0.12 * (1 + Math.sin(i)),
        varied(stone, i, 0.06),
      );
    }
}

function build(out, tier) {
  box(out, 'stone', 0, 0, 16.1, 34.45, -0.5, 0.32, pale);
  box(out, 'stone', 0, 0, 15.32, 33.66, 0.32, 0.64, pale);
  box(out, 'stone', 0, 0, 14.54, 32.88, 0.64, 0.96, pale);
  const cols = [];
  for (const z of [-15.45, 15.45])
    for (let i = 0; i < 6; i++) cols.push([-6.42 + (i * 12.84) / 5, z]);
  for (const x of [-6.42, 6.42])
    for (let i = 1; i < 12; i++) cols.push([x, -15.45 + (i * 30.9) / 12]);
  cols.forEach(([x, z], i) => column(out, x, z, tier, i));
  entablature(out, tier);
  interior(out, tier);
  if (tier >= 2) {
    for (const z of [-17.225, 17.225])
      for (let i = 0; i < 8; i++)
        box(out, 'stone', -7 + i * 2, z, 0.025, 0.018, -0.25, 0.3, varied(pale, i, 0.12));
    for (const x of [-8.05, 8.05])
      for (let i = 0; i < 17; i++)
        box(out, 'stone', x, -16 + i * 2, 0.018, 0.025, -0.25, 0.3, varied(pale, i, 0.12));
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
