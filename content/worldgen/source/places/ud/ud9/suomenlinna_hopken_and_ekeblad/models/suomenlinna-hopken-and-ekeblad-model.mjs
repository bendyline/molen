import {
  buildCourtyardRange,
  surfaces,
} from '../../../../../structure-catalog/suomenlinna-courtyard-range.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildCourtyardRange(out, site, 0);
export const buildDistrict = (out) => buildCourtyardRange(out, site, 1);
export const buildStreet = (out) => buildCourtyardRange(out, site, 2);
export const buildCloseup = (out) => buildCourtyardRange(out, site, 3);
export const buildMaster = buildCloseup;
