import {
  buildGardenShore,
  shoreSurfaces,
} from '../../../../../structure-catalog/hiraizumi-timber-and-garden-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = shoreSurfaces;
export const buildSkyline = (out) => buildGardenShore(out, site, 0);
export const buildDistrict = (out) => buildGardenShore(out, site, 1);
export const buildStreet = (out) => buildGardenShore(out, site, 2);
export const buildCloseup = (out) => buildGardenShore(out, site, 3);
export const buildMaster = buildCloseup;
