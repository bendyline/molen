import {
  buildThebanRemains,
  surfaces,
} from '../../../../../structure-catalog/theban-visible-remains.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildThebanRemains(out, site, 0);
export const buildDistrict = (out) => buildThebanRemains(out, site, 1);
export const buildStreet = (out) => buildThebanRemains(out, site, 2);
export const buildCloseup = (out) => buildThebanRemains(out, site, 3);
export const buildMaster = buildCloseup;
