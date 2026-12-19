import {
  buildExcavation,
  surfaces,
} from '../../../../../structure-catalog/excavation-shelter-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildExcavation(out, site, 0));
export const buildDistrict = outward((out) => buildExcavation(out, site, 1));
export const buildStreet = outward((out) => buildExcavation(out, site, 2));
export const buildCloseup = outward((out) => buildExcavation(out, site, 3));
export const buildMaster = buildCloseup;
