// Skyline geometry sha256:b1cbb3fe461a25ad6e2b4c62b873a8b4c07fce929b476cf2d9b38fa522536f28
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'westgate_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
