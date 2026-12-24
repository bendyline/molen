// Skyline geometry sha256:542ade3bc155f80105f0524013f4bd332739c121b1798d51bc14e09a313db290
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'treasure_island_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
