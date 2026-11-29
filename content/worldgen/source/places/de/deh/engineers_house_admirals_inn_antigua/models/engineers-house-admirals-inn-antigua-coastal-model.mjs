import {
  buildCoastalHeritage,
  surfaces,
} from '../../../../../structure-catalog/coastal-heritage-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildCoastalHeritage(out, site, 0);
export const buildDistrict = (out) => buildCoastalHeritage(out, site, 1);
export const buildStreet = (out) => buildCoastalHeritage(out, site, 2);
export const buildCloseup = (out) => buildCoastalHeritage(out, site, 3);
export const buildMaster = buildCloseup;
