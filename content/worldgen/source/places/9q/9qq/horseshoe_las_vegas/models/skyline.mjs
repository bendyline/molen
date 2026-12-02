// Skyline geometry sha256:629f296aaa33d0112290674667fd6642d26eb59054c3d1fdc9da4a31a3cf425e
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'horseshoe_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
