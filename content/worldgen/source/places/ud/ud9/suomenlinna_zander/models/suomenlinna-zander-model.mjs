import { buildRampart, surfaces } from '../../../../../structure-catalog/suomenlinna-ramparts.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildRampart(out, site, 0);
export const buildDistrict = (out) => buildRampart(out, site, 1);
export const buildStreet = (out) => buildRampart(out, site, 2);
export const buildCloseup = (out) => buildRampart(out, site, 3);
export const buildMaster = buildCloseup;
