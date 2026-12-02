// Skyline geometry sha256:78427d76310d56a58dd162216379e5a68582305900c42b2106478bf3a3885daf
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'paris_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
