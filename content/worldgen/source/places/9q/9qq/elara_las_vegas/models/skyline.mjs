// Skyline geometry sha256:d83ff62d917913f445ec7eb984b6e4047c966736cc84a44fb501b7222c8a4237
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'elara_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
