// Skyline geometry sha256:2cea82b936cebdca6862676410de748f5d6344e9f73271f7d32cb98513d6cada
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'elara_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
