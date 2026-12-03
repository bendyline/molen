import {
  towerOfLondon as model,
  surfaces,
} from '../../../../../structure-catalog/historic-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => model(out, site, 0);
export const buildDistrict = (out) => model(out, site, 1);
export const buildStreet = (out) => model(out, site, 2);
export const buildCloseup = (out) => model(out, site, 3);
export const buildMaster = buildCloseup;
