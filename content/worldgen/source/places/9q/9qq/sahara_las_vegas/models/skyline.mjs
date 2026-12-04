// Skyline geometry sha256:ec9f18932c722d807665345d2c85567c829bc24f4b9ae26f7c797b6be241e842
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'sahara_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
