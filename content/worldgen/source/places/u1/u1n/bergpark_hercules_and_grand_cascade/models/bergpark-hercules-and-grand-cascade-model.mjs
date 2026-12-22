import {
  buildBergpark,
  surfaces,
} from '../../../../../structure-catalog/bergpark-architecture-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['ashlar'];

export { surfaces };
export const buildSkyline = layered((out) => buildBergpark(out, site, 0), { over: LAYERS });
export const buildDistrict = layered((out) => buildBergpark(out, site, 1), { over: LAYERS });
export const buildStreet = layered((out) => buildBergpark(out, site, 2), { over: LAYERS });
export const buildCloseup = layered((out) => buildBergpark(out, site, 3), { over: LAYERS });
export const buildMaster = buildCloseup;
