/** The exposed Classical temple footings and the modern open-sided protective roof. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ...ruinSurfaces,
  canopy: surface('roof', 'tile_flat', 0.91),
  frame: surface('trim', 'metal_painted', 0.87),
  lining: surface('trim', 'wood_plain', 0.93),
};
const colors = palette({
  tileNorth: 'bb6842',
  tileSouth: 'bc673d',
  ridge: 'b05b32',
  fascia: '7b4b36',
  lining: '58473a',
  frame: '45463e',
});
const { length, width } = site;
const { block, course, point: p, sample } = fitRuinMasonry(site);
const eaves = width / 2 - 0.11;
const verge = length / 2 - 0.17;
const postEnds = length / 2 - 0.61;
const postLine = width / 2 - 0.52;
const columns = [
  [-1, -postLine],
  [-0.61, -postLine],
  [-0.21, -postLine],
  [0.2, -postLine],
  [0.6, -postLine],
  [1, -postLine],
  [-1, postLine],
  [-0.61, postLine],
  [-0.21, postLine],
  [0.2, postLine],
  [0.6, postLine],
  [1, postLine],
];
const roofY = Math.max(...columns.map(([x, z]) => sample(x * postEnds, z))) + 2.19;
const rise = 1.58;
const topAt = (z) => roofY + rise * (1 - Math.abs(z) / eaves);

function canopy(out, tier) {
  const thickness = 0.075;
  const ring = (z0, z1, offset) => [
    p(-verge, topAt(z0) + offset, z0),
    p(-verge, topAt(z1) + offset, z1),
    p(verge, topAt(z1) + offset, z1),
    p(verge, topAt(z0) + offset, z0),
  ];
  for (const [index, [z0, z1]] of [
    [-eaves, 0],
    [0, eaves],
  ].entries()) {
    const outer = ring(z0, z1, 0);
    const inner = ring(z0, z1, -thickness);
    face(out, 'canopy', outer, [0, 1, 0], index ? colors.tileSouth : colors.tileNorth);
    face(out, 'lining', inner, [0, -1, 0], colors.lining);
    const rim = index ? [[1, 2, [0, 0, 1]]] : [[3, 0, [0, 0, -1]]];
    for (const [a, b, normal] of [[0, 1, [-1, 0, 0]], [2, 3, [1, 0, 0]], ...rim]) {
      face(out, 'canopy', [outer[a], outer[b], inner[b], inner[a]], normal, colors.fascia);
    }
  }
  const count = [1, 1, 6, 12][tier];
  for (let i = 0; i < count; i++) {
    const start = mix(-verge, verge, i / count);
    const end = mix(-verge, verge, (i + 1) / count);
    beam(
      out,
      'canopy',
      p(start + 0.015, roofY + rise + 0.022, 0),
      p(end - 0.015, roofY + rise + 0.022, 0),
      0.165,
      0.105,
      colors.ridge,
    );
  }
}

function shelterFrame(out, tier) {
  for (const [i, [u, z]] of columns.entries()) {
    if (tier === 0 && i % 6 !== 0 && i % 6 !== 2 && i % 6 !== 5) continue;
    const x = u * postEnds;
    const footing = sample(x, z);
    const top = topAt(z) - 0.095;
    beam(out, 'frame', p(x, footing - 0.18, z), p(x, top, z), 0.105, 0.105, colors.frame);
    if (tier > 0)
      block(out, tier, 'dressed', { x, z, w: 0.265, d: 0.265, low: -0.1, high: 0.11 }, 31 + i);
    if (tier >= 2 && i % 6 !== 0 && i % 6 !== 5) {
      const dir = u < 0 ? 1 : -1;
      beam(
        out,
        'frame',
        p(x, top - 0.65, z),
        p(x + dir * 0.51, top - 0.065, z),
        0.049,
        0.052,
        colors.frame,
      );
    }
  }
  const eaveY = topAt(postLine) - 0.138;
  for (const z of [-postLine, postLine]) {
    beam(
      out,
      'frame',
      p(-verge + 0.025, eaveY, z),
      p(verge - 0.025, eaveY, z),
      0.14,
      0.13,
      colors.frame,
    );
  }
  const trusses = tier === 0 ? [-1, 1] : [-1, -0.61, -0.21, 0.2, 0.6, 1];
  for (const u of trusses) {
    const x = u * postEnds;
    const bottom = eaveY + 0.03;
    const apex = topAt(0) - 0.15;
    beam(out, 'frame', p(x, bottom, -postLine), p(x, bottom, postLine), 0.085, 0.1, colors.frame);
    beam(out, 'frame', p(x, bottom, 0), p(x, apex, 0), 0.086, 0.093, colors.frame);
    for (const s of [-1, 1]) {
      beam(out, 'frame', p(x, bottom, s * postLine), p(x, apex, 0), 0.095, 0.125, colors.frame);
      if (tier > 0)
        beam(
          out,
          'frame',
          p(x, bottom + 0.07, 0),
          p(x, topAt(s * 1.58) - 0.19, s * 1.58),
          0.072,
          0.075,
          colors.frame,
        );
    }
  }
  if (tier > 0) {
    for (const z of [-2.23, 0, 2.23]) {
      beam(
        out,
        'lining',
        p(-verge + 0.08, topAt(z) - 0.16, z),
        p(verge - 0.08, topAt(z) - 0.16, z),
        0.11,
        0.13,
        colors.lining,
      );
    }
  }
}

function temple(out, tier) {
  const bedding = [
    { from: -8.8, to: 6.45, at: -2.45, width: 0.7, high: 0.41, gaps: [[1.2, 2.25]], seed: 70 },
    { from: -8.8, to: 6.95, at: 2.53, width: 0.8, high: 0.39, gaps: [[-0.9, 0.39]], seed: 103 },
    { from: -2.35, to: 2.48, at: -8.68, width: 0.71, high: 0.53, direction: 'south', seed: 150 },
    {
      from: -2.28,
      to: 2.41,
      at: -4.96,
      width: 0.57,
      high: 0.28,
      direction: 'south',
      gaps: [[-0.7, 0.7]],
      seed: 190,
    },
    {
      from: -2.34,
      to: 2.39,
      at: 4.42,
      width: 0.62,
      high: 0.25,
      direction: 'south',
      gaps: [[-1.1, 0.8]],
      seed: 240,
    },
    {
      from: -1.72,
      to: 1.8,
      at: 7.25,
      width: 0.63,
      high: 0.17,
      direction: 'south',
      role: 'dressed',
      seed: 291,
    },
  ];
  for (const run of bedding) course(out, tier, run);
  const fragments = [
    [-8.45, -2.31, 1.22, 0.69, 0.68, -0.02],
    [-7.29, -2.47, 1.31, 0.57, 0.57, -0.04],
    [-8.34, 2.39, 1.0, 0.71, 0.59, 0.08],
    [-5.97, 2.53, 1.34, 0.64, 0.49, -0.07],
    [-4.46, 2.49, 1.07, 0.71, 0.35, 0.023],
    [-3.95, -0.8, 0.75, 0.6, 0.18, 0.4],
    [-2.9, -2.51, 1.34, 0.66, 0.5, -0.06],
    [0.97, -2.45, 1.28, 0.7, 0.53, 0.048],
    [0.94, 1.2, 0.89, 0.59, 0.17, 0.49],
    [3.75, 2.48, 1.53, 0.75, 0.49, -0.04],
    [5.8, 2.32, 1.0, 0.57, 0.45, -0.1],
    [6.63, 1.73, 1.1, 0.71, 0.31, 0.11],
    [6.09, -1.21, 0.82, 0.74, 0.29, -0.17],
    [7.29, -0.43, 1.23, 0.74, 0.36, 0.02],
    [7.9, 0.72, 1.37, 0.6, 0.24, 0.07],
    [-6.94, 0.69, 0.88, 0.73, 0.19, -0.23],
    [-2.3, 0.36, 0.62, 0.69, 0.24, 0.31],
    [2.6, 1.37, 1.01, 0.65, 0.25, -0.07],
    [4.3, -2.4, 0.93, 0.62, 0.37, 0.1],
    [6.4, 0.24, 0.68, 0.74, 0.16, -0.4],
  ];
  for (const [i, [x, z, w, d, high, angle]] of fragments
    .slice(0, [5, 13, 18, 20][tier])
    .entries()) {
    block(
      out,
      tier,
      i % 4 === 1 ? 'dressed' : 'exposed',
      { x, z, w, d, high, angle, tilt: 0.048 },
      500 + i * 13,
    );
  }
}

function build(out, tier) {
  canopy(out, tier);
  shelterFrame(out, tier);
  temple(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
