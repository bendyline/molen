import {
  buildMappedGlazedTower,
  glazedTowerSurfaces,
} from '../../../../../structure-catalog/mapped-glazed-tower-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = glazedTowerSurfaces;
export const buildSkyline = (out) => buildMappedGlazedTower(out, site, 0);
export const buildDistrict = (out) => buildMappedGlazedTower(out, site, 1);
export const buildStreet = (out) => buildMappedGlazedTower(out, site, 2);
export const buildCloseup = (out) => buildMappedGlazedTower(out, site, 3);
export const buildMaster = buildCloseup;
