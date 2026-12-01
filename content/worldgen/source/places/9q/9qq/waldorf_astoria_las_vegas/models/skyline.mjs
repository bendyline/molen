// Skyline geometry sha256:b98f46523c425e67d623d2a9121e194dd7a1382083dabfab3b7797b1a8c02006
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'waldorf_astoria_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
