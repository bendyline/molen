// Skyline geometry sha256:a21e25e92c6f99af048ce3fbf35a4f6822f193458140a93b0084f4bf12c1f8f4
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'park_mgm');

export function buildSkyline(out) {
  model.build(out, false);
}
