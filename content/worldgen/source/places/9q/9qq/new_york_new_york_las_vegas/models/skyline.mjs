// Skyline geometry sha256:437061c72444d8e385cdae91959e751ecd53153bed2adf5f97e8c8aa2dbc641f
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'new_york_new_york_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
