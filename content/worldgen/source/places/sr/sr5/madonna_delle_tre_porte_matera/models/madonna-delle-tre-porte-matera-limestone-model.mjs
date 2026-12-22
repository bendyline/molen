import {
  buildMatera,
  surfaces,
} from '../../../../../structure-catalog/matera-limestone-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildMatera(out, site, 0), { ground: ['rock', 'soil'], grade: -2 });
export const buildDistrict = outward((out) => buildMatera(out, site, 1), { ground: ['rock', 'soil'], grade: -2 });
export const buildStreet = outward((out) => buildMatera(out, site, 2), { ground: ['rock', 'soil'], grade: -2 });
export const buildCloseup = outward((out) => buildMatera(out, site, 3), { ground: ['rock', 'soil'], grade: -2 });
export const buildMaster = buildCloseup;
