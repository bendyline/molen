import {
  buildMappedBridge,
  surfaces,
} from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildMappedBridge(out, site, 0), { grade: -3 });
export const buildDistrict = outward((out) => buildMappedBridge(out, site, 1), { grade: -3 });
export const buildStreet = outward((out) => buildMappedBridge(out, site, 2), { grade: -3 });
export const buildCloseup = outward((out) => buildMappedBridge(out, site, 3), { grade: -3 });
export const buildMaster = buildCloseup;
