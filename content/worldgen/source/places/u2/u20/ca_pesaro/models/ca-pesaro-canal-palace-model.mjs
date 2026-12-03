import {
  palazzoBuilders,
  surfaces,
} from '../../../../../structure-catalog/venetian-palazzo-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const { buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  palazzoBuilders(site);
