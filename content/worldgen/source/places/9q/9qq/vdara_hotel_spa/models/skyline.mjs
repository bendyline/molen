// Skyline geometry sha256:3f7e04a7c6bb16b74b2e7db493193f08e4039187aaba4fb5a0d27df514f7cb28
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'vdara_hotel_spa');

export function buildSkyline(out) {
  model.build(out, false);
}
