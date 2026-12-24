// Skyline geometry sha256:8dcd06d9a3042ac464b288c036cb12c17417ef6e4484f4497ff6b014636659d8
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'waldorf_astoria_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
