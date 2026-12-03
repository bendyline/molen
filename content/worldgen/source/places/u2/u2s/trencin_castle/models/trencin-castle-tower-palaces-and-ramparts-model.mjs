import {
  buildMappedCastle,
  castleSurfaces,
} from '../../../../../structure-catalog/mapped-castle-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = castleSurfaces;
export const buildSkyline = (out) => buildMappedCastle(out, site, 0);
export const buildDistrict = (out) => buildMappedCastle(out, site, 1);
export const buildStreet = (out) => buildMappedCastle(out, site, 2);
export const buildCloseup = (out) => buildMappedCastle(out, site, 3);
export const buildMaster = buildCloseup;
