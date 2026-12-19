import {
  buildPantalica,
  surfaces,
} from '../../../../../structure-catalog/pantalica-limestone-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildPantalica(out, site, 0), { ground: ['rock', 'soil'], grade: -19 });
export const buildDistrict = outward((out) => buildPantalica(out, site, 1), { ground: ['rock', 'soil'], grade: -19 });
export const buildStreet = outward((out) => buildPantalica(out, site, 2), { ground: ['rock', 'soil'], grade: -19 });
export const buildCloseup = outward((out) => buildPantalica(out, site, 3), { ground: ['rock', 'soil'], grade: -19 });
export const buildMaster = buildCloseup;
