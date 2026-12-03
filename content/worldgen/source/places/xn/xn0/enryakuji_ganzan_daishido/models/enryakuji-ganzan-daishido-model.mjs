import {
  buildHiei,
  surfaces,
} from '../../../../../structure-catalog/enryakuji-timber-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildHiei(out, site, 0);
export const buildDistrict = (out) => buildHiei(out, site, 1);
export const buildStreet = (out) => buildHiei(out, site, 2);
export const buildCloseup = (out) => buildHiei(out, site, 3);
export const buildMaster = buildCloseup;
