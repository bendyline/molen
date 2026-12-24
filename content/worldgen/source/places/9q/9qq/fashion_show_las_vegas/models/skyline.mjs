// Skyline geometry sha256:3f3cbf4233513abcc813ffe34ae4c0db85f3ea428272c6dd580d315e71a2de36
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'fashion_show_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
