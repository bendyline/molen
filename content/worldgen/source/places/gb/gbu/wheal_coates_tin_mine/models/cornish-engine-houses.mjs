import { cornishMiningGeometry } from '../../../../../structure-catalog/cornish-mine-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(cornishMiningGeometry(site), { ground: ['bedrock'], grade: -32 });
