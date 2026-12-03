import { aqueductBuilders } from '../../../../../structure-catalog/padre-tembleque-aqueduct.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces } from '../../../../../structure-catalog/padre-tembleque-aqueduct.mjs';
export const { buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  aqueductBuilders(site);
