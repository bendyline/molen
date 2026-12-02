// Skyline geometry sha256:3e27e35c790fc9b66c1706308dfbc90159f53d9b12532edfcaf6dbe3f6cbb3b6
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'encore_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
