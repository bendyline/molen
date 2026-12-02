// Skyline geometry sha256:ead7f94a404b1818a04b2ad899f134732b077f5667cd8271342511d0c030cb8f
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'harrahs_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
