// Skyline geometry sha256:dc9f7f946e812ca46c8aa57e2057e056ab48e7fb2bdcbdaa9740452e87bef189
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'mgm_grand_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
