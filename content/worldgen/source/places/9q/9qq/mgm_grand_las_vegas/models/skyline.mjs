// Skyline geometry sha256:5937c0f410f1dae48f72fa1174c69fc51e0971ed9fe949489367d5c8a18d91f7
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'mgm_grand_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
