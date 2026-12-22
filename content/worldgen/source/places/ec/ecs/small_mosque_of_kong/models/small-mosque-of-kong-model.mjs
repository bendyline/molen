import {
  buildIvorianMosque,
  surfaces,
} from '../../../../../structure-catalog/ivorian-earthen-mosques.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildIvorianMosque(out, site, 0));
export const buildDistrict = outward((out) => buildIvorianMosque(out, site, 1));
export const buildStreet = outward((out) => buildIvorianMosque(out, site, 2));
export const buildCloseup = outward((out) => buildIvorianMosque(out, site, 3));
export const buildMaster = buildCloseup;
