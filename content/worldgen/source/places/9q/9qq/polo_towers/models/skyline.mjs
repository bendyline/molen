// Skyline geometry sha256:9bd69db4b799935bdcca8ca276f97c6daa6c7da5affe96bed7412a6afde64fa0
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'polo_towers');

export function buildSkyline(out) {
  model.build(out, false);
}
