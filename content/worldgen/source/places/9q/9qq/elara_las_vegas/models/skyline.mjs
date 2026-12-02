// Skyline geometry sha256:bf79c7f2832469671de36c0f8e0260264ad3bc6aa64d37485d0519ee9ce618c3
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'elara_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
