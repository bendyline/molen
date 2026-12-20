import { buildSector, surfaces } from '../../../../../structure-catalog/suomenlinna-sector.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export { surfaces };
export const buildSkyline = layered(outward((out) => buildSector(out, site, 0), { grade: -16 }));
export const buildDistrict = layered(outward((out) => buildSector(out, site, 1), { grade: -16 }));
export const buildStreet = layered(outward((out) => buildSector(out, site, 2), { grade: -16 }));
export const buildCloseup = layered(outward((out) => buildSector(out, site, 3), { grade: -16 }));
export const buildMaster = buildCloseup;
