// Skyline geometry sha256:b08ce3bf0ab78685e4109a3e5df22ab60a83ce4f3c56c6469268e15c2e08d77f
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'the_shops_at_crystals');

export function buildSkyline(out) {
  model.build(out, false);
}
