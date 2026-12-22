// Skyline geometry sha256:f6f0c5a554b9b0a484a3378b13b4c28c8d15e97471e699134e66a99fda0c1425
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'trump_international_hotel_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
