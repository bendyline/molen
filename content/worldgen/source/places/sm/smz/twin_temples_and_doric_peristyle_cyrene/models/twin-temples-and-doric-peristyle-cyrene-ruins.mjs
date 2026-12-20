import {
  buildCyrene,
  surfaces,
} from '../../../../../structure-catalog/cyrene-masonry-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export { surfaces };
export const buildSkyline = layered((out) => buildCyrene(out, site, 0));
export const buildDistrict = layered((out) => buildCyrene(out, site, 1));
export const buildStreet = layered((out) => buildCyrene(out, site, 2));
export const buildCloseup = layered((out) => buildCyrene(out, site, 3));
export const buildMaster = buildCloseup;
