// Skyline geometry sha256:c268a0375d2874c32d0ce74b28af4ed5d346f1e4524397f5b0ce3208cb0e3d34
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'marriott_grand_chateau');

export function buildSkyline(out) {
  model.build(out, false);
}
