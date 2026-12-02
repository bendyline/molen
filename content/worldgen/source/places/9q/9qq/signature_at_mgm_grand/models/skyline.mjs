// Skyline geometry sha256:e0412eff4681b0bff13f6e73e1aa2fa80b4de132ae9c907e037af74ca772077f
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'signature_at_mgm_grand');

export function buildSkyline(out) {
  model.build(out, false);
}
