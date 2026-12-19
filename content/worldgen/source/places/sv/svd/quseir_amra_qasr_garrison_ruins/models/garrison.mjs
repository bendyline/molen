import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { runs, grid } = JSON.parse(readFileSync(new URL('../garrison-plan.json', import.meta.url)));
const dust = ['b09b78', 'baa482', 'c1ab85', 'b39c78', 'b8a384', 'ae9979'].map(rgb);
const limestone = ['c1ac86', 'd0b892', 'bb9f76', 'b4a087', 'c9b38f', 'b9a17a', 'ad9575'].map(rgb);
const profile = [
  [-1, -0.09],
  [-0.53, 0.4],
  [-0.16, 1],
  [0.25, 0.83],
  [0.64, 0.38],
  [1, -0.09],
];
export const surfaces = {
  rubble: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
};

const lerp = (a, b, t) => a + (b - a) * t;
function terrain(x, z) {
  const u = (x - grid.origin[0]) / grid.step,
    v = (z - grid.origin[1]) / grid.step;
  const i = Math.floor(u),
    j = Math.floor(v);
  const at = (x, z) => grid.values[z * grid.cols + x];
  return lerp(
    lerp(at(i, j), at(i + 1, j), u - i),
    lerp(at(i, j + 1), at(i + 1, j + 1), u - i),
    v - j,
  );
}

function fragment(out, [x, y, z], size, seed) {
  const angle = (seed % 59) * 0.361,
    radius = [1, 0.87, 1.06, 0.79, 1.04],
    sides = radius.length;
  const rings = [0, 1].map((level) =>
    Array.from({ length: sides }, (_, i) => {
      const a = angle + i * ((Math.PI * 2) / sides);
      const r = size * radius[(i + seed) % sides] * (level ? 0.68 : 1);
      return [
        x + r * Math.cos(a) + (level ? 0.1 * size : 0),
        y + level * size * (0.45 + 0.18 * ((i * 3 + seed) % 4)),
        z + r * 0.72 * Math.sin(a),
      ];
    }).reverse(),
  );
  loft(out, 'stone', rings, limestone[seed % limestone.length]);
}

function build(out, tier) {
  for (const [[ax, az], [bx, bz], strength, seed] of runs) {
    const length = Math.hypot(bx - ax, bz - az);
    const dx = (bx - ax) / length,
      dz = (bz - az) / length;
    const relative = (station, side) => [
      ax + dx * station - dz * side,
      az + dz * station + dx * side,
    ];
    const width = 1.1 + strength * 0.99;
    const crown = (t) =>
      strength * (0.44 + 0.29 * Math.sin(t * 13.4 + seed) + 0.19 * Math.sin(t * 27.9 - seed)) +
      0.18 * Math.max(0, Math.sin(t * 3.12));
    const count = Math.max(2, Math.ceil(length / [3.2, 1.9, 0.97, 0.68][tier]));
    const bands = tier === 0 ? [profile[0], profile[2], profile[4], profile[5]] : profile;
    function section(i) {
      const t = i / count;
      const side =
        width * (0.86 + 0.2 * Math.sin(t * 9 + seed) + 0.11 * Math.sin(t * 21 - seed * 0.6));
      return bands.map(([edge, h], j) => {
        const [x, z] = relative(
          length * t,
          side * edge + 0.067 * Math.sin(i * 2.3 + j * 1.3 + seed),
        );
        const y = terrain(x, z) + (h < 0 ? h : h * (crown(t) + 0.04 * Math.sin(j * 2 + i)));
        return [x, y, z];
      });
    }
    let previous = section(0);
    for (let i = 1; i <= count; i++) {
      const next = section(i);
      for (let j = 1; j < bands.length; j++) {
        const points = [previous[j - 1], previous[j], next[j], next[j - 1]];
        if (normalFor(...points)[1] < 0) points.reverse();
        out.addQuad(
          'rubble',
          'palette:#ffffff',
          points,
          normalFor(...points),
          [],
          dust[(i * 5 + j * 3 + seed) % dust.length],
        );
      }
      previous = next;
    }
    if (tier === 0) continue;
    const stones = Math.max(1, Math.floor(length * [0, 1.2, 3.5, 6.3][tier]));
    for (let i = 0; i < stones; i++) {
      const t = (i + 0.46 + 0.28 * Math.sin(i * 2.399 + seed)) / stones;
      const side = width * (0.7 * Math.sin(i * 1.71 + seed) + 0.2 * Math.cos(i * 4.44));
      const [x, z] = relative(length * t, side);
      const above = (1 - Math.min(1, Math.abs(side) / width)) ** 2;
      const y = terrain(x, z) + above * crown(t) - 0.1;
      const size = 0.105 + ((0.28 + 0.22 * strength) * ((i * 37 + seed * 17) % 31)) / 31;
      fragment(out, [x, y, z], size, i * 37 + seed * 31);
    }
  }
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
