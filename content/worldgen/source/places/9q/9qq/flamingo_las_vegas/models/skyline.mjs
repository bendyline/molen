// Skyline geometry sha256:029b2def4c9799486193afe1b57c283d100c3b56825e0c665df12bc217524f43
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'flamingo_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
