import {
  buildGraniteWall,
  surfaces,
} from '../../../../../../../../packages/worldgen/scripts/woodland-granite-wall.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildGraniteWall(out, site, 0);
export const buildDistrict = (out) => buildGraniteWall(out, site, 1);
export const buildStreet = (out) => buildGraniteWall(out, site, 2);
export const buildCloseup = (out) => buildGraniteWall(out, site, 3);
export const buildMaster = buildCloseup;
