import {
  buildCyrene,
  surfaces,
} from '../../../../../structure-catalog/cyrene-masonry-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildCyrene(out, site, 0), { ground: ['limestone', 'rubble', 'soil'], grade: -3 });
export const buildDistrict = outward((out) => buildCyrene(out, site, 1), { ground: ['limestone', 'rubble', 'soil'], grade: -3 });
export const buildStreet = outward((out) => buildCyrene(out, site, 2), { ground: ['limestone', 'rubble', 'soil'], grade: -3 });
export const buildCloseup = outward((out) => buildCyrene(out, site, 3), { ground: ['limestone', 'rubble', 'soil'], grade: -3 });
export const buildMaster = buildCloseup;
