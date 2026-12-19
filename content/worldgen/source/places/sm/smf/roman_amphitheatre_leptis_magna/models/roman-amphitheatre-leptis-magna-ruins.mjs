import { buildLeptis, surfaces } from '../../../../../structure-catalog/leptis-magna-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildLeptis(out, site, 0), { ground: ['soil'] });
export const buildDistrict = outward((out) => buildLeptis(out, site, 1), { ground: ['soil'] });
export const buildStreet = outward((out) => buildLeptis(out, site, 2), { ground: ['soil'] });
export const buildCloseup = outward((out) => buildLeptis(out, site, 3), { ground: ['soil'] });
export const buildMaster = buildCloseup;
