// Skyline geometry sha256:ef3cde36f74fcca66c855b763dc3e7a433967bcf4ce30a674596254eb641d070
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'vdara_hotel_spa');

export function buildSkyline(out) {
  model.build(out, false);
}
