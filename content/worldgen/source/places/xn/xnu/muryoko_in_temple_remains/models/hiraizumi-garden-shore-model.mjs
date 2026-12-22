import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  buildGardenShore,
  shoreSurfaces,
} from '../../../../../structure-catalog/hiraizumi-timber-and-garden-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = shoreSurfaces;
export const buildSkyline = outward((out) => buildGardenShore(out, site, 0), { ground: ['earth', 'sandy'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildGardenShore(out, site, 1), { ground: ['earth', 'sandy'], maxTriangles: 4000 });
export const buildStreet = outward((out) => buildGardenShore(out, site, 2), { ground: ['earth', 'sandy'], maxTriangles: 16000 });
export const buildCloseup = outward((out) => buildGardenShore(out, site, 3), { ground: ['earth', 'sandy'], maxTriangles: 64000 });
export const buildMaster = buildCloseup;
