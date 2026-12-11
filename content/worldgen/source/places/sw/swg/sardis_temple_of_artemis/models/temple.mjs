import { readFileSync } from 'node:fs';
import {
  loft,
  radialRing,
  sphere,
  chamferedRectangle,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const fit = JSON.parse(readFileSync(new URL('./fit.json', import.meta.url), 'utf8'));
export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.84 },
  mold: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
};
const marble = rgb('d9d4c5'),
  warm = rgb('cbbfa8'),
  base = rgb('b8ae99'),
  darker = rgb('a59b88');
const tone = (color, key, range = 0.1) =>
  color.map((v, i) => v * (1 + range * Math.sin(key * 3.17 + i * 0.61)));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const blend = (a, b, t) => a + (b - a) * t;
const gradeXs = [-23, -20, -10, 0, 10, 20, 23];
function ground(x, z) {
  const normalized = clamp((z + 60) / 9, 0, fit.terrain.length - 1);
  const iz = Math.min(fit.terrain.length - 2, Math.floor(normalized));
  const bounded = clamp(x, -23, 23);
  let ix = 1;
  while (bounded > gradeXs[ix]) ix++;
  const fx = (bounded - gradeXs[ix - 1]) / (gradeXs[ix] - gradeXs[ix - 1]);
  const at = (i) => blend(fit.terrain[i].height[ix - 1], fit.terrain[i].height[ix], fx);
  return blend(at(iz), at(iz + 1), normalized - iz);
}
function block(out, slot, x, z, w, d, y0, y1, color, tier, key = 0) {
  if (tier < 2) {
    abox(out, slot, [x - w / 2, y0, z - d / 2], [x + w / 2, y1, z + d / 2], color);
    return;
  }
  const ring = (y) => chamferedRectangle(x, y, z, w, d, 0.047 + 0.045 * (1 + Math.sin(key)));
  const top = ring(y1).map(([px, py, pz], i) => [px, py + 0.045 * Math.sin(i * 2.13 + key), pz]);
  loft(out, slot, [ring(y0), top], color, { cap: false });
  for (let i = 0; i < top.length; i++)
    tri(out, slot, [x, y1 + 0.022, z], top[i], top[(i + 1) % top.length], color);
}
function blockAt(out, slot, x, z, w, d, h, color, tier, key = 0) {
  const y = ground(x, z);
  block(out, slot, x, z, w, d, y - 0.4, y + h, color, tier, key);
}
function wall(out, x1, z1, x2, z2, width, height, tier, key, pier = false) {
  const steps = Math.ceil(
    Math.hypot(x2 - x1, z2 - z1) / (tier === 0 ? 29 : tier === 1 ? 6 : tier === 2 ? 3.9 : 2.3),
  );
  const alongZ = x1 === x2,
    d = Math.hypot(x2 - x1, z2 - z1) / steps;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps,
      x = blend(x1, x2, t),
      z = blend(z1, z2, t),
      y = ground(x, z);
    const w = alongZ ? width : d - 0.02,
      l = alongZ ? d - 0.02 : width,
      h = height * (0.82 + 0.18 * Math.sin(i * 1.67 + key));
    if (tier < 2) {
      block(
        out,
        'rubble',
        x,
        z,
        w,
        l,
        y - (tier === 0 ? 0.84 : 0.6),
        y + h,
        tone(base, i + key),
        tier,
      );
      continue;
    }
    block(out, 'rubble', x, z, w, l, y - 0.54, y + 0.34, tone(darker, key + i), tier, key + i);
    block(
      out,
      'marble',
      x + 0.04,
      z + 0.02,
      w * 0.94,
      l * 0.96,
      y + 0.34,
      y + Math.max(h, 0.46),
      tone(marble, key + i, 0.15),
      tier,
      key + i + 2,
    );
    if (tier === 3 && (i + key) % 5 === 0)
      block(
        out,
        'marble',
        x + 0.08,
        z + 0.06,
        w * 0.72,
        l * 0.68,
        y + h - 0.035,
        y + h + (pier ? 0.55 : 0.12),
        tone(warm, i + key),
        tier,
        key + i + 5,
      );
  }
}
function circular(out, slot, x, z, levels, sides, color, key, broken = false) {
  const rings = levels.map(([y, r], j) =>
    radialRing(y, r, r, sides, [x, z]).map(([a, b, c], i) => {
      const angle = (i / sides) * 2 * Math.PI;
      const chip = 1 - Math.max(0, Math.cos(angle + key * 1.93));
      const rise =
        broken && j === levels.length - 1
          ? 0.026 * Math.sin(angle * 3 + key) - 0.145 * (1 - chip) * (1 - chip)
          : 0;
      return [a, b + rise, c];
    }),
  );
  loft(out, slot, rings, color, { cap: !broken });
  if (broken) {
    const top = rings.at(-1);
    const center = [x, levels.at(-1)[0] - 0.028, z];
    for (let i = 0; i < top.length; i++)
      tri(out, slot, center, top[i], top[(i + 1) % top.length], color);
  }
}
function scroll(out, x, y, z, r, side, tier, key) {
  const count = tier === 1 ? 8 : 20;
  const ring = (depth) =>
    Array.from({ length: count }, (_, i) => {
      const angle = ((i * 2 * Math.PI) / count) * side;
      return [x + r * Math.cos(angle), y + r * Math.sin(angle), z + depth];
    });
  loft(
    out,
    'mold',
    [ring(-0.62 * side), ring(0.015 * side), ring(0.165 * side)],
    tone(warm, key, 0.04),
  );
  if (tier >= 2) {
    // Concentric carved relief at each volute face with a darker inner coil.
    for (const [radius, depth, color] of [
      [0.72, 0.181, base],
      [0.54, 0.212, marble],
      [0.25, 0.241, warm],
    ]) {
      const layer = ring(depth * side).map(([a, b, c]) => [
        blend(x, a, radius),
        blend(y, b, radius),
        c,
      ]);
      loft(out, 'mold', [layer.map(([a, b, c]) => [a, b, c - 0.035 * side]), layer], color);
    }
  }
}
function column(out, x, z, height, r, tier, key, complete = false) {
  const y = ground(x, z),
    shaft = y + 0.77,
    roof = y + height;
  block(out, 'rubble', x, z, r * 2.95, r * 2.95, y - 0.48, y + 0.23, tone(base, key), tier, key);
  const sides = [4, 6, 12, 40][tier],
    stone = tone(marble, key, 0.062);
  if (tier === 0) {
    circular(
      out,
      'marble',
      x,
      z,
      [
        [y + 0.17, r * 1.07],
        [roof - 0.36, r * 0.84],
      ],
      sides,
      stone,
      key,
    );
    if (complete) block(out, 'mold', x, z, r * 3.14, r * 2.14, roof - 0.81, roof - 0.19, warm, 0);
    return;
  }
  circular(
    out,
    'mold',
    x,
    z,
    [
      [y + 0.22, r * 1.22],
      [y + 0.42, r * 1.22],
      [y + 0.53, r * 1.08],
      [y + 0.67, r * 1.09],
      [shaft, r],
    ],
    sides,
    tone(warm, key),
    key,
  );
  const end = complete ? roof - 0.72 : roof - 0.1;
  const drums = tier === 1 ? 1 : Math.max(3, Math.round((end - shaft) / (tier === 2 ? 2.2 : 1.19)));
  const radii = (t) => r * (1 - 0.17 * t + 0.017 * Math.sin(t * Math.PI));
  for (let i = 0; i < drums; i++) {
    const a = i / drums,
      b = (i + 1) / drums,
      lo = blend(shaft, end, a),
      hi = blend(shaft, end, b);
    const chipped = i === drums - 1 && !complete;
    circular(
      out,
      'marble',
      x,
      z,
      chipped
        ? [
            [lo, radii(a) * 0.987],
            [lo + 0.016, radii(a)],
            [hi, radii(b)],
          ]
        : [
            [lo, radii(a) * 0.987],
            [lo + 0.016, radii(a)],
            [hi - 0.014, radii(b)],
            [hi, radii(b) * 0.991],
          ],
      sides,
      tone(stone, key + i, 0.052),
      key,
      chipped,
    );
  }
  if (!complete) return;
  circular(
    out,
    'mold',
    x,
    z,
    [
      [roof - 0.83, r * 0.85],
      [roof - 0.66, r * 0.98],
      [roof - 0.5, r * 1.06],
    ],
    sides,
    warm,
    key,
  );
  block(
    out,
    'mold',
    x,
    z,
    r * 3.16,
    r * 2.12,
    roof - 0.27,
    roof - 0.08,
    tone(marble, key, 0.02),
    tier,
    key,
  );
  block(out, 'mold', x, z, r * 2.51, r * 1.83, roof - 0.7, roof - 0.29, warm, tier, key + 1);
  for (const dx of [-r * 1.035, r * 1.035])
    for (const side of [-1, 1])
      scroll(out, x + dx, roof - 0.51, z + side * 0.36, r * 0.46, side, tier, key);
  if (tier >= 2)
    for (let i = -4; i <= 4; i++)
      block(
        out,
        'mold',
        x + i * 0.17,
        z + 0.94,
        0.097,
        0.072,
        roof - 0.49,
        roof - 0.31,
        tone(base, i),
        tier,
        i,
      );
}

