import {
  buildChurch,
  surfaces,
} from '../../../../../structure-catalog/vall-de-boi-romanesque-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildChurch(out, site, 0);
export const buildDistrict = (out) => buildChurch(out, site, 1);
export const buildStreet = (out) => buildChurch(out, site, 2);
export const buildCloseup = (out) => buildChurch(out, site, 3);
export const buildMaster = buildCloseup;
