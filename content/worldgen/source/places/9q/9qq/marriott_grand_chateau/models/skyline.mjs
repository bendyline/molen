// Skyline geometry sha256:e31ab03376850620e89fc18779117bceff2670f4611143a8eb6eaa80490a0a4e
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'marriott_grand_chateau');

export function buildSkyline(out) {
  model.build(out, false);
}
