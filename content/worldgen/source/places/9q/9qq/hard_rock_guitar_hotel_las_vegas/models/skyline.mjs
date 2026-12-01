// Skyline geometry sha256:caf4d748ff02a00e455d3622c55f547384227af78d4297bc62af460ffe95953f
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'hard_rock_guitar_hotel_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
