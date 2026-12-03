import {
  buildLalibela,
  surfaces,
} from '../../../../../structure-catalog/lalibela-rock-hewn-churches.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildLalibela(out, site, 0);
export const buildDistrict = (out) => buildLalibela(out, site, 1);
export const buildStreet = (out) => buildLalibela(out, site, 2);
export const buildCloseup = (out) => buildLalibela(out, site, 3);
export const buildMaster = buildCloseup;
