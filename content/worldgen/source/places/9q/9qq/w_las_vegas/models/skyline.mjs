// Skyline geometry sha256:5c7dabae18337950e7574d2977bb32fbffe7812777db3400e191d7784016754a
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'w_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
