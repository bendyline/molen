import { readFileSync } from 'node:fs';
import {
  buildChurch,
  surfaces,
} from '../../../../../structure-catalog/philippine-baroque-church-geometry.mjs';
import {
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));

export { surfaces };

/**
 * The shared builder fills between wall top and roof in one straight piece from corner to corner of the
 * plan. Where the ridge runs out over a wall, between two corners, this closes the gable that is left.
 */
function gables(out, roof, slot, color) {
  const { a, b, l, h, ridge, eave, peak, profile, origin, axis, cross } = roof;
  const ring = outwardRing(roof.ring);
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      length = Math.hypot(q[0] - p[0], q[1] - p[1]),
      along = [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
    const at = (d) => (p[0] - origin[0]) * d[0] + (p[1] - origin[1]) * d[1];
    const turn = (d) => along[0] * d[0] + along[1] * d[1];
    const half = (h - l) * 0.5,
      hip = (b - a) * 0.14;
    // Each slope of the roof along this wall: [rise per meter, height at p], as shares of the roof's rise.
    const lines = [
      [0, 1],
      [turn(cross) / half, 1 + (at(cross) - ridge) / half],
      [-turn(cross) / half, 1 - (at(cross) - ridge) / half],
    ];
    if (profile === 'hip')
      lines.push([turn(axis) / hip, (at(axis) - a) / hip], [-turn(axis) / hip, (b - at(axis)) / hip]);
    const rise = (t) => Math.max(0, Math.min(...lines.map(([m, c]) => m * t + c))) * (peak - eave);
    const ticks = [0, length];
    for (const [j, [m, c]] of lines.entries())
      for (const [M, K] of [[0, 0], ...lines.slice(j + 1)]) {
        const t = (K - c) / (m - M);
        if (Math.abs(m - M) > 1e-9 && t > 0.001 && t < length - 0.001) ticks.push(t);
      }
    ticks.sort((x, y) => x - y);
    const straight = (t) => rise(0) + ((rise(length) - rise(0)) * t) / length;
    const point = (t, y) => [p[0] + along[0] * t, eave + y, p[1] + along[1] * t];
    for (let j = 1; j < ticks.length; j++) {
      const [s, e] = [ticks[j - 1], ticks[j]];
      if (e - s < 0.02) continue;
      if (rise(e) - straight(e) > 0.02)
        tri(out, slot, point(s, straight(s)), point(e, straight(e)), point(e, rise(e)), color);
      if (rise(s) - straight(s) > 0.02)
        tri(out, slot, point(s, straight(s)), point(e, rise(e)), point(s, rise(s)), color);
    }
  }
}
function church(out, detail) {
  buildChurch(out, site, detail);
  gables(out, site.nave, 'brick', rgb('986d57'));
  for (const part of site.parts)
    if (part.kind === 'convent') gables(out, part, 'plaster', rgb('d3c8a4'));
}
export const buildSkyline = outward((out) => church(out, 0), { grade: -10, maxTriangles: 1000 });
export const buildDistrict = outward((out) => church(out, 1), { grade: -10 });
export const buildStreet = outward((out) => church(out, 2), { grade: -10 });
export const buildCloseup = outward((out) => church(out, 3), { grade: -10 });
export const buildMaster = buildCloseup;
