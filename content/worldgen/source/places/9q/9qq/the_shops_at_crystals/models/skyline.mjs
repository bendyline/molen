// Skyline geometry sha256:81dbcbab162a6e0e0fdc326ada7ab48b6b6c38c51009a6f797bf80dbde1890d7
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'the_shops_at_crystals');

export function buildSkyline(out) {
  model.build(out, false);
}
