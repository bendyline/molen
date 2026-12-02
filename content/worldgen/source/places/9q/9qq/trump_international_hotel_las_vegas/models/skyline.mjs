// Skyline geometry sha256:9d21828ca81bdd0743ed5439e65ff7339ab48768759f9561ffb53d5a742d7866
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'trump_international_hotel_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
