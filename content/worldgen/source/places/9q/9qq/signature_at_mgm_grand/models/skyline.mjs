// Skyline geometry sha256:a0a568fda2d31a9d90efda25b8b2284bbd3763a30b53323ebcc16543051a12d4
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'signature_at_mgm_grand');

export function buildSkyline(out) {
  model.build(out, false);
}

export function buildDistrict(out) {
  model.build(out, 2);
}
