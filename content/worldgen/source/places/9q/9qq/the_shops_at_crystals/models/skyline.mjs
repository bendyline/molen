// Skyline geometry sha256:4aa259a163d5bdc688cb41748995960e7fd1c2d65e7f82d6a5441add3319c6ce
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'the_shops_at_crystals');

export function buildSkyline(out) {
  model.build(out, false);
}
