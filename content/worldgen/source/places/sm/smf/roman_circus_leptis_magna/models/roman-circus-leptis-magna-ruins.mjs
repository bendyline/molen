import { buildLeptis, surfaces } from '../../../../../structure-catalog/leptis-magna-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildLeptis(out, site, 0);
export const buildDistrict = (out) => buildLeptis(out, site, 1);
export const buildStreet = (out) => buildLeptis(out, site, 2);
export const buildCloseup = (out) => buildLeptis(out, site, 3);
export const buildMaster = buildCloseup;
