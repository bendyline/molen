// Skyline geometry sha256:acb7ae5ddc7d4f70a0b66b7e3a7685f640ac12ccc242207ef36b39d2287719ec
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'fashion_show_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
