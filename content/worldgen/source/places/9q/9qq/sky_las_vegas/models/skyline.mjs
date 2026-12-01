// Skyline geometry sha256:739b54e01a25a7dd3591f97d1ff02209275a0f7c03e2695908a4621655c2fc4c
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'sky_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
