import {
  buildRomanMuseum,
  surfaces,
} from '../../../../../structure-catalog/roman-museum-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildRomanMuseum(out, site, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildRomanMuseum(out, site, 1), { grade: -4 });
export const buildStreet = outward((out) => buildRomanMuseum(out, site, 2), { grade: -4 });
export const buildCloseup = outward((out) => buildRomanMuseum(out, site, 3), { grade: -4 });
export const buildMaster = buildCloseup;
