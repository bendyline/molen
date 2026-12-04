// Skyline geometry sha256:66664fe5c10f84fcd52659319a9af105a41e85cc5dd40ec349206575b44c4793
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'fashion_show_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
