// Skyline geometry sha256:a575c2b94b56b6e74a6bdc40382db6be403953d7f6bd8043d944b4f53cf1ade6
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'trump_international_hotel_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
