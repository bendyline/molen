// Skyline geometry sha256:2db9552ed7b37b826733f976d2db93b8f0bcd5b9f18302874d05575e0322d0f6
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'caesars_palace_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
