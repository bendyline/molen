import {
  buildCasino,
  casinoSurfaces,
} from '../../../../../structure-catalog/las-vegas-hotel-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = casinoSurfaces('window_grid_emerald');
export const buildSkyline = (out) => buildCasino(out, site, 0);
export const buildDistrict = (out) => buildCasino(out, site, 1);
export const buildStreet = (out) => buildCasino(out, site, 2);
export const buildCloseup = (out) => buildCasino(out, site, 3);
export const buildMaster = buildCloseup;
