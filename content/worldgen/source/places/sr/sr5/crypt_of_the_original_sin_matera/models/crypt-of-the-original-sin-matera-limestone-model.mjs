import {
  buildMatera,
  surfaces,
} from '../../../../../structure-catalog/matera-limestone-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildMatera(out, site, 0);
export const buildDistrict = (out) => buildMatera(out, site, 1);
export const buildStreet = (out) => buildMatera(out, site, 2);
export const buildCloseup = (out) => buildMatera(out, site, 3);
export const buildMaster = buildCloseup;
