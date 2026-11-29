import {
  buildLevocaGate,
  surfaces,
} from '../../../../../structure-catalog/levoca-gate-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildLevocaGate(out, site, 0);
export const buildDistrict = (out) => buildLevocaGate(out, site, 1);
export const buildStreet = (out) => buildLevocaGate(out, site, 2);
export const buildCloseup = (out) => buildLevocaGate(out, site, 3);
export const buildMaster = buildCloseup;
