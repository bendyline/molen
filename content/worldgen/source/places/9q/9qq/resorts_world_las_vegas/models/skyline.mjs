// Skyline geometry sha256:fcb96d04609f88f8b12bf029c973dc4c5d18822c3c0bc12e13f2cff2c2bbb2cc
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'resorts_world_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
