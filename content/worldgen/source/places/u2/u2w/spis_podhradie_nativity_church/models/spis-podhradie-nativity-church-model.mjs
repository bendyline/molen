import {
  buildTownChurch,
  surfaces,
} from '../../../../../structure-catalog/spis-town-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildTownChurch(out, site, 0, true);
export const buildDistrict = (out) => buildTownChurch(out, site, 1, true);
export const buildStreet = (out) => buildTownChurch(out, site, 2, true);
export const buildCloseup = (out) => buildTownChurch(out, site, 3, true);
export const buildMaster = buildCloseup;
