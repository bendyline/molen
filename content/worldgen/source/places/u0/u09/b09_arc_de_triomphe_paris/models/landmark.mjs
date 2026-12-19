import {
  parisArch as model,
  surfaces,
} from '../../../../../structure-catalog/classic-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => model(out, site, 0));
export const buildDistrict = outward((out) => model(out, site, 1));
export const buildStreet = outward((out) => model(out, site, 2));
export const buildCloseup = outward((out) => model(out, site, 3));
export const buildMaster = buildCloseup;
