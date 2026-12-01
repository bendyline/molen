// Skyline geometry sha256:ca512f854b4e261c3b4306296ce5a2f157e00608970bd20f826d94bd4ca832b3
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'new_york_new_york_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
