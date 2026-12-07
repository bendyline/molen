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
const stone = rgb('c4a58c'),
  pale = rgb('c8beab'),
  trim = rgb('c3a68c');
const varied = (base, i, amount = 0.04) => base.map((v) => v * (1 + amount * Math.sin(i * 2.47)));
const box = (out, slot, x, z, width, depth, bottom, top, color) =>
  abox(
    out,
    slot,
    [x - width / 2, bottom, z - depth / 2],
    [x + width / 2, top, z + depth / 2],
    color,
  );

function column(out, x, z, base, height, radius, tier, seed, outer = true) {
  const sides = tier === 0 ? 4 : tier === 1 ? 8 : outer ? (tier === 2 ? 48 : 72) : 48;
  const ring = (y, r, fluted, offset = 0) =>
    radialRing(base + y, r, r, sides).map(([px, py, pz], i) => {
      const a = (-i / sides) * Math.PI * 2;
      const flute = fluted && sides >= 48 ? 1 - 0.045 * (1 - Math.cos(a * 24)) : 1;
      const wear = tier >= 3 ? 1 + 0.02 * Math.sin(i * 2.2 + seed + y) : 1;
      return [x + px * flute * wear, py, z + pz * flute * wear + offset];
    });
  const neck = height * 0.88;
  const color = varied(stone, seed);
  if (tier === 0) {
    loft(out, 'stone', [ring(0, radius, false), ring(neck, radius * 0.76, false)], color, {
      cap: false,
    });
    if (!outer) return;
    const a = radius * 1.18,
      y = base + neck,
      b = base + height;
    for (const [p, q] of [
      [
        [-a, -a],
        [a, -a],
      ],
      [
        [a, -a],
        [a, a],
      ],
      [
        [a, a],
        [-a, a],
      ],
      [
        [-a, a],
        [-a, -a],
      ],
    ]) {
      const A = [x + p[0], y, z + p[1]],
        B = [x + q[0], y, z + q[1]],
        C = [x + q[0], b, z + q[1]],
        D = [x + p[0], b, z + p[1]];
      quad4(out, 'stone', B, A, D, C, color);
    }
    return;
  }
  const steps = tier === 1 ? [0, 0.48, 1] : tier === 2 ? [0, 1] : [0, 0.25, 0.5, 0.75, 1];
  for (let j = 1; j < steps.length; j++) {
    const t0 = steps[j - 1],
      t1 = steps[j],
      r = (t) => radius * (1 - 0.24 * t + 0.045 * Math.sin(Math.PI * t));
    const edge = 0;
    loft(
      out,
      'stone',
      [ring(t0 * neck + edge, r(t0), true), ring(t1 * neck - edge, r(t1), true)],
      varied(color, seed + j, 0.035),
      { cap: false },
    );
  }
  const capital =
    tier === 1
      ? [
          [neck - 0.08, radius * 0.76],
          [height * 0.96, radius * 1.2],
        ]
      : [
          [neck - 0.08, radius * 0.76],
          [height * 0.9, radius * 0.8],
          [height * 0.94, radius * 1.17],
          [height * 0.96, radius * 1.2],
        ];
  loft(
    out,
    'stone',
    capital.map(([y, r]) => {
      const points = ring(y, r, false);
      return tier === 2 && outer ? points.filter((_, i) => i % 4 === 0) : points;
    }),
    color,
    { cap: false },
  );
  box(out, 'stone', x, z, radius * 2.42, radius * 2.42, base + height * 0.96, base + height, color);
}

function pediment(out, z, tier) {
  const low = 12.25,
    high = 15.65,
    half = 11.6,
    depth = 1.12;
  const A = [-half, low, z - depth / 2],
    B = [half, low, z - depth / 2],
    C = [0, high, z - depth / 2],
    D = [-half, low, z + depth / 2],
    E = [half, low, z + depth / 2],
    F = [0, high, z + depth / 2];
  tri(out, 'trim', C, B, A, trim);
  tri(out, 'trim', D, E, F, trim);
  quad4(out, 'trim', A, D, F, C, trim);
  quad4(out, 'trim', B, C, F, E, trim);
  quad4(out, 'trim', A, B, E, D, trim);
  if (tier) {
    for (const side of [-1, 1])
      beam(out, 'trim', [side * 11.75, 12.3, z], [0, 15.78, z], 1.55, 0.32, pale);
    if (tier >= 2)
      for (let row = 0; row < 5; row++) {
        const y = low + row * 0.62,
          w = half * (1 - (y - low) / (high - low));
        for (let x = -w + 1.1; x < w - 1; x += 2.25) {
          for (const side of [-1, 1])
            box(
              out,
              'trim',
              x,
              z + side * (depth / 2 + 0.012),
              0.018,
              0.022,
              y,
              y + 0.58,
              varied(trim, row + x, 0.14),
            );
        }
      }
  }
}

