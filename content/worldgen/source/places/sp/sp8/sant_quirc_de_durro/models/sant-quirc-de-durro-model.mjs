import {
  buildChurch,
  surfaces,
} from '../../../../../structure-catalog/vall-de-boi-romanesque-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
const { axis, cross, origin, max } = site.naveRoof;
const along = ([x, , z], way) => (x - origin[0]) * way[0] + (z - origin[1]) * way[1];
/** Whether a face is part of a window on one of the two long walls. */
function ofLongWindow(slot, points) {
  if (slot !== 'opening' && slot !== 'trim') return false;
  const run = points.map((p) => along(p, axis));
  return (
    points.every((p) => Math.abs(along(p, cross)) > max - 0.1) &&
    Math.max(...run) - Math.min(...run) < 1.5
  );
}
/**
 * The shared design sets its windows for a taller nave. This wall ends 4 m up, so its windows hang
 * 95 cm lower, whole and under the cornice.
 */
const lowered = (slot, points) =>
  ofLongWindow(slot, points) ? points.map(([x, y, z]) => [x, y - 0.95, z]) : points;
const windowsLowered = (out) => ({
  ...out,
  addTriangle: (slot, ref, points, ...rest) =>
    out.addTriangle(slot, ref, lowered(slot, points), ...rest),
  addQuad: (slot, ref, points, ...rest) => out.addQuad(slot, ref, lowered(slot, points), ...rest),
  addConvexPolygon: (slot, ref, points, ...rest) =>
    out.addConvexPolygon(slot, ref, lowered(slot, points), ...rest),
});
export const buildSkyline = outward((out) => buildChurch(windowsLowered(out), site, 0));
export const buildDistrict = outward((out) => buildChurch(windowsLowered(out), site, 1));
export const buildStreet = outward((out) => buildChurch(windowsLowered(out), site, 2));
export const buildCloseup = outward((out) => buildChurch(windowsLowered(out), site, 3));
export const buildMaster = buildCloseup;
