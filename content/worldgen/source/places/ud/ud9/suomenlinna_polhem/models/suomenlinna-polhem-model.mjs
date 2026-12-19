import { buildRampart, surfaces } from '../../../../../structure-catalog/suomenlinna-ramparts.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildRampart(out, site, 0), { ground: ['turf'], grade: -10, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildRampart(out, site, 1), { ground: ['turf'], grade: -10 });
export const buildStreet = outward((out) => buildRampart(out, site, 2), { ground: ['turf'], grade: -10 });
export const buildCloseup = outward((out) => buildRampart(out, site, 3), { ground: ['turf'], grade: -10 });
export const buildMaster = buildCloseup;
