// Skyline geometry sha256:5a80f8e86ab20cc16e4a3fbbea185feb8514f64c8312a248668bcdc76cb867c8
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'planet_hollywood_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
