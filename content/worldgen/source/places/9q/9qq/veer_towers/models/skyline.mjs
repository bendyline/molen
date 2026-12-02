// Skyline geometry sha256:7a531777440cc3bbe3198da1600cb6db18c9c8f057a631df8a10c7a9b45fe9ac
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'veer_towers');

export function buildSkyline(out) {
  model.build(out, false);
}
