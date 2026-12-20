import {
  buildMappedGlazedTower,
  glazedTowerSurfaces,
} from '../../../../../structure-catalog/mapped-glazed-tower-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = glazedTowerSurfaces;
export const buildSkyline = layered((out) => buildMappedGlazedTower(out, site, 0));
export const buildDistrict = layered((out) => buildMappedGlazedTower(out, site, 1));
export const buildStreet = layered((out) => buildMappedGlazedTower(out, site, 2));
export const buildCloseup = layered((out) => buildMappedGlazedTower(out, site, 3));
export const buildMaster = buildCloseup;
