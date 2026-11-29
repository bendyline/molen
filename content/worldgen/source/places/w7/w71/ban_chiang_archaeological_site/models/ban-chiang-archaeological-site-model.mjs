import {
  buildExcavation,
  surfaces,
} from '../../../../../structure-catalog/excavation-shelter-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildExcavation(out, site, 0);
export const buildDistrict = (out) => buildExcavation(out, site, 1);
export const buildStreet = (out) => buildExcavation(out, site, 2);
export const buildCloseup = (out) => buildExcavation(out, site, 3);
export const buildMaster = buildCloseup;
