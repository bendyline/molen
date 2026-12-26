// Skyline geometry sha256:35ae35fae7b514c00fe2154617285b476a8fdf4d1ce163203a852a3a92cfeeec
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'cosmopolitan_of_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
