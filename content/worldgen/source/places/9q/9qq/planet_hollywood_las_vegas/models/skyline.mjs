// Skyline geometry sha256:2a105e356dbdfadfb11a607805f78f66e1c6da7f751cdc112d5a97a5639492ee
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'planet_hollywood_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
