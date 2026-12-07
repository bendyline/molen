import {
  abox,
  fbox,
  wallFace,
  outwardRing,
  quad4,
  tri,
  fan,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.87 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const outline = outwardRing([
  [-5.727235754772153, -3.61034949463111],
  [-3.5370416462927325, -5.708588888757426],
  [5.909215389361193, -5.7085888887574265],
  [5.51631797591628, 4.456586821333073],
  [3.7190212832889573, 5.8359075403273515],
  [-5.919504701422032, 5.785750425152369],
]);
const red = rgb('c47e55'),
  stone = rgb('c6b99f'),
  slate = rgb('777871'),
  dark = rgb('282e2c'),
  timber = rgb('494039');
const variation = (base, seed, amount = 0.04) =>
  base.map((v) => v * (1 + amount * Math.sin(seed * 2.31)));

function slit(out, F, u, y, h, tier, wide = false) {
  const width = wide ? 1.05 : 0.2,
    half = width / 2,
    trim = 0.32;
  quad4(
    out,
    'dark',
    F.P(u - half, y, 0.032),
    F.P(u + half, y, 0.032),
    F.P(u + half, y + h, 0.032),
    F.P(u - half, y + h, 0.032),
    dark,
  );
  if (!tier) return;
  if (tier === 1) {
    for (const side of [-1, 1])
      fbox(
        out,
        'stone',
        F,
        u + side * (half + 0.17) - 0.17,
        u + side * (half + 0.17) + 0.17,
        y - 0.18,
        y + h + 0.18,
        0.015,
        0.095,
        stone,
      );
    fbox(
      out,
      'stone',
      F,
      u - half - 0.32,
      u + half + 0.32,
      y + h,
      y + h + 0.22,
      0.015,
      0.095,
      stone,
    );
    return;
  }
  const rows = Math.ceil(h / 0.48),
    step = h / rows;
  for (let row = 0; row < rows; row++)
    for (const side of [-1, 1]) {
      const span = trim + (row % 2 ? 0.25 : 0);
      fbox(
        out,
        'stone',
        F,
        u + side * (half + span / 2) - span / 2,
        u + side * (half + span / 2) + span / 2,
        y + row * step + 0.012,
        y + (row + 1) * step - 0.012,
        0.015,
        0.11,
        variation(stone, row + u),
      );
    }
  fbox(out, 'stone', F, u - half - 0.32, u + half + 0.32, y + h, y + h + 0.23, 0.015, 0.13, stone);
  fbox(out, 'stone', F, u - half - 0.18, u + half + 0.18, y - 0.17, y, 0.015, 0.13, stone);
  if (wide) {
    for (const x of [-0.3, 0, 0.3])
      fbox(out, 'wood', F, u + x - 0.025, u + x + 0.025, y, y + h, 0.04, 0.075, timber);
    for (let j = 1; j < 4; j++)
      fbox(
        out,
        'wood',
        F,
        u - half,
        u + half,
        y + (j * h) / 4 - 0.025,
        y + (j * h) / 4 + 0.025,
        0.04,
        0.075,
        timber,
      );
  }
}
function wall(out, F, i, tier) {
  const L = F.length,
    short = L < 4,
    entry = F.normal[0] > 0.9;
  quad4(
    out,
    'render',
    F.P(0, -0.4, 0),
    F.P(L, -0.4, 0),
    F.P(L, 18, 0),
    F.P(0, 18, 0),
    variation(red, i, 0.035),
  );
  for (const y of [4.3, 9.3, 14.5, 17.7]) {
    if (entry && y === 4.3) {
      const doorU = (-2.239 - F.origin[1]) / F.along[1];
      fbox(out, 'stone', F, 0, doorU - 1.1, y, y + 0.22, -0.035, 0.105, stone);
      fbox(out, 'stone', F, doorU + 1.1, L, y, y + 0.22, -0.035, 0.105, stone);
    } else fbox(out, 'stone', F, 0, L, y, y + 0.22, -0.035, 0.105, stone);
  }
  if (tier >= 2) {
    for (let j = 0; j < 30; j++)
      for (const side of [0, 1]) {
        const width = j % 2 ? 1.05 : 0.65,
          lo = side ? L - width : 0;
        fbox(
          out,
          'stone',
          F,
          lo,
          lo + width,
          j * 0.6 + 0.012,
          (j + 1) * 0.6 - 0.012,
          0.012,
          0.06,
          variation(stone, i + j, 0.06),
        );
      }
  } else if (tier === 1)
    for (const side of [0, 1])
      fbox(out, 'stone', F, side ? L - 0.7 : 0, side ? L : 0.7, 0, 18, 0.012, 0.06, stone);
  const xs = short ? [L * 0.5] : [L * 0.2, L * 0.4, L * 0.6, L * 0.8];
  for (const u of xs) slit(out, F, u, 15.15, 1.8, tier);
  for (const u of short ? [L * 0.5] : [L * 0.24, L * 0.5, L * 0.76])
    slit(out, F, u, 10.15, 2.55, tier, !short && i % 2 === 0 && u === L * 0.5);
  for (const u of short ? [] : [L * 0.32, L * 0.68]) slit(out, F, u, 5.2, 2.35, tier);
  if (!entry) for (const u of short ? [] : [L * 0.32, L * 0.68]) slit(out, F, u, 1.05, 2.25, tier);
  if (entry) {
    // The mapped bridge endpoint lies at z=-2.239 on this eastern facade.
    const u = (-2.239 - F.origin[1]) / F.along[1],
      y = 2.68,
      width = 1.6,
      h = 2.65;
    quad4(
      out,
      'wood',
      F.P(u - width / 2, y, 0.04),
      F.P(u + width / 2, y, 0.04),
      F.P(u + width / 2, y + h, 0.04),
      F.P(u - width / 2, y + h, 0.04),
      timber,
    );
    if (tier) {
      for (const side of [-1, 1])
        fbox(
          out,
          'stone',
          F,
          u + side * (width / 2 + 0.22) - 0.22,
          u + side * (width / 2 + 0.22) + 0.22,
          y - 0.1,
          y + h,
          0.02,
          0.16,
          stone,
        );
      fbox(
        out,
        'stone',
        F,
        u - width / 2 - 0.32,
        u + width / 2 + 0.32,
        y + h,
        y + h + 0.3,
        0.02,
        0.16,
        stone,
      );
      fbox(
        out,
        'stone',
        F,
        u - width / 2 - 0.12,
        u + width / 2 + 0.12,
        y - 0.15,
        y,
        0.01,
        0.38,
        stone,
      );
      if (tier >= 2)
        for (let j = 1; j < 8; j++)
          fbox(
            out,
            'dark',
            F,
            u - width / 2 + (j * width) / 8 - 0.01,
            u - width / 2 + (j * width) / 8 + 0.01,
            y,
            y + h,
            0.045,
            0.055,
            dark,
          );
    }
  }
  if (tier >= 2) {
    // Irregular broad damp and worn-render patches, not hard repeated brick courses.
    for (let j = 0; j < (tier === 3 ? 40 : 18); j++) {
      const u = 0.8 + (L - 1.6) * ((Math.sin(i * 7 + j * 3.2) + 1) / 2),
        y = 0.5 + 13 * ((Math.sin(j * 5.3 + i) + 1) / 2);
      if (u < 1.2 || u > L - 1.2) continue;
      const width = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(j)),
        height = 0.15 + 0.3 * (0.5 + 0.5 * Math.cos(j));
      const color = variation(red, j, 0.1);
      tri(
        out,
        'render',
        F.P(u - width, y, 0.005),
        F.P(u + width, y + 0.06, 0.005),
        F.P(u + width * 0.45, y + height, 0.005),
        color,
      );
      tri(
        out,
        'render',
        F.P(u - width, y, 0.005),
        F.P(u + width * 0.45, y + height, 0.005),
        F.P(u - width * 0.6, y + height * 0.8, 0.005),
        color,
      );
    }
  }
}
function dormer(out, F, tier) {
  const u = F.length / 2,
    bottom = 18.65,
    top = 20.45;
  fbox(out, 'wood', F, u - 0.72, u + 0.72, bottom, top, -1.75, -0.65, timber);
  quad4(
    out,
    'dark',
    F.P(u - 0.52, bottom + 0.12, -0.635),
    F.P(u + 0.52, bottom + 0.12, -0.635),
    F.P(u + 0.52, top - 0.14, -0.635),
    F.P(u - 0.52, top - 0.14, -0.635),
    dark,
  );
  for (const side of [-1, 1])
    fbox(
      out,
      'stone',
      F,
      u + side * 0.62 - 0.09,
      u + side * 0.62 + 0.09,
      bottom,
      top,
      -0.66,
      -0.51,
      stone,
    );
  fbox(out, 'stone', F, u - 0.78, u + 0.78, bottom - 0.18, bottom, -0.72, -0.5, stone);
  fbox(out, 'wood', F, u - 0.82, u + 0.82, top, top + 0.17, -1.95, -0.42, timber);
  if (tier >= 2)
    for (const x of [-0.25, 0, 0.25])
      fbox(out, 'wood', F, u + x - 0.02, u + x + 0.02, bottom, top, -0.63, -0.6, timber);
}
function build(out, tier) {
  const walls = outline.map((p, i) => wallFace(p, outline[(i + 1) % outline.length]));
  walls.forEach((F, i) => wall(out, F, i, tier));
  fan(
    out,
    'stone',
    outline.map(([x, z]) => [x, -0.4, z]),
    stone,
  );
  const eave = outline.map(([x, z]) => [x * 1.065, 18.2, z * 1.065]),
    peak = [0, 22.1, 0];
  for (let i = 0; i < eave.length; i++) {
    const a = eave[i],
      b = eave[(i + 1) % eave.length];
    tri(out, 'roof', a, b, peak, slate);
    const innerA = [outline[i][0], 18, outline[i][1]],
      innerB = [outline[(i + 1) % outline.length][0], 18, outline[(i + 1) % outline.length][1]];
    quad4(out, 'wood', b, a, innerA, innerB, timber);
    beam(out, 'wood', a, b, 0.16, 0.22, timber);
    if (tier >= 2) beam(out, 'roof', a, peak, 0.12, 0.1, variation(slate, i, 0.08));
  }
  for (const x of [-3.7, 3.7]) {
    abox(out, 'stone', [x - 0.52, 19.4, -0.6], [x + 0.52, 23.0, 0.6], stone);
    abox(out, 'stone', [x - 0.62, 22.85, -0.7], [x + 0.62, 23.15, 0.7], stone);
    if (tier >= 2)
      for (let j = 0; j < 7; j++)
        for (const z of [-0.605, 0.605])
          abox(
            out,
            'stone',
            [x - 0.52, 19.4 + j * 0.48, z - 0.012],
            [x + 0.52, 19.425 + j * 0.48, z + 0.012],
            variation(stone, j, 0.1),
          );
  }
  if (tier) for (const F of walls.filter((F) => F.length > 8)) dormer(out, F, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
