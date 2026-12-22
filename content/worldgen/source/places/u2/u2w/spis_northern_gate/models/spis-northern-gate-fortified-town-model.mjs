import {
  buildSpisFortifiedTown,
  surfaces,
} from '../../../../../structure-catalog/spis-fortified-town-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildSpisFortifiedTown(out, site, 0), { grade: -2 });
export const buildDistrict = outward((out) => buildSpisFortifiedTown(out, site, 1), { grade: -2 });
export const buildStreet = outward((out) => buildSpisFortifiedTown(out, site, 2), { grade: -2 });
export const buildCloseup = outward((out) => buildSpisFortifiedTown(out, site, 3), { grade: -2 });
export const buildMaster = buildCloseup;
