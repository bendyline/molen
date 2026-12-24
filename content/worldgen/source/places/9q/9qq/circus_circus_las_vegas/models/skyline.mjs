// Skyline geometry sha256:ad9fbba217103a26c598043fe0343e1780ac725728d1a30efd144e8c867cbc2b
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'circus_circus_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
