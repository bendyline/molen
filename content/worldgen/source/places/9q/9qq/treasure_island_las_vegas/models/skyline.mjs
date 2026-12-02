// Skyline geometry sha256:8b79b2f4796c8f8e5871eac8a002d7926787b49268b18f13ae7d781f2cdbd678
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'treasure_island_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
