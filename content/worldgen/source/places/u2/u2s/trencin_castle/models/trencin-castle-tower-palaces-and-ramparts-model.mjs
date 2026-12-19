import {
  buildMappedCastle,
  castleSurfaces,
} from '../../../../../structure-catalog/mapped-castle-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = castleSurfaces;
export const buildSkyline = outward((out) => buildMappedCastle(out, site, 0), { grade: -55, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildMappedCastle(out, site, 1), { grade: -55, maxTriangles: 4000 });
export const buildStreet = outward((out) => buildMappedCastle(out, site, 2), { grade: -55, maxTriangles: 16000 });
export const buildCloseup = outward((out) => buildMappedCastle(out, site, 3), { grade: -55 });
export const buildMaster = buildCloseup;
