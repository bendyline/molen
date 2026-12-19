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
const roofGreen = rgb('788571');
/**
 * The kit closes the space between wall top and roof edge in a straight line from corner to corner.
 * Along the two end fronts the roof rises to a ridge between the corners; this fills what is left
 * between that line and the roof, in the roof's own green as below it.
 */
function closeRoofEdges(out) {
  for (const { outline, cells, origin, axis, cross, u, v, mid, hip, top, peak } of site.roofs) {
    const height = (p) => {
      const [x, z] = [axis, cross].map((d) => (p[0] - origin[0]) * d[0] + (p[1] - origin[1]) * d[1]);
      const side = 1 - Math.abs(z - mid) / ((v[1] - v[0]) * 0.5);
      const end = Math.min((x - u[0]) / hip, (u[1] - x) / hip);
      return site.grade + top + Math.max(0, Math.min(1, side, end)) * (peak - top);
    };
    const ring = outwardRing(outline);
    for (const [i, p] of ring.entries()) {
      const q = ring[(i + 1) % ring.length];
      const d = [q[0] - p[0], q[1] - p[1]];
      const length = Math.hypot(...d);
      const stops = new Map();
      for (const [x, z] of cells.flat(2)) {
        const [a, b] = [x - p[0], z - p[1]];
        const t = (a * d[0] + b * d[1]) / length ** 2;
        if (Math.abs(a * d[1] - b * d[0]) / length < 0.02 && t > 0.001 && t < 0.999)
          stops.set(Math.round(t * 1e4), [x, z]);
      }
      const edge = [p, ...[...stops].sort((a, b) => a[0] - b[0]).map(([, c]) => c), q].map((c) =>
        [c[0], height(c), c[1]].map(Math.fround),
      );
      for (let k = 1; k < edge.length - 1; k++) tri(out, 'wall', edge[0], edge[k + 1], edge[k], roofGreen);
    }
  }
}
function build(out, level) {
  buildMappedPalace(out, site, level);
  closeRoofEdges(out);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
