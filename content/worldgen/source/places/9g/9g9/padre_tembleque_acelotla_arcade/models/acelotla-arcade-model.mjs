import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { aqueductBuilders } from '../../../../../structure-catalog/padre-tembleque-aqueduct.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces } from '../../../../../structure-catalog/padre-tembleque-aqueduct.mjs';
const builders = aqueductBuilders(site);
/**
 * The shared skyline level is two sheets of wall, open at the ends and in the arch. The district
 * level of this single arch is closed and has about 90 triangles, so it serves from afar as well.
 */
export const { buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels({ ...builders, buildSkyline: builders.buildDistrict });
