import {
  buildPassionChapel,
  surfaces,
} from '../../../../../../../../packages/worldgen/scripts/congonhas-passion-chapel.mjs';
import site from './chapel-fit.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildPassionChapel(out, site, 0);
export const buildDistrict = (out) => buildPassionChapel(out, site, 1);
export const buildStreet = (out) => buildPassionChapel(out, site, 2);
export const buildCloseup = (out) => buildPassionChapel(out, site, 3);
export const buildMaster = buildCloseup;
