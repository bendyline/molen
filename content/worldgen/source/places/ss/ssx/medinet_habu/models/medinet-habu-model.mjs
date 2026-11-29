import { buildTemple, surfaces } from '../../../../../structure-catalog/theban-temple-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

export const buildSkyline = (out) => buildTemple(out, site, 0);
export const buildDistrict = (out) => buildTemple(out, site, 1);
export const buildStreet = (out) => buildTemple(out, site, 2);
export const buildCloseup = (out) => buildTemple(out, site, 3);
export const buildMaster = buildCloseup;
