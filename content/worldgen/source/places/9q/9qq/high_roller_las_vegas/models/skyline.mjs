// Skyline geometry sha256:b2a26cb787574bee386a3ae911d29f4140d43a0af45cdbe4d3954e049b766ebd
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'high_roller_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
