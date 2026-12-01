// Skyline geometry sha256:f099315238e27c77d3e936cd972132146a56a512420530d206f25f281960949d
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'wynn_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
