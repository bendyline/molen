import {
  buildParkLandmark,
  surfaces,
} from '../../../../../structure-catalog/tsarskoye-selo-park-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildParkLandmark(out, site, 0);
export const buildDistrict = (out) => buildParkLandmark(out, site, 1);
export const buildStreet = (out) => buildParkLandmark(out, site, 2);
export const buildCloseup = (out) => buildParkLandmark(out, site, 3);
export const buildMaster = buildCloseup;
