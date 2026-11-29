import {
  buildSabratha,
  surfaces,
} from '../../../../../structure-catalog/sabratha-precinct-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildSabratha(out, site, 0);
export const buildDistrict = (out) => buildSabratha(out, site, 1);
export const buildStreet = (out) => buildSabratha(out, site, 2);
export const buildCloseup = (out) => buildSabratha(out, site, 3);
export const buildMaster = buildCloseup;
