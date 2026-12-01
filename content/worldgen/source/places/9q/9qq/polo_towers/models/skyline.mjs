// Skyline geometry sha256:a050c506071241bfa6b24664672d5ca4a68e5e06a71ed52a3abfb4846edf14f2
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'polo_towers');

export function buildSkyline(out) {
  model.build(out, false);
}
