// Skyline geometry sha256:02cf9d0dfb25c92245a902e7b008faba9fb0423a5e3faa5628d7f2264d156d34
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'westgate_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
