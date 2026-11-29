import {
  buildMappedBridge,
  surfaces,
} from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildMappedBridge(out, site, 0);
export const buildDistrict = (out) => buildMappedBridge(out, site, 1);
export const buildStreet = (out) => buildMappedBridge(out, site, 2);
export const buildCloseup = (out) => buildMappedBridge(out, site, 3);
export const buildMaster = buildCloseup;
