// Skyline geometry sha256:9aa4c83b166c23129e9683cb185cc7bb75892c430a6b72ecfaee7457f5855d98
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'westgate_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
