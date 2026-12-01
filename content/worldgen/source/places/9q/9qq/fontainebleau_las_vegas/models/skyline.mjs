// Skyline geometry sha256:ba02bcecd4431e219076bc7ecb420c277da627d8ce5565a7fcf9e3bea0e8f0a3
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'fontainebleau_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
