// Skyline geometry sha256:bf460558d17d961af689f23112df3fdce58feb7b16db2037d1759ed0b1192211
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'the_shops_at_crystals');

export function buildSkyline(out) {
  model.build(out, false);
}
