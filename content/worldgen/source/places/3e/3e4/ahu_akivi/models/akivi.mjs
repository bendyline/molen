import site from '../site-controls.json' with { type: 'json' };
import { buildAhu, surfaces } from './ahu.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildAhu(out, site, 0), { ground: ['gravel'], grade: -2 });
export const buildDistrict = outward((out) => buildAhu(out, site, 1), { ground: ['gravel'], grade: -2 });
export const buildStreet = outward((out) => buildAhu(out, site, 2), { ground: ['gravel'], grade: -2 });
export const buildCloseup = outward((out) => buildAhu(out, site, 3), { ground: ['gravel'], grade: -2 });
export const buildMaster = buildCloseup;
