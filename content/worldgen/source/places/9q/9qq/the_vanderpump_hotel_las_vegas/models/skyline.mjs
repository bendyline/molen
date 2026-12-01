// Skyline geometry sha256:6c479ed79d5d3641d035dd3861566d476b914bab4c7f66bab70edceb2a976d5f
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'the_vanderpump_hotel_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
