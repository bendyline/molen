import { buildBasin, surfaces } from '../../grand_aghlabid_basin/models/basin-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildBasin(out, site, 0);
export const buildDistrict = (out) => buildBasin(out, site, 1);
export const buildStreet = (out) => buildBasin(out, site, 2);
export const buildCloseup = (out) => buildBasin(out, site, 3);
export const buildMaster = buildCloseup;
