// Skyline geometry sha256:b8953681ec01ee41d1f4cbc555ebc22fe43c4957fa495c94d62a0d026cfd2594
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'park_mgm');

export function buildSkyline(out) {
  model.build(out, false);
}
