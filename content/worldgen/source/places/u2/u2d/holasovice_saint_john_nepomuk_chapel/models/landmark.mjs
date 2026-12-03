import { holasoviceBuilding } from '../../../../../../../../packages/worldgen/scripts/holasovice-village-buildings.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  holasoviceBuilding(site);
