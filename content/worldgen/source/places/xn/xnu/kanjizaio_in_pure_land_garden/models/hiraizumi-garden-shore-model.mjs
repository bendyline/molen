import {
  buildGardenShore,
  shoreSurfaces,
} from '../../../../../structure-catalog/hiraizumi-timber-and-garden-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = shoreSurfaces;
export const buildSkyline = outward((out) => buildGardenShore(out, site, 0), { ground: ['sandy'], grade: -2 });
export const buildDistrict = outward((out) => buildGardenShore(out, site, 1), { ground: ['sandy'], grade: -2 });
export const buildStreet = outward((out) => buildGardenShore(out, site, 2), { ground: ['sandy'], grade: -2 });
export const buildCloseup = outward((out) => buildGardenShore(out, site, 3), { ground: ['sandy'], grade: -2 });
export const buildMaster = buildCloseup;
