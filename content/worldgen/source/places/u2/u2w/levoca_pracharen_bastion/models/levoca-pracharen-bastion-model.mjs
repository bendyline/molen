import {
  bastionSurfaces,
  buildBastion,
} from '../../../../../structure-catalog/levoca-bastion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = bastionSurfaces('tile_ceramic');
export const buildSkyline = (out) => buildBastion(out, site, 0);
export const buildDistrict = (out) => buildBastion(out, site, 1);
export const buildStreet = (out) => buildBastion(out, site, 2);
export const buildCloseup = (out) => buildBastion(out, site, 3);
export const buildMaster = buildCloseup;
