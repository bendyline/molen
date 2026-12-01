// Skyline geometry sha256:86101a2ee8360a69e34945ec910ead21312e17ae492698f9fe8fbf99a471d2ef
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'park_mgm');

export function buildSkyline(out) {
  model.build(out, false);
}
