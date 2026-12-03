import {
  buildHegra,
  surfaces,
} from '../../../../../structure-catalog/hegra-sandstone-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildHegra(out, site, 0);
export const buildDistrict = (out) => buildHegra(out, site, 1);
export const buildStreet = (out) => buildHegra(out, site, 2);
export const buildCloseup = (out) => buildHegra(out, site, 3);
export const buildMaster = buildCloseup;
