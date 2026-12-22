// Skyline geometry sha256:47e25a490692b412974ec8fff1a457f3b4ccac88bab04252521eb9b7adcea3ae
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'fashion_show_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
