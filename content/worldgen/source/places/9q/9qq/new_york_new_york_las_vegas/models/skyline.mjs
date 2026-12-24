// Skyline geometry sha256:7e9edaa9ed13dbfa20faf79b2b70886e0739b52f5bc2a59753b73f673b343145
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'new_york_new_york_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