function entablature(out, tier) {
  const bands =
    tier === 0
      ? [[10.08, 12.28, 1.55]]
      : [
          [10.08, 11.02, 1.5],
          [11.02, 11.15, 1.64],
          [11.15, 12.03, 1.46],
          [12.03, 12.28, 1.86],
        ];
  for (const [bottom, top, width] of bands) {
    for (const x of [-10.65, 10.65]) box(out, 'trim', x, 0, width, 57.9, bottom, top, trim);
    for (const z of [-28.2, 28.2]) box(out, 'trim', 0, z, 22.8 - width, width, bottom, top, trim);
  }
  if (tier >= 2) {
    // Alternating triglyphs and metopes; shallow three-channel geometry, not a painted shadow.
    const glyph = (x, z, angle, index) => {
      const c = Math.cos(angle),
        s = Math.sin(angle),
        local = (p) => [x + c * p[0] + s * p[2], p[1], z - s * p[0] + c * p[2]];
      const adapter = {
        ...out,
        addQuad: (slot, ref, ps, n, uv, color) =>
          out.addQuad(
            slot,
            ref,
            ps.map(local),
            [c * n[0] + s * n[2], n[1], -s * n[0] + c * n[2]],
            uv,
            color,
          ),
        addTriangle: (slot, ref, ps, n, uv, color) =>
          out.addTriangle(
            slot,
            ref,
            ps.map(local),
            [c * n[0] + s * n[2], n[1], -s * n[0] + c * n[2]],
            uv,
            color,
          ),
      };
      box(adapter, 'trim', 0, 0, 0.73, 0.055, 11.18, 12.0, varied(trim, index, 0.045));
      if (tier === 3)
        for (const u of [-0.25, 0, 0.25])
          box(adapter, 'trim', u, 0.04, 0.11, 0.05, 11.18, 12.0, varied(trim, index, 0.025));
    };
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 27; i++)
        glyph(sign * 11.412, -28.2 + (i * 56.4) / 26, (sign * Math.PI) / 2, i);
      for (let i = 0; i < 11; i++)
        glyph(-10.65 + (i * 21.3) / 10, sign * 28.962, sign === 1 ? 0 : Math.PI, i + 30);
    }
  }
}

function inner(out, tier) {
  box(out, 'stone', -0.65, 0, 13.5, 42.7, 1.2, 1.65, pale);
  // Low surviving cella wall beds; no restored full-height side wall or roof.
  if (tier > 0)
    for (const x of [-6.4, 5.1]) box(out, 'stone', x, -0.6, 0.85, 29.4, 1.65, 2.12, pale);
  for (const z of [-20, 20]) {
    for (const x of [-2.65, 1.4]) column(out, x, z, 1.65, 8.43, 0.95, tier, 70 + x + z);
    if (tier > 0)
      for (const x of [-6.15, 5.1])
        box(out, 'stone', x, z, 1.6, 1.8, 1.65, 9.95, varied(stone, x + z));
    box(out, 'stone', -0.5, z, 13.1, 1.7, 10.08, 11.5, stone);
  }
  for (const x of [-3.4, 1.9]) {
    for (let i = 0; i < 7; i++)
      column(
        out,
        x,
        -12.8 + i * 4.05,
        1.65,
        4.95,
        0.69,
        tier <= 1 ? 0 : Math.max(1, tier - 1),
        i + x,
        false,
      );
    box(out, 'stone', x, -0.65, 1.65, 25.3, 6.6, 7.12, stone);
    const count = x < 0 ? 4 : 3;
    for (let i = 0; i < count; i++)
      column(
        out,
        x,
        -8.75 + i * 4.05,
        7.12,
        3.18,
        0.49,
        tier <= 1 ? 0 : Math.max(1, tier - 1),
        100 + i + x,
        false,
      );
    box(out, 'stone', x, x < 0 ? -2.7 : -4.7, 1.04, x < 0 ? 14.0 : 9.0, 10.3, 10.8, stone);
  }
  if (tier >= 2) {
    // Three inset entry treads. The central route remains open above these walkable surfaces.
    for (let i = 0; i < 3; i++)
      box(out, 'stone', -0.65, 16 + i * 0.43, 8.8, 0.46, 1.2, 1.65 - i * 0.15, pale);
    for (let i = 0; i < 9; i++) {
      const x = i % 2 ? 5.15 : -6.4,
        z = -12.5 + 3.1 * i;
      box(out, 'stone', x, z, 0.95, 2.4, 2.08, 2.35 + 0.18 * Math.sin(i), varied(pale, i));
    }
  }
}

function build(out, tier) {
  box(out, 'stone', 0, 0, 26, 61.6, -1, 0.4, pale);
  box(out, 'stone', 0, 0, 25.2, 60.8, 0.4, 0.8, pale);
  box(out, 'stone', 0, 0, 24.3, 59.9, 0.8, 1.2, pale);
  const columns = [];
  for (const z of [-28.2, 28.2]) for (let i = 0; i < 6; i++) columns.push([-10.65 + i * 4.26, z]);
  for (const x of [-10.65, 10.65])
    for (let i = 1; i < 13; i++) columns.push([x, -28.2 + (i * 56.4) / 13]);
  for (const [i, [x, z]] of columns.entries()) column(out, x, z, 1.2, 8.88, 1.025, tier, i);
  entablature(out, tier);
  for (const z of [-28.2, 28.2]) pediment(out, z, tier);
  inner(out, tier);
  if (tier >= 2) {
    // Subtle step-block seams are short breaks on faces, not a complete repeated texture.
    for (const z of [-30.8, 30.8])
      for (let i = 0; i < 13; i++)
        box(out, 'stone', -12 + i * 2, z, 0.025, 0.018, -0.3, 0.4, varied(pale, i, 0.12));
    for (const x of [-13, 13])
      for (let i = 0; i < 29; i++)
        box(out, 'stone', x, -29 + i * 2, 0.018, 0.025, -0.3, 0.4, varied(pale, i, 0.12));
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
