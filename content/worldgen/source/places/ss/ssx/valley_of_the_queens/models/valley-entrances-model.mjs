import {
  buildEntrances,
  surfaces,
} from '../../../../../structure-catalog/royal-tomb-entrance-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };

export const buildSkyline = outward((out) => buildEntrances(out, site.entries, 0), { grade: -4 });
export const buildDistrict = outward((out) => buildEntrances(out, site.entries, 1), { grade: -4 });
export const buildStreet = outward((out) => buildEntrances(out, site.entries, 2), { grade: -4 });
export const buildCloseup = outward((out) => buildEntrances(out, site.entries, 3), { grade: -4 });
export const buildMaster = buildCloseup;
