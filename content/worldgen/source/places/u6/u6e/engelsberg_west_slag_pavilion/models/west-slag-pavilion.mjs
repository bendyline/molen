import { buildPavilion } from '../../engelsberg_east_slag_pavilion/models/pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces } from '../../engelsberg_east_slag_pavilion/models/pavilion-geometry.mjs';
export const buildSkyline = (out) => buildPavilion(out, site, 0);
export const buildDistrict = (out) => buildPavilion(out, site, 1);
export const buildStreet = (out) => buildPavilion(out, site, 2);
export const buildCloseup = (out) => buildPavilion(out, site, 3);
export const buildMaster = buildCloseup;
