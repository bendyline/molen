// Skyline geometry sha256:5ff225a5f0a14d7a5713351d9d4a67aaa88dae2b17f2c7c126bee3b5524c2ea0
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'trump_international_hotel_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
