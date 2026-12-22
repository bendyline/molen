// Skyline geometry sha256:5e77f200575f8320fa16847963d88e8576801529791ca9f456312f481ffb3f39
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'high_roller_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
