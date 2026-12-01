// Skyline geometry sha256:c38ef5eb5cda8fd3d61bb335e87133dc4a396d2cc6752df5e7eac2e5dc1c1cb5
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'harrahs_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
