import { buildPskov, surfaces } from '../../../../../structure-catalog/pskov-churches.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildPskov(out, site, 0);
export const buildDistrict = (out) => buildPskov(out, site, 1);
export const buildStreet = (out) => buildPskov(out, site, 2);
export const buildCloseup = (out) => buildPskov(out, site, 3);
export const buildMaster = buildCloseup;