// Surviving east outer line and second row, placed relative to the stock rows of bases
// and cross-checked against the near-vertical Sardis Expedition photograph.
const eastFace = [
  [-18.0, 65.7, 14.8, 1.14, true],
  [-12.1, 65.4, 14.6, 1.13, true],
  [-6.4, 65.6, 7.3, 1.16],
  [0.05, 65.6, 6.7, 1.16],
  [6.6, 65.4, 6.32, 1.17],
  [13.3, 65.5, 6.4, 1.16],
  [20.4, 65.1, 8.1, 1.18],
];
const secondRow = [
  [-20.9, 49.8, 2.9, 1.18],
  [-12.3, 54.8, 4.95, 1.1],
  [-5.5, 53.3, 6.05, 1.11],
  [0.3, 54, 5.2, 1.08],
  [7.4, 54.2, 4.4, 1.09],
  [13.4, 54.6, 5.05, 1.12],
  [20.4, 54.5, 3.17, 1.1],
];
const cella = [
  [-10.85, -36.5, -10.85, 44, 1.95, 1.06, 1],
  [10.25, -34, 10.25, 44.2, 2.12, 1.45, 6],
  [-10.85, 43, -3.4, 43, 2.0, 2.05, 3],
  [3.2, 43, 10.25, 43, 2.0, 2.55, 4],
  [-10.85, -10.8, 10.25, -10.8, 1.42, 0.85, 2],
  [-10.85, 13.5, 10.25, 13.5, 1.35, 0.94, 5],
  [-10.85, -23.6, -6.0, -23.6, 1.25, 1.0, 7],
  [5.75, -23.6, 10.25, -23.6, 1.24, 1.18, 8],
  [-10.85, -36.5, 10.25, -36.5, 1.7, 0.89, 9],
];
function build(out, tier) {
  for (const [i, m] of fit.mapped.entries()) {
    if (i === 0 || (tier === 0 && [8, 26, 29].includes(i))) continue; // Exact north cella owner is represented by the photo-shaped wall above.
    const [x, z] = m.centroid;
    const pier = i >= 19 && i <= 24;
    blockAt(
      out,
      pier ? 'rubble' : 'marble',
      x,
      z,
      pier ? 2.75 : 3.15,
      pier ? 2.65 : 3.13,
      pier ? 0.79 : 0.37 + 0.14 * Math.sin(i * 1.63),
      tone(i % 4 === 0 ? warm : marble, i),
      tier,
      i,
    );
    if (tier >= 1 && i % 4 === 0)
      circular(
        out,
        'marble',
        x - 0.05,
        z,
        [
          [ground(x, z) + 0.35, 0.84],
          [ground(x, z) + 0.85, 0.8],
        ],
        tier === 1 ? 8 : 16,
        tone(warm, i),
        i,
        true,
      );
  }
  for (const args of cella) {
    const [x, z, X, Z, w, h, key] = args;
    wall(out, x, z, X, Z, w, h, tier, key);
  }
  eastFace.forEach((a, i) => column(out, ...a.slice(0, 4), tier, i, a[4]));
  secondRow.forEach((a, i) => column(out, ...a, tier, i + 13));
  for (const [i, x, z] of [
    [0, -20.6, 58.4],
    [1, 20.7, 39.9],
    [2, 20.7, 45.2],
    [3, -20.9, 54.7],
    [4, 20.5, 59.9],
  ])
    blockAt(out, 'marble', x, z, 2.9, 2.75, 0.72 + 0.18 * i, tone(warm, i), tier, i);
  if (tier >= 1) {
    // Remaining entrance jambs and muted fragments observed beside the eastern gap.
    for (const [i, x, z, h] of [
      [0, -3.2, 45.1, 2.1],
      [1, 3.55, 44.6, 2.65],
      [2, 4.6, 46.4, 2.8],
      [3, -8.84, 43.5, 1.65],
      [4, 8.95, 44.0, 2.44],
    ])
      blockAt(out, 'marble', x, z, 1.21, 1.31, h, tone(marble, i), tier, i);
    for (let i = 0; i < 18; i++) {
      const x = (i % 2 === 0 ? -1 : 1) * (12.8 + ((i * 9) % 13) * 0.57),
        z = 25.5 + i * 2.27;
      if (tier < 3) blockAt(out, 'rubble', x, z, 0.77, 0.91, 0.37, tone(warm, i), tier, i);
      else
        sphere(
          out,
          'rubble',
          [x, ground(x, z) + 0.045, z],
          [0.31 + 0.16 * (i % 3), 0.33, 0.52],
          tone(warm, i),
          tier === 2 ? 7 : 10,
          tier === 2 ? 4 : 6,
        );
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
