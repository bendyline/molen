// Skyline geometry sha256:7df4597e1a987f1337f5f82539c0bebfc40a28fa5624297e645af2c29d4b919b
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'w_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
