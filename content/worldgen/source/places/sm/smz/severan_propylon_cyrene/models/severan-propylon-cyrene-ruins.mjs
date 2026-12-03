import {
  buildCyrene,
  surfaces,
} from '../../../../../structure-catalog/cyrene-masonry-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildCyrene(out, site, 0);
export const buildDistrict = (out) => buildCyrene(out, site, 1);
export const buildStreet = (out) => buildCyrene(out, site, 2);
export const buildCloseup = (out) => buildCyrene(out, site, 3);
export const buildMaster = buildCloseup;
