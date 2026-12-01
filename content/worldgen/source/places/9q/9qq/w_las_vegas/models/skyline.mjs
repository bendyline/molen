// Skyline geometry sha256:4bf9fc0dac4da4e3843d6b186ce6d633488dbc97c26044e914fc316b7a281404
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'w_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
