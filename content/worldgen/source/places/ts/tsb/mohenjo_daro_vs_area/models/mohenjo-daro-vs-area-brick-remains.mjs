import {
  buildMohenjoDaro,
  surfaces,
} from '../../../../../structure-catalog/mohenjo-daro-brick-remains.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildMohenjoDaro(out, site, 0);
export const buildDistrict = (out) => buildMohenjoDaro(out, site, 1);
export const buildStreet = (out) => buildMohenjoDaro(out, site, 2);
export const buildCloseup = (out) => buildMohenjoDaro(out, site, 3);
export const buildMaster = buildCloseup;
