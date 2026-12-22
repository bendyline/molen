import { buildAhu, surfaces } from '../../ahu_akivi/models/ahu.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildAhu(out, site, 0), { ground: ['gravel'] });
export const buildDistrict = outward((out) => buildAhu(out, site, 1), { ground: ['gravel'] });
export const buildStreet = outward((out) => buildAhu(out, site, 2), { ground: ['gravel'] });
export const buildCloseup = outward((out) => buildAhu(out, site, 3), { ground: ['gravel'] });
export const buildMaster = buildCloseup;
