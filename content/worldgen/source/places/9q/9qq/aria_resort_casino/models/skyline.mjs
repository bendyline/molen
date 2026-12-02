// Skyline geometry sha256:060c99094494790d72c5f8c8bc38d4fde7f9d2f4a34c50924aac056a7678c353
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'aria_resort_casino');

export function buildSkyline(out) {
  model.build(out, false);
}
