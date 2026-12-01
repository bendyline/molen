// Skyline geometry sha256:3f49bab5b5fe6af80f9bd36f2b4dd1348e0f371b8d045a3f14e502f3bdb2de10
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'horseshoe_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
