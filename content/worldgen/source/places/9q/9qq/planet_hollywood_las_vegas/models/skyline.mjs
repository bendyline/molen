// Skyline geometry sha256:e275f2b8853f397efdd1023f0b42fa230ab6ef50553b29f299007990c6a6d0cd
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'planet_hollywood_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
