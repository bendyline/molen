import {
  buildHiei,
  surfaces,
} from '../../../../../structure-catalog/enryakuji-timber-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildHiei(out, site, 0), { grade: -2 });
export const buildDistrict = outward((out) => buildHiei(out, site, 1), { grade: -2 });
export const buildStreet = outward((out) => buildHiei(out, site, 2), { grade: -2 });
export const buildCloseup = outward((out) => buildHiei(out, site, 3), { grade: -2 });
export const buildMaster = buildCloseup;
