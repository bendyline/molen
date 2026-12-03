import {
  buildIvorianMosque,
  surfaces,
} from '../../../../../structure-catalog/ivorian-earthen-mosques.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildIvorianMosque(out, site, 0);
export const buildDistrict = (out) => buildIvorianMosque(out, site, 1);
export const buildStreet = (out) => buildIvorianMosque(out, site, 2);
export const buildCloseup = (out) => buildIvorianMosque(out, site, 3);
export const buildMaster = buildCloseup;
