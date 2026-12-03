import { buildSector, surfaces } from '../../../../../structure-catalog/suomenlinna-sector.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildSector(out, site, 0);
export const buildDistrict = (out) => buildSector(out, site, 1);
export const buildStreet = (out) => buildSector(out, site, 2);
export const buildCloseup = (out) => buildSector(out, site, 3);
export const buildMaster = buildCloseup;
