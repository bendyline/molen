import {
  buildCityWalls,
  surfaces,
} from '../../../../../structure-catalog/levoca-wall-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildCityWalls(out, site, 0);
export const buildDistrict = (out) => buildCityWalls(out, site, 1);
export const buildStreet = (out) => buildCityWalls(out, site, 2);
export const buildCloseup = (out) => buildCityWalls(out, site, 3);
export const buildMaster = buildCloseup;
