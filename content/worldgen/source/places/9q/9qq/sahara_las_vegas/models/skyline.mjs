// Skyline geometry sha256:b3041192f843d61d90f6309f7fe987bf81297c5595c8a8dc130a64b57f4bd75a
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'sahara_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
