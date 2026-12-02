// Skyline geometry sha256:17bcd30c1b036859cd5154c76dcdc02a643af6621b6856d4a59bf85c3250fd5a
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'resorts_world_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
