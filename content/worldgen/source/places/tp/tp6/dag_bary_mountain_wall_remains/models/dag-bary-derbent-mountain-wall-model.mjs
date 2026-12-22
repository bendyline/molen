import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  cityWallBuilders,
  surfaces,
} from '../../../../../structure-catalog/derbent-city-wall-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));

export { surfaces };

const wall = cityWallBuilders({
  ...site,
  runs: [...site.runs, ...site.forts.flatMap((fort) => fort.ruinWalls)],
});
const stone = rgb('b7a184');
const rubble = rgb('aa967c');

function ruins(out, detail) {
  for (const fort of site.forts) {
    const F = facade(fort.pier, fort.axis);
    const profile = [
      [-1.34, -0.78],
      [-0.92, -1.14],
      [0.84, -1.01],
      [1.28, -0.53],
      [1.12, 0.82],
      [0.31, 1.18],
      [-1.16, 0.93],
    ];
    const footprint = (scale, shift) =>
      outwardRing(
        profile.map(([u, d], i) => {
          const [x, , z] = F.P(u * scale + shift, 0, d * scale + (i % 2) * shift * 0.7);
          return [x, z];
        }),
      );
    const outline = footprint(1.19, 0),
      top = fort.pierBase + fort.peak;
    const levels = [
      [-1.24, 1.28, 1.19, 0],
      [1.24, 2.86, 1.03, 0.02],
      [2.82, fort.peak - 0.59, 0.97, -0.07],
      [fort.peak - 0.64, fort.peak, 0.82, -0.16],
    ];
    levels.forEach(([lo, hi, scale, shift], i) => {
      extrude(
        out,
        'rubble',
        footprint(scale, shift),
        fort.pierBase + lo,
        fort.pierBase + hi,
        i % 2 ? stone : rubble,
      );
    });
    if (detail < 2) continue;
    for (const [i, a] of outline.entries()) {
      const W = wallFace(a, outline[(i + 1) % outline.length]);
      const n = Math.max(1, Math.floor(W.length / 0.69));
      const bay = W.length / n;
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) * bay,
          topStep = top - 2.17 + ((j + i) % 4) * 0.18;
        const half = Math.min(0.45, bay * 0.37);
        fbox(out, 'rubble', W, u - half, u + half, topStep - 0.52, topStep, -0.36, 0.08, stone);
      }
    }
  }
}

function build(output, level, detail) {
  wall[level](output);
  ruins(withFootprintCaps(output), detail);
}
export const buildSkyline = outward((out) => build(out, 'buildSkyline', 0), { grade: -207 });
export const buildDistrict = outward((out) => build(out, 'buildDistrict', 1), { grade: -207 });
export const buildStreet = outward((out) => build(out, 'buildStreet', 2), { grade: -207 });
export const buildCloseup = outward((out) => build(out, 'buildCloseup', 3), { grade: -207 });
export const buildMaster = buildCloseup;
