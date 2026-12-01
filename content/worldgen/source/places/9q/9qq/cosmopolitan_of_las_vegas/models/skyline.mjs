// Skyline geometry sha256:102f1e9f7fdc5b336841a06f7946c49987bfd8726759aee8cac837fef29197fd
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'cosmopolitan_of_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
