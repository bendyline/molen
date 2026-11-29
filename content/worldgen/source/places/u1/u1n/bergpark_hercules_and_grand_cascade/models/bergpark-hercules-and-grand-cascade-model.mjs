import {
  buildBergpark,
  surfaces,
} from '../../../../../structure-catalog/bergpark-architecture-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildBergpark(out, site, 0);
export const buildDistrict = (out) => buildBergpark(out, site, 1);
export const buildStreet = (out) => buildBergpark(out, site, 2);
export const buildCloseup = (out) => buildBergpark(out, site, 3);
export const buildMaster = buildCloseup;
