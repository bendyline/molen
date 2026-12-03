import {
  buildMappedTowerComplex,
  towerComplexSurfaces,
} from '../../../../../structure-catalog/mapped-tower-complex-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = towerComplexSurfaces;
export const buildSkyline = (out) => buildMappedTowerComplex(out, site, 0);
export const buildDistrict = (out) => buildMappedTowerComplex(out, site, 1);
export const buildStreet = (out) => buildMappedTowerComplex(out, site, 2);
export const buildCloseup = (out) => buildMappedTowerComplex(out, site, 3);
export const buildMaster = buildCloseup;
