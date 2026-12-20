import { buildPskov, surfaces } from '../../../../../structure-catalog/pskov-churches.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export { surfaces };
export const buildSkyline = layered((out) => buildPskov(out, site, 0));
export const buildDistrict = layered((out) => buildPskov(out, site, 1));
export const buildStreet = layered((out) => buildPskov(out, site, 2));
export const buildCloseup = layered((out) => buildPskov(out, site, 3));
export const buildMaster = buildCloseup;
