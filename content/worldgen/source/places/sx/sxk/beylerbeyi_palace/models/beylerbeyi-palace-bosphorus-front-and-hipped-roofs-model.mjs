import { readFileSync } from 'node:fs';
import {
  buildMappedPalace,
  surfaces,
} from '../../../../../structure-catalog/mapped-palatial-geometry.mjs';
import {
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));

export { surfaces };

/** The slopes of one hipped roof over a wall from p to q, each as [rise per meter, height at p]. */
function slopes({ u, v, mid, hip, origin, axis, cross, top, peak }, p, along) {
  const at = (d) => (p[0] - origin[0]) * d[0] + (p[1] - origin[1]) * d[1];
  const turn = (d) => along[0] * d[0] + along[1] * d[1];
  const half = (v[1] - v[0]) * 0.5,
    rise = peak - top;
  return [
    [0, 1],
    [turn(cross) / half, 1 + (at(cross) - mid) / half],
    [-turn(cross) / half, 1 - (at(cross) - mid) / half],
    [turn(axis) / hip, (at(axis) - u[0]) / hip],
    [-turn(axis) / hip, (u[1] - at(axis)) / hip],
  ].map(([m, c]) => [m * rise, c * rise]);
}

/**
 * The shared builder fills between wall top and roof in one straight piece from corner to corner of the
 * plan. Where the roof rises between two corners this closes what is left, in the same color.
 */
function roofEnds(out) {
  const color = rgb('b4b4a6');
  for (const roof of site.roofs) {
    const ring = outwardRing(roof.outline);
    for (const [i, p] of ring.entries()) {
      const q = ring[(i + 1) % ring.length],
        length = Math.hypot(q[0] - p[0], q[1] - p[1]),
        along = [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
      const lines = slopes(roof, p, along),
        height = (t) => Math.max(0, Math.min(...lines.map(([m, c]) => m * t + c)));
      const ticks = [0, length];
      for (const [j, [m, c]] of lines.entries())
        for (const [M, C] of [[0, 0], ...lines.slice(j + 1)]) {
          const t = (C - c) / (m - M);
          if (Math.abs(m - M) > 1e-9 && t > 0.001 && t < length - 0.001) ticks.push(t);
        }
      ticks.sort((a, b) => a - b);
      const straight = (t) => height(0) + ((height(length) - height(0)) * t) / length;
      const at = (t, h) => [p[0] + along[0] * t, site.grade + roof.top + h, p[1] + along[1] * t];
      for (let j = 1; j < ticks.length; j++) {
        const [a, b] = [ticks[j - 1], ticks[j]];
        if (b - a < 0.02) continue;
        const [A, B, C, D] = [straight(a), straight(b), height(b), height(a)];
        if (C - B > 0.02) tri(out, 'wall', at(a, A), at(b, B), at(b, C), color);
        if (D - A > 0.02) tri(out, 'wall', at(a, A), at(b, C), at(a, D), color);
      }
    }
  }
}
function palace(out, detail) {
  buildMappedPalace(out, site, detail);
  roofEnds(out);
}
export const buildSkyline = outward((out) => palace(out, 0), { grade: -6 });
export const buildDistrict = outward((out) => palace(out, 1), { grade: -6, maxTriangles: 4000 });
export const buildStreet = outward((out) => palace(out, 2), { grade: -6, maxTriangles: 16000 });
export const buildCloseup = outward((out) => palace(out, 3), { grade: -6 });
export const buildMaster = buildCloseup;
