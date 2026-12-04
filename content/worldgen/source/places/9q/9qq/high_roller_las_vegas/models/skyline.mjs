// Skyline geometry sha256:0bb2848712e3bdb067f0e642b90308efc69b9c5b0c9e5747b5ef7b2820e306ed
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'high_roller_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
