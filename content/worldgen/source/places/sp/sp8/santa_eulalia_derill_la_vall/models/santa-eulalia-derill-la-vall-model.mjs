import {
  buildChurch,
  surfaces,
} from '../../../../../structure-catalog/vall-de-boi-romanesque-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };

/**
 * The mapped outline takes in the porch and the tower, so the nave's plan ran round them as a wall a
 * hand thick in front of the arcade, with no roof behind it. Here the nave ends where they begin.
 */
const beside = ([ring, porchAndTower], along) => [
  [...ring.slice(0, 2), porchAndTower[7], ...along, ...porchAndTower.slice(1, 5), ...ring.slice(2)],
];
const [west, east] = site.body[0][1];
// The wall behind the porch comes in lengths too short for windows: the porch roof would cut them.
const behindPorch = [0, 1, 2, 3].map((i) => west.map((v, k) => v + ((east[k] - v) * i) / 4));
const church = {
  ...site,
  body: [beside(site.body[0], behindPorch)],
  roof: [beside(site.roof[0], [west]), site.roof[1]],
};
export const buildSkyline = outward((out) => buildChurch(out, church, 0), { grade: -2 });
export const buildDistrict = outward((out) => buildChurch(out, church, 1), { grade: -2 });
export const buildStreet = outward((out) => buildChurch(out, church, 2), { grade: -2 });
export const buildCloseup = outward((out) => buildChurch(out, church, 3), { grade: -2 });
export const buildMaster = buildCloseup;
