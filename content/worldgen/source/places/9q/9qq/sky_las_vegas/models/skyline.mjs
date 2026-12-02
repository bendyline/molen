// Skyline geometry sha256:73d44efde7377c2c3ea218bd0474cfbe66618393104e636e999c5230a13d1ccb
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'sky_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
