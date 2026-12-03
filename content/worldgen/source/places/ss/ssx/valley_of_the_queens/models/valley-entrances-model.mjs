import {
  buildEntrances,
  surfaces,
} from '../../../../../structure-catalog/royal-tomb-entrance-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

export const buildSkyline = (out) => buildEntrances(out, site.entries, 0);
export const buildDistrict = (out) => buildEntrances(out, site.entries, 1);
export const buildStreet = (out) => buildEntrances(out, site.entries, 2);
export const buildCloseup = (out) => buildEntrances(out, site.entries, 3);
export const buildMaster = buildCloseup;
