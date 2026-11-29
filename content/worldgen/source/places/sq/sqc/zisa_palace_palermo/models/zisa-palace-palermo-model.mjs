import {
  buildPalermo,
  surfaces,
} from '../../../../../structure-catalog/arab-norman-palermo-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildPalermo(out, site, 0);
export const buildDistrict = (out) => buildPalermo(out, site, 1);
export const buildStreet = (out) => buildPalermo(out, site, 2);
export const buildCloseup = (out) => buildPalermo(out, site, 3);
export const buildMaster = buildCloseup;
