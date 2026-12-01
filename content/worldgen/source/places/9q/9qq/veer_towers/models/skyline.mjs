// Skyline geometry sha256:cdd65af72ef87c9fa41618fd6a946e66f6376f6344d3c7cdd2d9a144264b7a1f
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'veer_towers');

export function buildSkyline(out) {
  model.build(out, false);
}
