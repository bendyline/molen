// Skyline geometry sha256:3d84e71d5147297080e5910fd3c873f85e8e00f8a22194c8a6d1c8620482fcae
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'signature_at_mgm_grand');

export function buildSkyline(out) {
  model.build(out, false);
}
