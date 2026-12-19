import {
  buildChurch,
  surfaces,
} from '../../../../../structure-catalog/vall-de-boi-romanesque-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildChurch(out, site, 0));
export const buildDistrict = outward((out) => buildChurch(out, site, 1));
export const buildStreet = outward((out) => buildChurch(out, site, 2));
export const buildCloseup = outward((out) => buildChurch(out, site, 3));
export const buildMaster = buildCloseup;
