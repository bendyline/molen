// Skyline geometry sha256:50440869a6943a9e2313636ef84eb4cacdf36c2b9f758dc13e7fc19dd064cc93
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'fashion_show_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
