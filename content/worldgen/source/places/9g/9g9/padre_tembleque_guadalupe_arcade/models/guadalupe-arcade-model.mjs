import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { aqueductBuilders } from '../../../../../structure-catalog/padre-tembleque-aqueduct.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces } from '../../../../../structure-catalog/padre-tembleque-aqueduct.mjs';
const builders = aqueductBuilders(site);
export const { buildDistrict, buildStreet, buildCloseup, buildMaster } = builders;
/** The shared skyline level leaves out the undersides of the arches and the sides of the piers. */
export const buildSkyline = outward(builders.buildSkyline, { maxTriangles: 1000 });
