// Skyline geometry sha256:6df2acc9f29c92c4faca6e6d6a9d7c9f5b009729882ced39258c436dcf941ae0
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'allegiant_stadium');

export function buildSkyline(out) {
  model.build(out, false);
}
