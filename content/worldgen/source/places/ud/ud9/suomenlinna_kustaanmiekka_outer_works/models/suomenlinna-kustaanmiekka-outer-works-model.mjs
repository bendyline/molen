import { buildSector, surfaces } from '../../../../../structure-catalog/suomenlinna-sector.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildSector(out, site, 0), { grade: -16 });
export const buildDistrict = outward((out) => buildSector(out, site, 1), { grade: -16 });
export const buildStreet = outward((out) => buildSector(out, site, 2), { grade: -16 });
export const buildCloseup = outward((out) => buildSector(out, site, 3), { grade: -16 });
export const buildMaster = buildCloseup;
