import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { cornishHarbourGeometry } from '../../../../../structure-catalog/cornish-harbour-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

const harbour = cornishHarbourGeometry(site.harbour);
export const { surfaces } = harbour;
export const buildSkyline = layered(harbour.buildSkyline);
export const buildDistrict = layered(harbour.buildDistrict);
export const buildStreet = layered(harbour.buildStreet);
export const buildCloseup = layered(harbour.buildCloseup);
export const buildMaster = buildCloseup;
