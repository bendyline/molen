import {
  buildTimberHalls,
  timberSurfaces,
} from '../../../../../structure-catalog/hiraizumi-timber-and-garden-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = timberSurfaces;
export const buildSkyline = (out) => buildTimberHalls(out, site, 0);
export const buildDistrict = (out) => buildTimberHalls(out, site, 1);
export const buildStreet = (out) => buildTimberHalls(out, site, 2);
export const buildCloseup = (out) => buildTimberHalls(out, site, 3);
export const buildMaster = buildCloseup;
