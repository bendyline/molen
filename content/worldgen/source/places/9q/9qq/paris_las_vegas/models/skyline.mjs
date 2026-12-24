// Skyline geometry sha256:9e58cd701ec75786d61f1c83b787c58bd86140cb60cbf9b02656ab1e3a317bc3
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'paris_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
