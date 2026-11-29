import {
  cityWallBuilders,
  surfaces,
} from '../../../../../structure-catalog/derbent-city-wall-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const { buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  cityWallBuilders(site);
