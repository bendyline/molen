// Skyline geometry sha256:0139c99593afb196369b4fd5f98831c086792897abdf588b5cf61bc4fee64258
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'circus_circus_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
