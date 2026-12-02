// Skyline geometry sha256:6c16dd00c6321bef0e05a45587ba2e3f4ba0162fec425b498049f1001af9cf05
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'waldorf_astoria_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
