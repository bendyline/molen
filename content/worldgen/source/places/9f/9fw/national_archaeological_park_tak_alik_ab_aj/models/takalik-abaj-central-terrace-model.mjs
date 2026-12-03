import {
  buildTakalikAbaj,
  surfaces,
} from '../../../../../structure-catalog/takalik-abaj-terraces.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildTakalikAbaj(out, site, 0);
export const buildDistrict = (out) => buildTakalikAbaj(out, site, 1);
export const buildStreet = (out) => buildTakalikAbaj(out, site, 2);
export const buildCloseup = (out) => buildTakalikAbaj(out, site, 3);
export const buildMaster = buildCloseup;
