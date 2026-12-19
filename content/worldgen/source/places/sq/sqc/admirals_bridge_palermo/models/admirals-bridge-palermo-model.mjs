import {
  buildPalermo,
  surfaces,
} from '../../../../../structure-catalog/arab-norman-palermo-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildPalermo(out, site, 0), { ground: ['ground'] });
export const buildDistrict = outward((out) => buildPalermo(out, site, 1), { ground: ['ground'] });
export const buildStreet = outward((out) => buildPalermo(out, site, 2), { ground: ['ground'] });
export const buildCloseup = outward((out) => buildPalermo(out, site, 3), { ground: ['ground'] });
export const buildMaster = buildCloseup;
