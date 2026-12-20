import { buildSector, surfaces } from '../../../../../structure-catalog/suomenlinna-sector.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export { surfaces };
export const buildSkyline = layered((out) => buildSector(out, site, 0));
export const buildDistrict = layered((out) => buildSector(out, site, 1));
export const buildStreet = layered((out) => buildSector(out, site, 2));
export const buildCloseup = layered((out) => buildSector(out, site, 3));
export const buildMaster = buildCloseup;
