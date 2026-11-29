import {
  buildSpisFortifiedTown,
  surfaces,
} from '../../../../../structure-catalog/spis-fortified-town-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => buildSpisFortifiedTown(out, site, 0);
export const buildDistrict = (out) => buildSpisFortifiedTown(out, site, 1);
export const buildStreet = (out) => buildSpisFortifiedTown(out, site, 2);
export const buildCloseup = (out) => buildSpisFortifiedTown(out, site, 3);
export const buildMaster = buildCloseup;
