// Skyline geometry sha256:42d033a628eb7f81a5c651af1ceb55b7ec7983bad45f964bcaf03f9efb25dd5f
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'resorts_world_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
